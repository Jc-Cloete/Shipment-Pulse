import { defaultTemplateIdentity, type TemplateIdentity } from "./identity.js";

export type Replacement = {
  readonly file: string;
  readonly replacement: string;
  readonly search: string;
};

export type ReplacementPlan = {
  readonly replacements: readonly Replacement[];
  readonly summary: string;
};

export function buildReplacementPlan(identity: TemplateIdentity): ReplacementPlan {
  const replacements = [
    replacement("README.md", defaultTemplateIdentity.readmeTitle, identity.readmeTitle),
    replacement(
      "ARCHITECTURE.md",
      defaultTemplateIdentity.projectDisplayName,
      identity.projectDisplayName,
    ),
    replacement("package.json", defaultTemplateIdentity.packageScope, identity.packageScope),
    replacement("apps/web/index.html", defaultTemplateIdentity.webAppTitle, identity.webAppTitle),
    replacement(
      "apps/mobile/app.config.ts",
      defaultTemplateIdentity.mobileAppName,
      identity.mobileAppName,
    ),
    replacement(
      "apps/mobile/app.config.ts",
      defaultTemplateIdentity.mobileSlug,
      identity.mobileSlug,
    ),
    replacement(
      "apps/mobile/app.config.ts",
      defaultTemplateIdentity.mobileScheme,
      identity.mobileScheme,
    ),
    replacement(
      "apps/mobile/app.config.ts",
      defaultTemplateIdentity.mobileIosBundleIdentifier,
      identity.mobileIosBundleIdentifier,
    ),
    replacement(
      "apps/mobile/app.config.ts",
      defaultTemplateIdentity.mobileAndroidPackage,
      identity.mobileAndroidPackage,
    ),
    replacement(
      "vercel.json",
      defaultTemplateIdentity.vercelProjectName,
      identity.vercelProjectName,
    ),
    replacement(
      "docs/DEPLOYMENT.md",
      defaultTemplateIdentity.convexProjectName,
      identity.convexProjectName,
    ),
    replacement(
      "docs/SECURITY.md",
      defaultTemplateIdentity.clerkStagingAppName,
      identity.clerkStagingAppName,
    ),
    replacement(
      "docs/SECURITY.md",
      defaultTemplateIdentity.clerkProductionAppName,
      identity.clerkProductionAppName,
    ),
  ].filter((entry) => entry.search !== entry.replacement);

  return {
    replacements,
    summary: `Customize template identity for ${identity.projectDisplayName}`,
  };
}

function replacement(file: string, search: string, replacementValue: string): Replacement {
  return { file, replacement: replacementValue, search };
}
