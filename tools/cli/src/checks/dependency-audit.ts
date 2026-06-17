import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import YAML from "yaml";
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";

type PnpmLockfile = {
  readonly packages?: Record<string, PnpmLockfilePackage>;
};

type PnpmLockfilePackage = {
  readonly resolution?: {
    readonly integrity?: string;
  };
};

type AuditPackageIdentity = {
  readonly name: string;
  readonly version: string;
};

type NpmBulkAdvisoryRequest = Record<string, readonly string[]>;

type NpmBulkAdvisory = {
  readonly name?: string;
  readonly severity: string;
  readonly title?: string;
  readonly url?: string;
  readonly vulnerable_versions?: string;
};

type NpmBulkAdvisoryResponse = Record<string, readonly NpmBulkAdvisory[]>;

const advisoryEndpoint = "https://registry.npmjs.org/-/npm/v1/security/advisories/bulk";
const auditTimeoutMs = 45_000;
const highSeverityRank = 3;
const severityRanks = {
  critical: 4,
  high: 3,
  info: 0,
  low: 1,
  moderate: 2,
} as const;

export function checkDependencyAudit(root: string): readonly CheckResult[] {
  const auditRequest = buildNpmBulkAdvisoryRequest(
    readFileSync(join(root, "pnpm-lock.yaml"), "utf8"),
  );
  const packageCount = Object.keys(auditRequest).length;
  const versionCount = Object.values(auditRequest).reduce(
    (total, versions) => total + versions.length,
    0,
  );
  const response = runNpmBulkAdvisoryRequest(auditRequest);

  if (!response.ok) {
    return [failingCheck("dependency-audit", response.message)];
  }

  const advisories = Object.entries(response.advisories).flatMap(([name, packageAdvisories]) =>
    packageAdvisories.map((advisory) => ({
      ...advisory,
      name: advisory.name ?? name,
    })),
  );
  const highRiskAdvisories = advisories.filter(
    (advisory) => severityRank(advisory.severity) >= highSeverityRank,
  );

  if (highRiskAdvisories.length > 0) {
    return [
      failingCheck(
        "dependency-audit",
        `high/critical npm advisories found: ${highRiskAdvisories
          .slice(0, 5)
          .map(formatAdvisory)
          .join("; ")}`,
      ),
    ];
  }

  return [
    passingCheck(
      "dependency-audit",
      `npm advisory bulk audit passed for ${packageCount.toString()} packages / ${versionCount.toString()} versions`,
    ),
  ];
}

export function buildNpmBulkAdvisoryRequest(source: string): NpmBulkAdvisoryRequest {
  const parsed = YAML.parse(source) as PnpmLockfile;
  const packages = parsed.packages ?? {};
  const versionsByPackage = new Map<string, Set<string>>();

  for (const packageKey of Object.keys(packages)) {
    const identity = parsePnpmPackageKey(packageKey);

    if (identity === undefined) {
      continue;
    }

    const versions = versionsByPackage.get(identity.name) ?? new Set<string>();
    versions.add(identity.version);
    versionsByPackage.set(identity.name, versions);
  }

  return Object.fromEntries(
    [...versionsByPackage.entries()]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([name, versions]) => [name, [...versions].sort(compareVersions)]),
  );
}

export function parsePnpmPackageKey(packageKey: string): AuditPackageIdentity | undefined {
  const normalizedKey = packageKey.replace(/^\//u, "").replace(/\(.+$/u, "");
  const versionDelimiterIndex = normalizedKey.lastIndexOf("@");

  if (versionDelimiterIndex <= 0) {
    return undefined;
  }

  const name = normalizedKey.slice(0, versionDelimiterIndex);
  const version = normalizedKey.slice(versionDelimiterIndex + 1);

  if (name.length === 0 || version.length === 0 || version.startsWith("link:")) {
    return undefined;
  }

  return { name, version };
}

function runNpmBulkAdvisoryRequest(
  auditRequest: NpmBulkAdvisoryRequest,
):
  | { readonly advisories: NpmBulkAdvisoryResponse; readonly ok: true }
  | { readonly message: string; readonly ok: false } {
  const result = spawnSync("node", ["--input-type=module", "--eval", advisoryRequestScript], {
    encoding: "utf8",
    input: JSON.stringify(auditRequest),
    maxBuffer: 1024 * 1024 * 20,
    timeout: auditTimeoutMs + 5_000,
  });

  if (result.status !== 0) {
    return {
      ok: false,
      message:
        result.error?.name === "ETIMEDOUT"
          ? `npm advisory audit timed out after ${auditTimeoutMs.toString()}ms`
          : `npm advisory audit failed; registry access is required (${result.stderr.trim() || "no stderr"})`,
    };
  }

  return {
    advisories: JSON.parse(result.stdout) as NpmBulkAdvisoryResponse,
    ok: true,
  };
}

function severityRank(severity: string): number {
  return severity in severityRanks
    ? severityRanks[severity as keyof typeof severityRanks]
    : Number.NEGATIVE_INFINITY;
}

function formatAdvisory(advisory: NpmBulkAdvisory): string {
  const title = advisory.title ?? "untitled advisory";
  const vulnerableVersions = advisory.vulnerable_versions ?? "unknown range";
  return `${advisory.name ?? "unknown package"} ${advisory.severity} ${vulnerableVersions} ${title}`;
}

function compareVersions(left: string, right: string): number {
  return left.localeCompare(right, undefined, { numeric: true });
}

const advisoryRequestScript = `
let input = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  input += chunk;
});
process.stdin.on("end", async () => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ${auditTimeoutMs.toString()});

  try {
    const response = await fetch("${advisoryEndpoint}", {
      body: input,
      headers: {
        "content-type": "application/json",
        "npm-command": "audit"
      },
      method: "POST",
      signal: controller.signal
    });
    const text = await response.text();

    if (!response.ok) {
      console.error(text);
      process.exit(2);
    }

    process.stdout.write(text);
  } catch (error) {
    console.error(error instanceof Error ? error.message : "audit request failed");
    process.exit(2);
  } finally {
    clearTimeout(timeout);
  }
});
`;
