import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { pathExists } from "../lib/file-system.js";

const requiredPaths = [
  "README.md",
  "AGENTS.md",
  "ARCHITECTURE.md",
  "docs/CONFIGURATION.md",
  "docs/DEPENDENCIES.md",
  "docs/DEPLOYMENT.md",
  "docs/FRONTEND.md",
  "docs/MOBILE.md",
  "docs/BACKEND.md",
  "docs/PRIVACY.md",
  "docs/QUALITY.md",
  "docs/RELEASES.md",
  "docs/RELIABILITY.md",
  "docs/SECURITY.md",
  "docs/TESTING.md",
  "docs/design-docs/index.md",
  "docs/exec-plans/active/README.md",
  "docs/exec-plans/completed/README.md",
  "docs/exec-plans/tech-debt-tracker.md",
  "docs/generated/env-contract.md",
  "docs/product-specs/index.md",
  "docs/references/README.md",
] as const;

export function checkDocsStructure(root: string): readonly CheckResult[] {
  return requiredPaths.map((relativePath) => {
    if (pathExists(root, relativePath)) {
      return passingCheck(`required:${relativePath}`, "exists");
    }

    return failingCheck(`required:${relativePath}`, "missing required documentation artifact");
  });
}
