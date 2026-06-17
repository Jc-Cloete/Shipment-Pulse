import { readFileSync } from "node:fs";
import { join } from "node:path";
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { pathExists } from "../lib/file-system.js";

const mobileRoutes = [
  "apps/mobile/app/index.tsx",
  "apps/mobile/app/(auth)/sign-in.tsx",
  "apps/mobile/app/(auth)/sign-up.tsx",
  "apps/mobile/app/(app)/_layout.tsx",
  "apps/mobile/app/(app)/home.tsx",
  "apps/mobile/app/(app)/projects/index.tsx",
  "apps/mobile/app/(app)/projects/[projectId].tsx",
  "apps/mobile/app/(app)/profile.tsx",
  "apps/mobile/app/(app)/dev/components.tsx",
] as const;

const requiredMobileUiPrimitives = [
  "Button",
  "IconButton",
  "TextInput",
  "FormField",
  "Label",
  "ValidationMessage",
  "Screen",
  "Container",
  "Stack",
  "EmptyState",
  "ErrorState",
  "LoadingState",
  "EnvironmentBadge",
  "ThemeControl",
  "Icon",
] as const;

const requiredTestIds = [
  "testIds.projects.nameInput",
  "testIds.projects.descriptionInput",
  "testIds.projects.submitButton",
  "testIds.projects.archiveButton",
  "testIds.projects.list",
  "testIds.profile.diagnosticsPanel",
] as const;

export function checkParity(root: string): readonly CheckResult[] {
  const checks: CheckResult[] = [];
  const missingRoutes = mobileRoutes.filter((route) => !pathExists(root, route));

  checks.push(
    missingRoutes.length === 0
      ? passingCheck(
          "parity",
          "mobile route manifest covers auth, app, project, profile, and dev screens",
        )
      : failingCheck("parity", `mobile routes missing: ${missingRoutes.join(", ")}`),
  );

  const uiMobile = readExistingFile(root, "packages/ui-mobile/src/primitives.tsx");
  const missingPrimitives = requiredMobileUiPrimitives.filter(
    (name) => !uiMobile.includes(`function ${name}`) && !uiMobile.includes(`const ${name}`),
  );
  checks.push(
    missingPrimitives.length === 0
      ? passingCheck("parity", "mobile UI exports the shared primitive set")
      : failingCheck("parity", `mobile UI primitives missing: ${missingPrimitives.join(", ")}`),
  );

  const mobileProjectForm = readExistingFile(
    root,
    "apps/mobile/src/features/projects/ProjectForm.tsx",
  );
  checks.push(
    mobileProjectForm.includes('name="name"') && mobileProjectForm.includes('name="description"')
      ? passingCheck("parity", "mobile project form uses shared project field names")
      : failingCheck("parity", "mobile project form must use name and description fields"),
  );

  const mobileProjectFiles = [
    "apps/mobile/src/features/projects/ProjectForm.tsx",
    "apps/mobile/src/features/projects/ProjectList.tsx",
    "apps/mobile/src/features/projects/ProjectListScreen.tsx",
    "apps/mobile/src/features/projects/ProjectDetailScreen.tsx",
    "apps/mobile/src/features/profile/ProfileDiagnostics.tsx",
  ]
    .map((file) => readExistingFile(root, file))
    .join("\n");
  const missingTestIds = requiredTestIds.filter((testId) => !mobileProjectFiles.includes(testId));
  checks.push(
    missingTestIds.length === 0
      ? passingCheck("parity", "mobile project and profile surfaces use shared test IDs")
      : failingCheck("parity", `shared test IDs missing from mobile: ${missingTestIds.join(", ")}`),
  );
  checks.push(
    ["createProject", "updateProject", "archiveProject"].every((marker) =>
      mobileProjectFiles.includes(marker),
    )
      ? passingCheck("parity", "mobile projects implement create, edit, and archive actions")
      : failingCheck("parity", "mobile projects must implement create, edit, and archive actions"),
  );
  checks.push(
    ["LoadingState", "EmptyState", "ErrorState"].every((marker) =>
      mobileProjectFiles.includes(marker),
    )
      ? passingCheck("parity", "mobile project slice renders loading, empty, and error states")
      : failingCheck("parity", "mobile project slice must render loading, empty, and error states"),
  );

  const mobileLayout = readExistingFile(root, "apps/mobile/app/(app)/_layout.tsx");
  checks.push(
    mobileLayout.includes("EnvironmentBadge") && mobileLayout.includes("ThemeControl")
      ? passingCheck("parity", "mobile shell exposes environment badge and theme control")
      : failingCheck("parity", "mobile shell must expose environment badge and theme control"),
  );

  const mobileTelemetry = readExistingFile(root, "apps/mobile/src/telemetry/mobile-telemetry.tsx");
  checks.push(
    mobileTelemetry.includes('platform: "mobile"') &&
      mobileTelemetry.includes("createTelemetryEvent")
      ? passingCheck("parity", "mobile telemetry declares correlated mobile events")
      : failingCheck("parity", "mobile telemetry must declare correlated mobile events"),
  );

  return checks;
}

function readExistingFile(root: string, relativePath: string): string {
  if (!pathExists(root, relativePath)) {
    return "";
  }

  return readFileSync(join(root, relativePath), "utf8");
}
