import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkMobileConfig } from "./mobile-config.js";

describe("checkMobileConfig", () => {
  it("requires Shipment Pulse driver Maestro smokes", () => {
    const root = mkdtempSync(join(tmpdir(), "shipment-pulse-mobile-config-"));

    writeFixtureFile(
      root,
      "apps/mobile/app.config.ts",
      [
        'const productionBlockedAndroidPermissions = ["android.permission.ACCESS_COARSE_LOCATION", "android.permission.ACCESS_FINE_LOCATION", "android.permission.ACCESS_WIFI_STATE"];',
        'const config = { readMobilePublicConfig, permissions: [], jsEngine: "hermes", plugins: ["expo-secure-store"] };',
      ].join("\n"),
    );
    writeFixtureFile(
      root,
      "apps/mobile/src/config/mobile-env.ts",
      'export const scheme = "shipmentpulse";\n',
    );
    writeFixtureFile(
      root,
      "apps/mobile/src/storage/secure-storage.ts",
      "export const secure = true;\n",
    );
    writeFixtureFile(root, "apps/mobile/maestro/ios-driver-smoke.yaml", "appId: demo\n");
    writeFixtureFile(root, "apps/mobile/maestro/android-driver-smoke.yaml", "appId: demo\n");
    writeFixtureFile(root, "docs/TESTING.md", "The startup smoke threshold is documented.\n");

    expect(checkMobileConfig(root).filter((check) => !check.ok)).toEqual([]);
  });
});

function writeFixtureFile(root: string, relativePath: string, source: string): void {
  const absolutePath = join(root, relativePath);
  mkdirSync(dirname(absolutePath), { recursive: true });
  writeFileSync(absolutePath, source);
}
