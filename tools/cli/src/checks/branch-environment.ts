import { readFileSync } from "node:fs";
import { join } from "node:path";
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { pathExists } from "../lib/file-system.js";

export function checkBranchEnvironment(root: string): readonly CheckResult[] {
  const checks: CheckResult[] = [];
  const deploymentDoc = readFileSync(join(root, "docs/DEPLOYMENT.md"), "utf8");
  const releaseDoc = readFileSync(join(root, "docs/RELEASES.md"), "utf8");
  const publicReleaseWorkflow = readFileSync(
    join(root, ".github/workflows/public-release.yml"),
    "utf8",
  );
  const webEnv = readFileSync(join(root, "apps/web/src/config/env.ts"), "utf8");
  const mobileEnv = readFileSync(join(root, "apps/mobile/src/config/mobile-env.ts"), "utf8");

  checks.push(
    deploymentDoc.includes("`main`") &&
      deploymentDoc.includes("staging") &&
      deploymentDoc.includes("`prod`") &&
      deploymentDoc.includes("production")
      ? passingCheck(
          "branch-environment",
          "deployment docs map main to staging and prod to production",
        )
      : failingCheck(
          "branch-environment",
          "deployment docs must map main to staging and prod to production",
        ),
  );
  checks.push(
    releaseDoc.includes("feature branch") &&
      releaseDoc.includes("validated `main`") &&
      releaseDoc.includes("`prod`")
      ? passingCheck("branch-environment", "release docs describe feature to main to prod flow")
      : failingCheck(
          "branch-environment",
          "release docs must describe feature branch to main to prod flow",
        ),
  );
  checks.push(
    publicReleaseWorkflow.includes('branches: ["prod"]') || publicReleaseWorkflow.includes("- prod")
      ? passingCheck("branch-environment", "public-release workflow is scoped to prod")
      : failingCheck("branch-environment", "public-release workflow must run on prod pushes"),
  );
  checks.push(
    webEnv.includes('appEnv === "local" || appEnv === "test"') &&
      mobileEnv.includes('appEnv === "local" || appEnv === "test"')
      ? passingCheck("branch-environment", "local/test auth boundaries are explicit")
      : failingCheck(
          "branch-environment",
          "local/test auth must be explicit in web and mobile env boundaries",
        ),
  );
  checks.push(
    pathExists(root, "vercel.json")
      ? passingCheck("branch-environment", "repo-safe Vercel config exists")
      : failingCheck("branch-environment", "vercel.json must exist before public release"),
  );

  return checks;
}
