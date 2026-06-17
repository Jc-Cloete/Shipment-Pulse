import { readFileSync } from "node:fs";
import { join } from "node:path";
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { readPnpmLicenseMap } from "./dependency-inventory.js";

const allowedLicenseIds = new Set([
  "0BSD",
  "Apache-2.0",
  "BSD",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "ISC",
  "MIT",
  "MIT-0",
]);
const reviewRequiredLicenseIds = new Set([
  "BlueOak-1.0.0",
  "CC-BY-4.0",
  "CC0-1.0",
  "MPL-2.0",
  "Python-2.0",
  "Unlicense",
]);
const blockedLicensePrefixes = ["AGPL", "GPL", "LGPL"] as const;

export function checkLicensePolicy(root: string): readonly CheckResult[] {
  const dependencyDoc = readFileSync(join(root, "docs/DEPENDENCIES.md"), "utf8");
  const licenseMap = readPnpmLicenseMap(root);
  const violations = [...licenseMap.values()].flatMap((packageLicense) => {
    const decision = evaluateLicenseExpression(packageLicense.license);

    if (decision === "allowed") {
      return [];
    }

    const packageVersions = packageLicense.versions.join(", ");
    const documented =
      dependencyDoc.includes(`\`${packageLicense.name}\``) &&
      dependencyDoc.includes(`\`${packageLicense.license}\``);

    if (decision === "review-required" && documented) {
      return [];
    }

    const policy = decision === "blocked" ? "blocked" : "review-required and undocumented";
    return [
      failingCheck(
        "license-policy",
        `${packageLicense.name}@${packageVersions} uses ${packageLicense.license}, which is ${policy}`,
      ),
    ];
  });

  if (violations.length === 0) {
    return [passingCheck("license-policy", "dependency licenses satisfy the documented policy")];
  }

  return violations;
}

export function evaluateLicenseExpression(
  expression: string,
): "allowed" | "blocked" | "review-required" {
  const ids = licenseIds(expression);

  if (ids.length === 0 || ids.some((id) => id === "unknown" || id === "UNLICENSED")) {
    return "blocked";
  }

  if (expression.includes(" OR ") && ids.some((id) => allowedLicenseIds.has(id))) {
    return "allowed";
  }

  if (ids.some((id) => blockedLicensePrefixes.some((prefix) => id.startsWith(prefix)))) {
    return "blocked";
  }

  if (ids.every((id) => allowedLicenseIds.has(id))) {
    return "allowed";
  }

  if (ids.every((id) => allowedLicenseIds.has(id) || reviewRequiredLicenseIds.has(id))) {
    return "review-required";
  }

  return "review-required";
}

function licenseIds(expression: string): readonly string[] {
  return expression
    .replaceAll("(", " ")
    .replaceAll(")", " ")
    .split(/\s+(?:AND|OR|WITH)\s+|\s+/u)
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && part !== "exception");
}
