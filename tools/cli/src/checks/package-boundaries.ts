import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { pathExists } from "../lib/file-system.js";

const requiredPackages = [
  "packages/core/package.json",
  "packages/domain/package.json",
  "packages/env/package.json",
  "packages/tokens/package.json",
  "packages/ui-contracts/package.json",
  "packages/ui-mobile/package.json",
  "packages/ui-web/package.json",
  "packages/telemetry/package.json",
  "packages/feature-flags/package.json",
  "packages/dev-only/package.json",
  "packages/test/package.json",
] as const;

export function checkPackageBoundaries(root: string): readonly CheckResult[] {
  const missing = requiredPackages.filter((path) => !pathExists(root, path));

  if (missing.length === 0) {
    return [passingCheck("package-boundaries", "required shared packages exist")];
  }

  return missing.map((path) => failingCheck("package-boundaries", `${path} is missing`));
}
