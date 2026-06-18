import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { failingCheck, passingCheck, type CommandResult } from "../lib/check-result.js";

const localServicesPath = ".local/generated/local-services.json";
const allowRemoteSeedFlag = "--allow-remote-demo-seed";
const confirmProductionSeedFlag = "--confirm-production-demo-seed";

export type SeedTarget = "local" | "test" | "staging" | "production";

export type SeedPlan = {
  readonly command: readonly string[];
  readonly ok: boolean;
  readonly preflightCommand?: readonly string[];
  readonly reason?: string;
  readonly target: SeedTarget;
};

export function runSeed(root: string, args: readonly string[]): CommandResult {
  if (args.includes("--help")) {
    return {
      checks: [
        passingCheck(
          "usage",
          [
            "./scripts/seed [--target local|test|staging|production]",
            `[${allowRemoteSeedFlag}]`,
            `[${confirmProductionSeedFlag}]`,
            "[--help]",
          ].join(" "),
        ),
      ],
      ok: true,
      title: "Seed Help",
    };
  }

  const plan = buildSeedPlan(args);

  if (!plan.ok) {
    return {
      checks: [failingCheck("seed", plan.reason ?? `Refusing to seed ${plan.target}`)],
      ok: false,
      title: "Seed",
    };
  }

  if (plan.preflightCommand !== undefined) {
    const preflight = spawnSync("env", plan.preflightCommand, { encoding: "utf8" });

    if (preflight.status !== 0) {
      return {
        checks: [failingCheck("seed", `Convex env preflight failed for ${plan.target}`)],
        ok: false,
        title: "Seed",
      };
    }

    const preflightError = validateRemoteSeedEnv(plan.target, parseConvexEnvList(preflight.stdout));

    if (preflightError !== null) {
      return {
        checks: [failingCheck("seed", preflightError)],
        ok: false,
        title: "Seed",
      };
    }
  }

  const result = spawnSync("env", plan.command, { stdio: "inherit" });

  if (result.status !== 0) {
    return {
      checks: [failingCheck("seed", `Convex seed failed for ${plan.target}`)],
      ok: false,
      title: "Seed",
    };
  }

  if (plan.target === "local" || plan.target === "test") {
    recordSeedStatus(root, plan.target);
  }

  return {
    checks: [passingCheck("seed", `seeded deterministic ${plan.target} data`)],
    ok: true,
    title: "Seed",
  };
}

export function buildSeedPlan(args: readonly string[]): SeedPlan {
  const target = parseSeedTarget(readFlagValue(args, "--target"));
  const hasRemoteAllow = args.includes(allowRemoteSeedFlag);
  const hasProductionConfirm = args.includes(confirmProductionSeedFlag);

  if ((target === "staging" || target === "production") && !hasRemoteAllow) {
    return {
      command: [],
      ok: false,
      reason: `Refusing to seed ${target} without ${allowRemoteSeedFlag}`,
      target,
    };
  }

  if (target === "production" && !hasProductionConfirm) {
    return {
      command: [],
      ok: false,
      reason: `Refusing to seed production without ${confirmProductionSeedFlag}`,
      target,
    };
  }

  return {
    command: seedCommandForTarget(target),
    ok: true,
    ...(target === "staging" || target === "production"
      ? { preflightCommand: seedPreflightCommandForTarget(target) }
      : {}),
    target,
  };
}

export function parseSeedTarget(value: string | undefined): SeedTarget {
  if (value === undefined || value === "local") {
    return "local";
  }

  if (value === "test" || value === "staging" || value === "production") {
    return value;
  }

  throw new Error(`Unknown seed target: ${value}`);
}

function seedCommandForTarget(target: SeedTarget): readonly string[] {
  if (target === "local" || target === "test") {
    return [
      "APP_ENV=local",
      "CONVEX_AGENT_MODE=anonymous",
      "CONVEX_DEPLOYMENT=local:anonymous-agent",
      "CONVEX_LOCAL_BACKEND_STARTUP_TIMEOUT_SECS=120",
      "pnpm",
      "convex",
      "run",
      "internal/seed:seedLocalData",
    ];
  }

  if (target === "production") {
    return ["pnpm", "convex", "run", "--prod", "internal/seed:seedLocalData"];
  }

  return ["pnpm", "convex", "run", "--deployment", target, "internal/seed:seedLocalData"];
}

function seedPreflightCommandForTarget(target: "staging" | "production"): readonly string[] {
  if (target === "production") {
    return ["pnpm", "convex", "env", "list", "--prod"];
  }

  return ["pnpm", "convex", "env", "list", "--deployment", target];
}

export function parseConvexEnvList(output: string): Record<string, string> {
  return Object.fromEntries(
    output
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .map((line) => {
        const separatorIndex = line.indexOf("=");
        return separatorIndex === -1
          ? [line, ""]
          : [line.slice(0, separatorIndex), line.slice(separatorIndex + 1)];
      }),
  );
}

export function validateRemoteSeedEnv(
  target: SeedTarget,
  env: Record<string, string | undefined>,
): string | null {
  if (target !== "staging" && target !== "production") {
    return null;
  }

  if (env["APP_ENV"] !== target) {
    return `Refusing to seed ${target}: Convex env must include APP_ENV=${target}`;
  }

  if (env["PUBLIC_DEMO_MODE"] !== "true") {
    return `Refusing to seed ${target}: Convex env must include PUBLIC_DEMO_MODE=true`;
  }

  if (target === "production" && env["ALLOW_DEMO_SEED"] !== "true") {
    return "Refusing to seed production: Convex env must include ALLOW_DEMO_SEED=true";
  }

  return null;
}

function recordSeedStatus(root: string, target: string): void {
  const absolutePath = join(root, localServicesPath);
  const existing = existsSync(absolutePath)
    ? (JSON.parse(readFileSync(absolutePath, "utf8")) as Record<string, unknown>)
    : {};
  const convex =
    typeof existing["convex"] === "object" && existing["convex"] !== null
      ? (existing["convex"] as Record<string, unknown>)
      : {};

  mkdirSync(join(absolutePath, ".."), { recursive: true });
  writeFileSync(
    absolutePath,
    `${JSON.stringify(
      {
        ...existing,
        convex: {
          ...convex,
          seeded: true,
          seedTarget: target,
          seededAt: new Date().toISOString(),
        },
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
}

function readFlagValue(args: readonly string[], flag: string): string | undefined {
  const index = args.indexOf(flag);
  return index === -1 ? undefined : args[index + 1];
}
