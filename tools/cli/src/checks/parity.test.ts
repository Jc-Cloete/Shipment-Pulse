import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkParity } from "./parity.js";

describe("checkParity", () => {
  it("passes for Shipment Pulse mobile driver routes and shared test IDs", () => {
    const root = mkdtempSync(join(tmpdir(), "shipment-pulse-parity-"));

    for (const route of [
      "apps/mobile/app/index.tsx",
      "apps/mobile/app/(auth)/sign-in.tsx",
      "apps/mobile/app/(auth)/sign-up.tsx",
      "apps/mobile/app/(app)/_layout.tsx",
      "apps/mobile/app/(app)/home.tsx",
      "apps/mobile/app/(app)/driver/index.tsx",
      "apps/mobile/app/(app)/driver/[shipmentId].tsx",
      "apps/mobile/app/(app)/profile.tsx",
      "apps/mobile/app/(app)/dev/components.tsx",
    ]) {
      writeFixtureFile(root, route, "export const route = true;\n");
    }

    writeFixtureFile(
      root,
      "packages/ui-mobile/src/primitives.tsx",
      [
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
      ]
        .map((name) => `export function ${name}() { return null; }`)
        .join("\n"),
    );
    writeFixtureFile(
      root,
      "packages/core/src/test-ids.ts",
      `
export const testIds = {
  adminOperations: { exceptionQueue: "adminOperations.exceptionQueue" },
  driver: {
    completeCheckpointButton: "driver.completeCheckpointButton",
    reportIssueButton: "driver.reportIssueButton",
    submitPodButton: "driver.submitPodButton",
    todayList: "driver.todayList",
  },
  shipments: { list: "shipments.list", map: "shipments.map", timeline: "shipments.timeline" },
};
`,
    );
    writeFixtureFile(
      root,
      "apps/mobile/app/(app)/driver/index.tsx",
      'const markers = ["driverToday"];\n',
    );
    writeFixtureFile(
      root,
      "apps/mobile/app/(app)/driver/[shipmentId].tsx",
      'const markers = ["completeCheckpoint", "reportException", "submitProofOfDelivery"];\n',
    );
    writeFixtureFile(
      root,
      "apps/mobile/src/features/driver/DriverShipmentList.tsx",
      `
import { testIds } from "@starter/core";
const markers = [testIds.driver.todayList, "LoadingState", "EmptyState", "ErrorState"];
`,
    );
    writeFixtureFile(
      root,
      "apps/mobile/src/features/driver/DriverShipmentDetail.tsx",
      `
import { testIds } from "@starter/core";
const markers = [
  testIds.driver.completeCheckpointButton,
  "LoadingState",
  "EmptyState",
  "ErrorState",
];
`,
    );
    writeFixtureFile(
      root,
      "apps/mobile/src/features/driver/IssueReportForm.tsx",
      `
import { testIds } from "@starter/core";
const markers = [testIds.driver.reportIssueButton];
`,
    );
    writeFixtureFile(
      root,
      "apps/mobile/src/features/driver/ProofOfDeliveryForm.tsx",
      `
import { testIds } from "@starter/core";
const markers = [testIds.driver.submitPodButton];
`,
    );
    writeFixtureFile(
      root,
      "apps/mobile/src/features/profile/ProfileDiagnostics.tsx",
      "export const diagnostics = true;\n",
    );
    writeFixtureFile(
      root,
      "apps/mobile/app/(app)/_layout.tsx",
      "const shell = ['EnvironmentBadge', 'ThemeControl'];\n",
    );
    writeFixtureFile(
      root,
      "apps/mobile/src/telemetry/mobile-telemetry.tsx",
      'const event = { platform: "mobile", createTelemetryEvent };\n',
    );

    expect(checkParity(root).filter((check) => !check.ok)).toEqual([]);
  });
});

function writeFixtureFile(root: string, relativePath: string, source: string): void {
  const absolutePath = join(root, relativePath);
  mkdirSync(dirname(absolutePath), { recursive: true });
  writeFileSync(absolutePath, source);
}
