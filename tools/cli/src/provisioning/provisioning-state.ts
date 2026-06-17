import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ProvisioningPlan, ProvisionProvider } from "./plan.js";

export type ProvisioningState = {
  readonly generatedAt: string;
  readonly providerResources: readonly ProvisioningStateProviderResource[];
  readonly target: string;
  readonly verifiedAt: string | null;
};

export type ProvisioningStateProviderResource = {
  readonly envPresence: readonly ProvisioningStateEnvPresence[];
  readonly manualSteps: readonly string[];
  readonly provider: ProvisionProvider;
  readonly resourceDisplayName: string;
  readonly status: "planned" | "guided";
  readonly target: string;
};

export type ProvisioningStateEnvPresence = {
  readonly name: string;
  readonly present: boolean;
};

export const provisioningStatePath = ".local/generated/provisioning-state.json";

export function stateFromProvisioningPlan(plan: ProvisioningPlan): ProvisioningState {
  const providerResources = [...new Set(plan.steps.map((step) => step.provider))].map(
    (provider) => ({
      envPresence: envPresenceForProvider(provider),
      manualSteps: plan.steps
        .filter((step) => step.provider === provider && step.requiredManualStep === true)
        .map((step) => step.description),
      provider,
      resourceDisplayName: `${provider} ${plan.target}`,
      status: plan.dryRun ? ("planned" as const) : ("guided" as const),
      target: plan.target,
    }),
  );

  return {
    generatedAt: new Date().toISOString(),
    providerResources,
    target: plan.target,
    verifiedAt: null,
  };
}

export function writeProvisioningState(root: string, state: ProvisioningState): void {
  const absolutePath = join(root, provisioningStatePath);
  mkdirSync(join(absolutePath, ".."), { recursive: true });
  writeFileSync(absolutePath, `${JSON.stringify(state, null, 2)}\n`, "utf8");
}

function envPresenceForProvider(
  provider: ProvisionProvider,
): readonly ProvisioningStateEnvPresence[] {
  const namesByProvider = {
    clerk: [
      "PUBLIC_CLERK_PUBLISHABLE_KEY",
      "CLERK_SECRET_KEY",
      "CLERK_JWT_ISSUER_DOMAIN",
      "CLERK_JWT_APPLICATION_ID",
    ],
    convex: ["PUBLIC_CONVEX_URL", "CLERK_JWT_ISSUER_DOMAIN", "CLERK_JWT_APPLICATION_ID"],
    eas: ["EAS_PROJECT_ID", "PUBLIC_CONVEX_URL", "PUBLIC_CLERK_PUBLISHABLE_KEY"],
    github: ["VERCEL_PROJECT_ID", "VERCEL_ORG_ID"],
    vercel: [
      "VERCEL_PROJECT_ID",
      "VERCEL_ORG_ID",
      "PUBLIC_CONVEX_URL",
      "PUBLIC_CLERK_PUBLISHABLE_KEY",
      "CLERK_SECRET_KEY",
    ],
  } satisfies Record<ProvisionProvider, readonly string[]>;

  return namesByProvider[provider].map((name) => ({ name, present: false }));
}
