import { readFileSync } from "node:fs";
import { join } from "node:path";
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { listFiles, pathExists } from "../lib/file-system.js";

const appConfigPath = "apps/mobile/app.config.ts";
const mobileEnvPath = "apps/mobile/src/config/mobile-env.ts";
const secureStoragePath = "apps/mobile/src/storage/secure-storage.ts";

const sensitivePermissionMarkers = [
  "NSCameraUsageDescription",
  "NSMicrophoneUsageDescription",
  "NSLocationWhenInUseUsageDescription",
  "NSLocationAlwaysAndWhenInUseUsageDescription",
  "android.permission.CAMERA",
  "android.permission.RECORD_AUDIO",
] as const;

const requiredBlockedAndroidPermissions = [
  "android.permission.ACCESS_COARSE_LOCATION",
  "android.permission.ACCESS_FINE_LOCATION",
  "android.permission.ACCESS_WIFI_STATE",
] as const;

export function checkMobileConfig(root: string): readonly CheckResult[] {
  const checks: CheckResult[] = [];

  if (!pathExists(root, appConfigPath)) {
    checks.push(failingCheck("mobile-config", `${appConfigPath} is missing`));
  } else {
    const appConfig = readFile(root, appConfigPath);
    checks.push(
      appConfig.includes("readMobilePublicConfig")
        ? passingCheck("mobile-config", "app.config.ts uses the typed mobile env boundary")
        : failingCheck("mobile-config", "app.config.ts must use readMobilePublicConfig"),
    );
    checks.push(
      appConfig.includes("permissions: []")
        ? passingCheck("mobile-config", "mobile app requests zero Android permissions")
        : failingCheck("mobile-config", "mobile app must request zero Android permissions"),
    );
    checks.push(
      appConfig.includes('jsEngine: "hermes"')
        ? passingCheck("mobile-config", "mobile app explicitly enables Hermes")
        : failingCheck("mobile-config", "mobile app must explicitly set jsEngine to hermes"),
    );
    checks.push(
      sensitivePermissionMarkers.some((marker) => appConfig.includes(marker))
        ? failingCheck("mobile-config", "mobile app config contains a sensitive permission marker")
        : passingCheck("mobile-config", "mobile app config has no sensitive permission markers"),
    );
    const missingBlockedPermissions = requiredBlockedAndroidPermissions.filter(
      (permission) => !appConfig.includes(`"${permission}"`),
    );
    checks.push(
      missingBlockedPermissions.length === 0
        ? passingCheck(
            "mobile-config",
            "mobile app blocks transitive Android location/Wi-Fi permissions",
          )
        : failingCheck(
            "mobile-config",
            `mobile app must block transitive Android location/Wi-Fi permissions: ${missingBlockedPermissions.join(", ")}`,
          ),
    );
  }

  if (!pathExists(root, mobileEnvPath)) {
    checks.push(failingCheck("mobile-config", `${mobileEnvPath} is missing`));
  } else {
    const mobileEnv = readFile(root, mobileEnvPath);
    checks.push(
      mobileEnv.includes('"shipmentpulse"')
        ? passingCheck("mobile-config", "mobile app has the Shipment Pulse URL scheme")
        : failingCheck("mobile-config", "mobile app must define the shipmentpulse URL scheme"),
    );
  }

  checks.push(
    pathExists(root, "apps/mobile/ios") || pathExists(root, "apps/mobile/android")
      ? failingCheck("mobile-config", "generated apps/mobile/ios or apps/mobile/android is present")
      : passingCheck("mobile-config", "generated native folders are absent"),
  );
  checks.push(
    pathExists(root, "apps/mobile/maestro/ios-driver-smoke.yaml") &&
      pathExists(root, "apps/mobile/maestro/android-driver-smoke.yaml")
      ? passingCheck("mobile-config", "Maestro driver smoke flows exist for iOS and Android")
      : failingCheck("mobile-config", "Maestro driver smoke flows must exist for iOS and Android"),
  );
  checks.push(
    readFile(root, "docs/TESTING.md").includes("startup smoke threshold")
      ? passingCheck("mobile-config", "mobile startup smoke threshold is documented")
      : failingCheck(
          "mobile-config",
          "docs/TESTING.md must document the mobile startup smoke threshold",
        ),
  );

  const sourceFiles = listFiles(root).filter(
    (file) =>
      (file.endsWith(".ts") || file.endsWith(".tsx")) &&
      !file.endsWith(".d.ts") &&
      !file.startsWith("tools/cli/src/checks/"),
  );
  const secureStoreViolations = sourceFiles.filter((file) => {
    if (file === secureStoragePath) {
      return false;
    }

    return importsPackage(readFile(root, file), "expo-secure-store");
  });
  const lucideViolations = sourceFiles.filter((file) => {
    if (file.startsWith("packages/ui-mobile/")) {
      return false;
    }

    return readFile(root, file).includes("lucide-react-native");
  });
  const runtimeWarningAllowlistViolations = sourceFiles.filter((file) => {
    const source = readFile(root, file);
    return source.includes("LogBox.ignoreAllLogs") || source.includes("ignoreLogs");
  });

  checks.push(
    secureStoreViolations.length === 0
      ? passingCheck("mobile-config", "expo-secure-store is isolated to the secure storage wrapper")
      : failingCheck(
          "mobile-config",
          `expo-secure-store imported outside wrapper: ${secureStoreViolations.join(", ")}`,
        ),
  );
  checks.push(
    lucideViolations.length === 0
      ? passingCheck("mobile-config", "apps do not import lucide-react-native directly")
      : failingCheck(
          "mobile-config",
          `lucide-react-native imported outside ui-mobile: ${lucideViolations.join(", ")}`,
        ),
  );
  checks.push(
    runtimeWarningAllowlistViolations.length === 0
      ? passingCheck("mobile-config", "no mobile runtime warning allowlist entries found")
      : failingCheck(
          "mobile-config",
          `mobile runtime warning allowlist entries found: ${runtimeWarningAllowlistViolations.join(", ")}`,
        ),
  );

  return checks;
}

function readFile(root: string, relativePath: string): string {
  return readFileSync(join(root, relativePath), "utf8");
}

function importsPackage(source: string, packageName: string): boolean {
  return (
    source.includes(`from "${packageName}"`) ||
    source.includes(`from '${packageName}'`) ||
    source.includes(`import("${packageName}")`) ||
    source.includes(`import('${packageName}')`)
  );
}
