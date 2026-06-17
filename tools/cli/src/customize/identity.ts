export type TemplateIdentity = {
  readonly projectDisplayName: string;
  readonly packageScope: string;
  readonly webAppTitle: string;
  readonly mobileAppName: string;
  readonly mobileSlug: string;
  readonly mobileScheme: string;
  readonly mobileIosBundleIdentifier: string;
  readonly mobileAndroidPackage: string;
  readonly vercelProjectName: string;
  readonly convexProjectName: string;
  readonly clerkStagingAppName: string;
  readonly clerkProductionAppName: string;
  readonly readmeTitle: string;
};

export const defaultTemplateIdentity = {
  clerkProductionAppName: "Agent Starter Production",
  clerkStagingAppName: "Agent Starter Staging",
  convexProjectName: "agent-starter",
  mobileAndroidPackage: "com.agentstarter.mobile",
  mobileAppName: "Agent Starter",
  mobileIosBundleIdentifier: "com.agentstarter.mobile",
  mobileScheme: "agentstarter",
  mobileSlug: "agent-starter",
  packageScope: "@starter",
  projectDisplayName: "Agent Starter",
  readmeTitle: "Agent-First Web and Mobile Starter",
  vercelProjectName: "agent-starter",
  webAppTitle: "Agent Starter",
} as const satisfies TemplateIdentity;

const packageScopePattern = /^@[a-z][a-z0-9-]*(?:\/[a-z][a-z0-9-]*)?$/u;
const mobileSchemePattern = /^[a-z][a-z0-9+.-]*$/u;
const reverseDnsPattern = /^[a-z][a-z0-9]*(?:\.[a-z][a-z0-9]*)+$/u;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const blockedSecretFragments = [
  "secret",
  "token",
  "password",
  "sk_",
  "pk_live_",
  "pk_test_",
] as const;

export function parseTemplateIdentity(input: TemplateIdentity): TemplateIdentity {
  validateNoSecretText(input);

  if (!packageScopePattern.test(input.packageScope)) {
    throw new Error("package scope must start with @ and contain lowercase npm-safe segments");
  }

  if (!slugPattern.test(input.mobileSlug)) {
    throw new Error("mobile slug must use lowercase letters, numbers, and hyphens");
  }

  if (!mobileSchemePattern.test(input.mobileScheme)) {
    throw new Error("mobile scheme must be lowercase URL-safe text");
  }

  if (!reverseDnsPattern.test(input.mobileIosBundleIdentifier)) {
    throw new Error("iOS bundle identifier must be lowercase reverse-DNS text");
  }

  if (!reverseDnsPattern.test(input.mobileAndroidPackage)) {
    throw new Error("Android package must be lowercase reverse-DNS text");
  }

  return input;
}

function validateNoSecretText(identity: TemplateIdentity): void {
  for (const value of Object.values(identity)) {
    const normalized = value.toLowerCase();
    const blocked = blockedSecretFragments.find((fragment) => normalized.includes(fragment));

    if (blocked !== undefined) {
      throw new Error(`customization values must not contain secret-like text: ${blocked}`);
    }
  }
}
