export type ProvisionTarget = "local" | "cloud-dev" | "staging" | "production" | "all";
export type ExpandedProvisionTarget = Exclude<ProvisionTarget, "all">;
export type ProvisionProvider = "clerk" | "convex" | "eas" | "github" | "vercel";
export type ProvisionStepKind = "check" | "create" | "guide" | "verify" | "write-env";

export type ProvisioningStep = {
  readonly command?: string;
  readonly description: string;
  readonly kind: ProvisionStepKind;
  readonly provider: ProvisionProvider;
  readonly requiredManualStep?: boolean;
  readonly secretValue?: string;
  readonly target: ExpandedProvisionTarget;
};

export type ProvisioningPlanOptions = {
  readonly dryRun: boolean;
  readonly target: string | undefined;
  readonly yes: boolean;
};

export type ProvisioningPlan = {
  readonly dryRun: boolean;
  readonly expandedTargets: readonly ExpandedProvisionTarget[];
  readonly steps: readonly ProvisioningStep[];
  readonly summary: string;
  readonly target: ProvisionTarget;
  readonly yes: boolean;
};

const expandedTargets = ["local", "cloud-dev", "staging", "production"] as const;

export function buildProvisioningPlan(options: ProvisioningPlanOptions): ProvisioningPlan {
  const target = parseProvisionTarget(options.target);
  const targets = target === "all" ? expandedTargets : [target];
  const steps = targets.flatMap((expandedTarget) => providerStepsForTarget(expandedTarget));

  return {
    dryRun: options.dryRun,
    expandedTargets: targets,
    steps,
    summary: `${options.dryRun ? "dry-run" : "guided"} provisioning plan for ${target}`,
    target,
    yes: options.yes,
  };
}

export function parseProvisionTarget(value: string | undefined): ProvisionTarget {
  if (value === undefined) {
    return "cloud-dev";
  }

  if (
    value === "local" ||
    value === "cloud-dev" ||
    value === "staging" ||
    value === "production" ||
    value === "all"
  ) {
    return value;
  }

  throw new Error(`Unsupported provision target: ${value}`);
}

function providerStepsForTarget(target: ExpandedProvisionTarget): readonly ProvisioningStep[] {
  return [
    clerkSteps(target),
    convexSteps(target),
    vercelSteps(target),
    easSteps(target),
    githubSteps(target),
  ].flat();
}

function clerkSteps(target: ExpandedProvisionTarget): readonly ProvisioningStep[] {
  if (target === "local") {
    return [
      step("clerk", target, "check", "Confirm deterministic local/test auth remains active"),
      step(
        "clerk",
        target,
        "verify",
        "Verify no Clerk cloud account is required for local startup",
      ),
    ];
  }

  return [
    step("clerk", target, "guide", `Create or verify Clerk ${target} application`, undefined, true),
    step("clerk", target, "guide", "Enable Convex JWT template named convex", undefined, true),
    step(
      "clerk",
      target,
      "verify",
      "Verify publishable key, issuer domain, and application ID are present",
    ),
  ];
}

function convexSteps(target: ExpandedProvisionTarget): readonly ProvisioningStep[] {
  if (target === "local") {
    return [
      step(
        "convex",
        target,
        "check",
        "Select Convex local deployment",
        "convex deployment select local",
      ),
      step("convex", target, "verify", "Verify local function spec", "convex function-spec"),
    ];
  }

  const deployment = target === "production" ? "production" : "staging";
  return [
    step("convex", target, "check", "Check Convex CLI authentication", "convex dashboard"),
    step(
      "convex",
      target,
      "create",
      `Create or link Convex ${deployment} deployment`,
      `convex deployment create ${deployment} --type prod --select`,
    ),
    step(
      "convex",
      target,
      "verify",
      `Verify Convex ${deployment} function spec`,
      `convex function-spec --deployment ${deployment}`,
    ),
  ];
}

function vercelSteps(target: ExpandedProvisionTarget): readonly ProvisioningStep[] {
  if (target === "local") {
    return [step("vercel", target, "check", "No Vercel project is required for local startup")];
  }

  return [
    step("vercel", target, "check", "Check Vercel CLI authentication", "pnpm exec vercel whoami"),
    step("vercel", target, "create", "Link Vercel project for apps/web", "pnpm exec vercel link"),
    step(
      "vercel",
      target,
      "write-env",
      "Set Vercel preview/production env values",
      "pnpm exec vercel env add",
    ),
    step(
      "vercel",
      target,
      "verify",
      "Pull Vercel preview env for local validation",
      "pnpm exec vercel pull --environment=preview",
    ),
  ];
}

function easSteps(target: ExpandedProvisionTarget): readonly ProvisioningStep[] {
  if (target === "local") {
    return [step("eas", target, "check", "No EAS cloud project is required for local startup")];
  }

  return [
    step("eas", target, "check", "Check EAS CLI authentication", "pnpm exec eas whoami"),
    step("eas", target, "create", "Initialize or link Expo/EAS project", "pnpm exec eas init"),
    step("eas", target, "verify", "Verify EAS project info", "pnpm exec eas project:info"),
    step(
      "eas",
      target,
      "guide",
      "Confirm Apple/Google credentials before cloud release builds",
      undefined,
      true,
    ),
  ];
}

function githubSteps(target: ExpandedProvisionTarget): readonly ProvisioningStep[] {
  if (target === "local") {
    return [step("github", target, "check", "No GitHub secrets are required for local startup")];
  }

  return [
    step("github", target, "check", "Check GitHub CLI authentication", "gh auth status"),
    step("github", target, "write-env", "Set required GitHub Actions secrets", "gh secret set"),
    step(
      "github",
      target,
      "guide",
      "Confirm GitHub secret scanning and push protection settings",
      undefined,
      true,
    ),
  ];
}

function step(
  provider: ProvisionProvider,
  target: ExpandedProvisionTarget,
  kind: ProvisionStepKind,
  description: string,
  command?: string,
  requiredManualStep?: boolean,
): ProvisioningStep {
  return {
    ...(command === undefined ? {} : { command }),
    description,
    kind,
    provider,
    ...(requiredManualStep === true ? { requiredManualStep: true } : {}),
    target,
  };
}
