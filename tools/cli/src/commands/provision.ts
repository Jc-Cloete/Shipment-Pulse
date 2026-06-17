import { failingCheck, passingCheck, type CommandResult } from "../lib/check-result.js";
import { buildProvisioningPlan } from "../provisioning/plan.js";
import {
  stateFromProvisioningPlan,
  writeProvisioningState,
  type ProvisioningState,
} from "../provisioning/provisioning-state.js";
import type { ProvisioningPlan } from "../provisioning/plan.js";

export type ProvisionCommandResult = CommandResult & {
  readonly plan?: ProvisioningPlan;
  readonly state?: ProvisioningState;
};

export function runProvision(root: string, args: readonly string[]): ProvisionCommandResult {
  if (args.includes("--help")) {
    return {
      checks: [
        passingCheck(
          "usage",
          "./scripts/provision [--target local|cloud-dev|staging|production|all] [--dry-run] [--yes] [--json]",
        ),
      ],
      ok: true,
      title: "Provision Help",
    };
  }

  try {
    const plan = buildProvisioningPlan({
      dryRun: args.includes("--dry-run"),
      target: readFlagValue(args, "--target"),
      yes: args.includes("--yes"),
    });
    const state = stateFromProvisioningPlan(plan);

    if (!plan.dryRun) {
      writeProvisioningState(root, state);
    }

    return {
      checks: [
        passingCheck("target", `${plan.summary}; targets: ${plan.expandedTargets.join(", ")}`),
        passingCheck("steps", `${plan.steps.length.toString()} provider steps planned`),
        passingCheck(
          "manual-steps",
          `${plan.steps.filter((step) => step.requiredManualStep === true).length.toString()} guided manual steps`,
        ),
      ],
      ok: true,
      plan,
      state,
      title: "Provision",
    };
  } catch (error) {
    return {
      checks: [
        failingCheck("provision", error instanceof Error ? error.message : "Provisioning failed"),
      ],
      ok: false,
      title: "Provision",
    };
  }
}

function readFlagValue(args: readonly string[], flag: string): string | undefined {
  const index = args.indexOf(flag);
  return index === -1 ? undefined : args[index + 1];
}
