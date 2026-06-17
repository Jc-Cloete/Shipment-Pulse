import { rmSync } from "node:fs";
import { join } from "node:path";
import { failingCheck, passingCheck, type CommandResult } from "../lib/check-result.js";

export type LifecycleTarget = "local" | "test";

export type ResetLocalPlan = {
  readonly afterActions: readonly string[];
  readonly paths: readonly string[];
  readonly requiresConfirmation: boolean;
  readonly target: LifecycleTarget;
};

export type ResetLocalOptions = {
  readonly seed: boolean;
  readonly target: LifecycleTarget;
  readonly yes: boolean;
};

const resetPaths = [
  ".convex",
  ".local/telemetry",
  ".local/generated",
  ".local/generated/mobile-prebuild-check",
] as const;

export function parseLifecycleTarget(value: string | undefined): LifecycleTarget {
  if (value === undefined || value === "local") {
    return "local";
  }

  if (value === "test") {
    return "test";
  }

  throw new Error("Lifecycle commands are local/test guarded and refuse staging/production");
}

export function buildResetLocalPlan(options: ResetLocalOptions): ResetLocalPlan {
  return {
    afterActions: options.seed ? ["seed"] : [],
    paths: resetPaths,
    requiresConfirmation: !options.yes,
    target: options.target,
  };
}

export function runResetLocal(root: string, args: readonly string[]): CommandResult {
  if (args.includes("--help")) {
    return resetHelp();
  }

  const target = parseLifecycleTarget(readFlagValue(args, "--target"));
  const plan = buildResetLocalPlan({
    seed: args.includes("--seed"),
    target,
    yes: args.includes("--yes"),
  });

  if (plan.requiresConfirmation) {
    return {
      checks: [
        failingCheck(
          "reset-local",
          `Refusing to delete local state without --yes. Targets: ${plan.paths.join(", ")}`,
        ),
      ],
      ok: false,
      title: "Reset Local",
    };
  }

  for (const path of plan.paths) {
    rmSync(join(root, path), { force: true, recursive: true });
  }

  return {
    checks: [passingCheck("reset-local", `deleted local/test state for ${target}`)],
    ok: true,
    title: "Reset Local",
  };
}

function resetHelp(): CommandResult {
  return {
    checks: [
      passingCheck(
        "usage",
        "./scripts/reset-local [--target local|test] [--seed] [--yes] [--help]",
      ),
    ],
    ok: true,
    title: "Reset Local Help",
  };
}

function readFlagValue(args: readonly string[], flag: string): string | undefined {
  const index = args.indexOf(flag);
  return index === -1 ? undefined : args[index + 1];
}
