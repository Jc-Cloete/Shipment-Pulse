import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { failingCheck, passingCheck, type CommandResult } from "../lib/check-result.js";
import { writeCustomizeState } from "../customize/customize-state.js";
import { defaultTemplateIdentity, parseTemplateIdentity } from "../customize/identity.js";
import { buildReplacementPlan, type ReplacementPlan } from "../customize/replacements.js";

export type CustomizeCommandResult = CommandResult & {
  readonly plan?: ReplacementPlan;
};

export function runCustomize(root: string, args: readonly string[]): CustomizeCommandResult {
  if (args.includes("--help")) {
    return {
      checks: [
        passingCheck(
          "usage",
          "./scripts/customize [--dry-run] [--yes] [--json] [--display-name value] [--package-scope @scope]",
        ),
      ],
      ok: true,
      title: "Customize Help",
    };
  }

  try {
    const identity = parseTemplateIdentity({
      ...defaultTemplateIdentity,
      clerkProductionAppName:
        readFlagValue(args, "--clerk-production-name") ??
        defaultTemplateIdentity.clerkProductionAppName,
      clerkStagingAppName:
        readFlagValue(args, "--clerk-staging-name") ?? defaultTemplateIdentity.clerkStagingAppName,
      convexProjectName:
        readFlagValue(args, "--convex-project") ?? defaultTemplateIdentity.convexProjectName,
      mobileAndroidPackage:
        readFlagValue(args, "--android-package") ?? defaultTemplateIdentity.mobileAndroidPackage,
      mobileAppName: readFlagValue(args, "--mobile-name") ?? defaultTemplateIdentity.mobileAppName,
      mobileIosBundleIdentifier:
        readFlagValue(args, "--ios-bundle-id") ?? defaultTemplateIdentity.mobileIosBundleIdentifier,
      mobileScheme: readFlagValue(args, "--mobile-scheme") ?? defaultTemplateIdentity.mobileScheme,
      mobileSlug: readFlagValue(args, "--mobile-slug") ?? defaultTemplateIdentity.mobileSlug,
      packageScope: readFlagValue(args, "--package-scope") ?? defaultTemplateIdentity.packageScope,
      projectDisplayName:
        readFlagValue(args, "--display-name") ?? defaultTemplateIdentity.projectDisplayName,
      readmeTitle: readFlagValue(args, "--readme-title") ?? defaultTemplateIdentity.readmeTitle,
      vercelProjectName:
        readFlagValue(args, "--vercel-project") ?? defaultTemplateIdentity.vercelProjectName,
      webAppTitle: readFlagValue(args, "--web-title") ?? defaultTemplateIdentity.webAppTitle,
    });
    const plan = buildReplacementPlan(identity);

    if (args.includes("--dry-run") || !args.includes("--yes")) {
      return {
        checks: [
          passingCheck(
            "customize",
            `${plan.summary}; ${plan.replacements.length.toString()} replacements; pass --yes to apply`,
          ),
        ],
        ok: true,
        plan,
        title: "Customize Dry Run",
      };
    }

    for (const replacement of plan.replacements) {
      const absolutePath = join(root, replacement.file);
      const source = readFileSync(absolutePath, "utf8");
      writeFileSync(
        absolutePath,
        source.replaceAll(replacement.search, replacement.replacement),
        "utf8",
      );
    }

    writeCustomizeState(root, {
      appliedAt: new Date().toISOString(),
      identity,
      replacementCount: plan.replacements.length,
    });

    return {
      checks: [
        passingCheck("customize", `applied ${plan.replacements.length.toString()} replacements`),
      ],
      ok: true,
      plan,
      title: "Customize",
    };
  } catch (error) {
    return {
      checks: [
        failingCheck("customize", error instanceof Error ? error.message : "Customize failed"),
      ],
      ok: false,
      title: "Customize",
    };
  }
}

function readFlagValue(args: readonly string[], flag: string): string | undefined {
  const index = args.indexOf(flag);
  return index === -1 ? undefined : args[index + 1];
}
