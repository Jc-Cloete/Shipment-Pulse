import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { listFiles } from "../lib/file-system.js";

const forbiddenEnvFilePattern = /(^|\/)\.env\.(staging|production)$/u;
const forbiddenLocalGeneratedPattern = /^docs\/generated\/provisioning-state\.md$/u;
const forbiddenSourceJsPattern = /^(apps|packages|tools|convex)\/.*\.(js|jsx)$/u;
const approvedGeneratedJsPattern = /^convex\/_generated\/.*\.(js|jsx)$/u;

export function checkForbiddenFiles(root: string): readonly CheckResult[] {
  const files = listFiles(root);
  const forbiddenFiles = files.filter((file) => {
    return (
      forbiddenEnvFilePattern.test(file) ||
      forbiddenLocalGeneratedPattern.test(file) ||
      (forbiddenSourceJsPattern.test(file) && !approvedGeneratedJsPattern.test(file))
    );
  });

  if (forbiddenFiles.length === 0) {
    return [passingCheck("forbidden-files", "no forbidden files found")];
  }

  return forbiddenFiles.map((file) =>
    failingCheck("forbidden-files", `${file} must not be committed`),
  );
}
