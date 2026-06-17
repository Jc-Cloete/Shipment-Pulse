import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { passingCheck, type CheckResult, type CommandResult } from "../lib/check-result.js";

const localServicesPath = ".local/generated/local-services.json";
const localAuthIssuerUrl = "http://127.0.0.1:4522";
const localAuthHealthUrl = `${localAuthIssuerUrl}/health`;
const telemetryCollectorUrl = "http://127.0.0.1:4510";
const telemetryCollectorHealthUrl = `${telemetryCollectorUrl}/health`;
const webLocalUrl = "http://127.0.0.1:5173";
const traceViewerLocalUrl = `${webLocalUrl}/app/telemetry`;
const mobileLocalUrl = "http://localhost:8081";

type LocalServicesState = {
  readonly localAuth?: {
    readonly issuerUrl?: string;
    readonly healthUrl?: string;
    readonly mobileUrl?: string;
    readonly pid?: number;
  };
  readonly telemetryCollector?: {
    readonly healthUrl?: string;
    readonly lanUrl?: string;
    readonly localUrl?: string;
    readonly pid?: number;
    readonly port?: number;
  };
  readonly convex?: {
    readonly deployment?: string;
    readonly lanUrl?: string;
    readonly url?: string;
    readonly siteUrl?: string;
    readonly seeded?: boolean;
  };
  readonly web?: {
    readonly localUrl?: string;
    readonly lanUrl?: string;
    readonly pid?: number;
    readonly port?: number;
  };
  readonly traceViewer?: {
    readonly lanUrl?: string;
    readonly localUrl?: string;
    readonly servedBy?: string;
  };
  readonly mobile?: {
    readonly localUrl?: string;
    readonly lanUrl?: string;
    readonly pid?: number;
    readonly port?: number;
  };
  readonly lan?: {
    readonly requested?: boolean;
    readonly available?: boolean;
    readonly reason?: string;
    readonly url?: string;
  };
};

export function runStatus(root: string): CommandResult {
  const state = readLocalServicesState(root);
  const convexUrl =
    state.convex?.url ??
    readFirstEnvValue(root, ["CONVEX_URL", "EXPO_PUBLIC_CONVEX_URL", "PUBLIC_CONVEX_URL"]);
  const convexSiteUrl =
    state.convex?.siteUrl ??
    readFirstEnvValue(root, ["CONVEX_SITE_URL", "EXPO_PUBLIC_CONVEX_SITE_URL"]);
  const seedState = state.convex?.seeded === true ? "seeded" : "not recorded";

  const checks: CheckResult[] = [
    passingCheck(
      "local-auth",
      `issuer ${state.localAuth?.issuerUrl ?? localAuthIssuerUrl} is ${formatProbe(
        probeUrl(state.localAuth?.healthUrl ?? localAuthHealthUrl),
      )}`,
    ),
    passingCheck(
      "telemetry-collector",
      `local URL ${state.telemetryCollector?.localUrl ?? telemetryCollectorUrl} is ${formatProbe(
        probeUrl(state.telemetryCollector?.healthUrl ?? telemetryCollectorHealthUrl),
      )}`,
    ),
    passingCheck("convex", formatConvexStatus(convexUrl, convexSiteUrl)),
    passingCheck("seed", `local deterministic seed state: ${seedState}`),
    passingCheck("web", formatWebStatus(state.web?.localUrl ?? webLocalUrl)),
    passingCheck("trace-viewer", formatTraceViewerStatus(state.traceViewer?.localUrl)),
    passingCheck("mobile", formatMobileStatus(state.mobile?.localUrl ?? mobileLocalUrl)),
    passingCheck(
      "ports",
      "fixed ports: web 5173, mobile 8081, local-auth 4522, telemetry-collector 4510, Convex 3210/3211",
    ),
    {
      name: "lan",
      severity: "warning",
      ok: true,
      message: formatLanStatus(state),
    },
  ];

  return {
    title: "Local Status",
    ok: true,
    checks,
  };
}

function readLocalServicesState(root: string): LocalServicesState {
  const absolutePath = join(root, localServicesPath);

  if (!existsSync(absolutePath)) {
    return {};
  }

  return JSON.parse(readFileSync(absolutePath, "utf8")) as LocalServicesState;
}

function readEnvValue(root: string, name: string): string | undefined {
  const absolutePath = join(root, ".env.local");

  if (!existsSync(absolutePath)) {
    return undefined;
  }

  const prefix = `${name}=`;
  const line = readFileSync(absolutePath, "utf8")
    .split("\n")
    .find((candidate) => candidate.startsWith(prefix));

  if (line === undefined) {
    return undefined;
  }

  return line.slice(prefix.length);
}

function readFirstEnvValue(root: string, names: readonly string[]): string | undefined {
  for (const name of names) {
    const value = readEnvValue(root, name);

    if (value !== undefined) {
      return value;
    }
  }

  return undefined;
}

function formatWebStatus(url: string): string {
  return `local URL ${url} is ${formatProbe(probeUrl(url))}`;
}

function formatMobileStatus(url: string): string {
  return `Expo dev-client URL ${url} is ${formatProbe(probeUrl(url))}`;
}

function formatTraceViewerStatus(url: string | undefined): string {
  const resolvedUrl = url ?? traceViewerLocalUrl;
  return `web route ${resolvedUrl} is ${formatProbe(probeUrl(resolvedUrl))}`;
}

function formatLanStatus(state: LocalServicesState): string {
  if (
    state.lan?.available === true &&
    state.web?.lanUrl !== undefined &&
    state.mobile?.lanUrl !== undefined
  ) {
    const localAuthSuffix =
      state.localAuth?.mobileUrl === undefined
        ? ""
        : `; mobile local-auth ${state.localAuth.mobileUrl}`;
    const telemetrySuffix =
      state.telemetryCollector?.lanUrl === undefined
        ? ""
        : `; telemetry collector ${state.telemetryCollector.lanUrl}`;
    const traceViewerSuffix =
      state.traceViewer?.lanUrl === undefined ? "" : `; trace viewer ${state.traceViewer.lanUrl}`;
    const convexSuffix =
      state.convex?.lanUrl === undefined ? "" : `; Convex client ${state.convex.lanUrl}`;
    return `web LAN ${state.web.lanUrl} is ${formatProbe(
      probeUrl(state.web.lanUrl),
    )}; mobile LAN ${state.mobile.lanUrl} is ${formatProbe(
      probeUrl(state.mobile.lanUrl),
    )}${localAuthSuffix}${telemetrySuffix}${traceViewerSuffix}${convexSuffix}`;
  }

  if (state.lan?.requested !== true) {
    return "LAN mode is not active. Run ./scripts/start --lan to expose web, mobile, local-auth, and telemetry locally.";
  }

  return (
    state.lan.reason ??
    "LAN mode is not active. Run ./scripts/start --lan to expose web, mobile, local-auth, and telemetry locally."
  );
}

function formatConvexStatus(url: string | undefined, siteUrl: string | undefined): string {
  if (url === undefined) {
    return "local URL is not recorded yet; run ./scripts/start";
  }

  const siteSuffix = siteUrl === undefined ? "" : `, site ${siteUrl}`;
  return `local URL ${url}${siteSuffix} is ${formatProbe(probeUrl(url))}`;
}

function formatProbe(running: boolean): string {
  return running ? "running" : "not responding";
}

function probeUrl(url: string): boolean {
  const result = spawnSync(
    process.execPath,
    [
      "-e",
      [
        "const url = process.argv[1];",
        "const timeout = AbortSignal.timeout(750);",
        "fetch(url, { signal: timeout }).then(",
        "  () => process.exit(0),",
        "  () => process.exit(1),",
        ");",
      ].join("\n"),
      url,
    ],
    { stdio: "ignore" },
  );

  return result.status === 0;
}
