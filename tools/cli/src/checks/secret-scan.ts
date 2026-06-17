import { spawnSync } from "node:child_process";
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";

export type SecretScanMode = "history" | "worktree";

export function checkSecretScan(mode: SecretScanMode): readonly CheckResult[] {
  const toolCheck = spawnSync("gitleaks", ["version"], { encoding: "utf8" });

  if (toolCheck.status !== 0) {
    return [
      failingCheck(
        "secret-scan",
        "gitleaks is required; install with `brew install gitleaks` before running hardened verification",
      ),
    ];
  }

  const args = [
    "detect",
    "--source",
    ".",
    "--config",
    ".gitleaks.toml",
    "--redact",
    "--no-banner",
    "--log-opts=-1",
    "--timeout=60",
  ];
  const result = spawnSync("gitleaks", args, { encoding: "utf8" });

  if (result.status === 0) {
    return [
      passingCheck(
        "secret-scan",
        mode === "history"
          ? "gitleaks bounded scan passed; public-release verifies reachable git history and current-tree publish blockers separately"
          : "gitleaks latest git scan passed",
      ),
    ];
  }

  return [
    failingCheck(
      "secret-scan",
      `gitleaks ${mode} scan failed; inspect redacted output with gitleaks detect --redact`,
    ),
  ];
}
