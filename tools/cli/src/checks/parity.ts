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
  "apps/mobile/app/(app)/driver/index.tsx",
  "apps/mobile/app/(app)/driver/[shipmentId].tsx",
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
  "adminOperations.exceptionQueue",
  "driver.completeCheckpointButton",
  "driver.reportIssueButton",
  "driver.submitPodButton",
  "driver.todayList",
  "shipments.list",
  "shipments.map",
  "shipments.timeline",
] as const;

export function checkParity(root: string): readonly CheckResult[] {
  const checks: CheckResult[] = [];
  const missingRoutes = mobileRoutes.filter((route) => !pathExists(root, route));

  checks.push(
    missingRoutes.length === 0
      ? passingCheck(
          "parity",
          "mobile route manifest covers auth, app, driver, profile, and dev screens",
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

  const coreTestIds = readExistingFile(root, "packages/core/src/test-ids.ts");
  const missingTestIds = requiredTestIds.filter((testId) => !coreTestIds.includes(testId));
  checks.push(
    missingTestIds.length === 0
      ? passingCheck("parity", "shared test IDs cover shipment, admin, and driver surfaces")
      : failingCheck("parity", `shared test IDs missing: ${missingTestIds.join(", ")}`),
  );

  const mobileDriverFiles = [
    "apps/mobile/app/(app)/driver/index.tsx",
    "apps/mobile/app/(app)/driver/[shipmentId].tsx",
    "apps/mobile/src/features/driver/DriverShipmentList.tsx",
    "apps/mobile/src/features/driver/DriverShipmentDetail.tsx",
    "apps/mobile/src/features/driver/IssueReportForm.tsx",
    "apps/mobile/src/features/driver/ProofOfDeliveryForm.tsx",
  ]
    .map((file) => readExistingFile(root, file))
    .join("\n");
  const requiredDriverTestIds = [
    "testIds.driver.completeCheckpointButton",
    "testIds.driver.reportIssueButton",
    "testIds.driver.submitPodButton",
    "testIds.driver.todayList",
  ] as const;
  const missingDriverTestIds = requiredDriverTestIds.filter(
    (testId) => !mobileDriverFiles.includes(testId),
  );
  checks.push(
    missingDriverTestIds.length === 0
      ? passingCheck("parity", "mobile driver surfaces use shared driver test IDs")
      : failingCheck(
          "parity",
          `shared driver test IDs missing from mobile: ${missingDriverTestIds.join(", ")}`,
        ),
  );
  checks.push(
    ["driverToday", "completeCheckpoint", "reportException", "submitProofOfDelivery"].every(
      (marker) => mobileDriverFiles.includes(marker),
    )
      ? passingCheck("parity", "mobile driver surfaces expose shipment workflow actions")
      : failingCheck(
          "parity",
          "mobile driver surfaces must expose list, checkpoint, issue, and POD actions",
        ),
  );
  checks.push(
    ["LoadingState", "EmptyState", "ErrorState"].every((marker) =>
      mobileDriverFiles.includes(marker),
    )
      ? passingCheck("parity", "mobile driver slice renders loading, empty, and error states")
      : failingCheck("parity", "mobile driver slice must render loading, empty, and error states"),
  );

  const mobileLayout = readExistingFile(root, "apps/mobile/app/(app)/_layout.tsx");
  const mobileProfileScreen = readExistingFile(
    root,
    "apps/mobile/src/features/profile/ProfileScreen.tsx",
  );
  const mobileProfileDiagnostics = readExistingFile(
    root,
    "apps/mobile/src/features/profile/ProfileDiagnostics.tsx",
  );
  const mobileSettingsSurface = [mobileLayout, mobileProfileScreen, mobileProfileDiagnostics].join(
    "\n",
  );
  checks.push(
    mobileSettingsSurface.includes("EnvironmentBadge") &&
      mobileSettingsSurface.includes("ThemeControl")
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
