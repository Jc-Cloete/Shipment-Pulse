import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { failingCheck, passingCheck, type CommandResult } from "../lib/check-result.js";
import { parseLifecycleTarget } from "./reset-local.js";

const localServicesPath = ".local/generated/local-services.json";

export function runSeed(root: string, args: readonly string[]): CommandResult {
  if (args.includes("--help")) {
    return {
      checks: [passingCheck("usage", "./scripts/seed [--target local|test] [--help]")],
      ok: true,
      title: "Seed Help",
    };
  }

  const target = parseLifecycleTarget(readFlagValue(args, "--target"));
  const result = spawnSync(
    "env",
    [
      "APP_ENV=local",
      "CONVEX_AGENT_MODE=anonymous",
      "CONVEX_DEPLOYMENT=local:anonymous-agent",
      "CONVEX_LOCAL_BACKEND_STARTUP_TIMEOUT_SECS=120",
      "pnpm",
      "convex",
      "run",
      "internal/seed:seedLocalData",
    ],
    {
      stdio: "inherit",
    },
  );

  if (result.status !== 0) {
    return {
      checks: [failingCheck("seed", `Convex seed failed for ${target}`)],
      ok: false,
      title: "Seed",
    };
  }

  recordSeedStatus(root, target);

  return {
    checks: [passingCheck("seed", `seeded deterministic ${target} data`)],
    ok: true,
    title: "Seed",
  };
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
