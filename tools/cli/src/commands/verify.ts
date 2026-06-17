import { checkBranchEnvironment } from "../checks/branch-environment.js";
import { checkDependencyAudit } from "../checks/dependency-audit.js";
import { checkDependencyInventory } from "../checks/dependency-inventory.js";
import { checkDocsStructure } from "../checks/docs-structure.js";
import { checkForbiddenDependencies } from "../checks/forbidden-dependencies.js";
import { checkForbiddenFiles } from "../checks/forbidden-files.js";
import { checkGeneratedDocs } from "../checks/generated-docs.js";
import { checkLicensePolicy } from "../checks/license-policy.js";
import { checkMobileConfig } from "../checks/mobile-config.js";
import { checkPackageBoundaries } from "../checks/package-boundaries.js";
import { checkParity } from "../checks/parity.js";
import { checkPublicRelease } from "../checks/public-release.js";
import { checkSchemaSummary } from "../checks/schema-summary.js";
import { checkSecretScan } from "../checks/secret-scan.js";
import { checkSourcePolicy } from "../checks/source-policy.js";
import { checkTelemetryPolicy } from "../checks/telemetry-policy.js";
import {
  parseVerificationMode,
  runVerificationCommands,
  type VerificationMode,
} from "../checks/verification-mode.js";
import { checkWebPerformance } from "../checks/web-performance.js";
import { type CommandResult } from "../lib/check-result.js";

export type VerifyOptions = {
  readonly args?: readonly string[] | undefined;
  readonly runCommands?: boolean | undefined;
};

export type VerifyCommandResult = CommandResult & {
  readonly durationMs: number;
  readonly finishedAt: string;
  readonly mode: VerificationMode;
  readonly startedAt: string;
};

export function runVerify(root: string, options: VerifyOptions = {}): VerifyCommandResult {
  const startedAtMs = Date.now();
  const startedAt = new Date(startedAtMs).toISOString();
  const { mode } = parseVerificationMode(options.args ?? []);
  const staticChecks = checksForMode(root, mode);
  const checks =
    options.runCommands === true
      ? [...staticChecks, ...runVerificationCommands(mode)]
      : staticChecks;
  const finishedAtMs = Date.now();

  return {
    durationMs: finishedAtMs - startedAtMs,
    finishedAt: new Date(finishedAtMs).toISOString(),
    mode,
    title: "Verification",
    ok: checks.every((check) => check.ok),
    checks,
    startedAt,
  };
}

function checksForMode(root: string, mode: VerificationMode) {
  const fastChecks = [
    ...checkDocsStructure(root),
    ...checkForbiddenFiles(root),
    ...checkGeneratedDocs(root),
    ...checkPackageBoundaries(root),
    ...checkSourcePolicy(root),
  ];

  if (mode === "fast") {
    return fastChecks;
  }

  const defaultChecks = [
    ...fastChecks,
    ...checkMobileConfig(root),
    ...checkParity(root),
    ...checkSchemaSummary(root),
    ...checkTelemetryPolicy(root),
    ...checkDependencyInventory(root),
    ...checkForbiddenDependencies(root),
    ...checkLicensePolicy(root),
    ...checkBranchEnvironment(root),
    ...checkWebPerformance(root),
    ...checkSecretScan("worktree"),
  ];

  const hardenedChecks =
    mode === "ci" || mode === "public-release"
      ? [...defaultChecks, ...checkDependencyAudit(root)]
      : defaultChecks;

  if (mode === "public-release") {
    return [...hardenedChecks, ...checkSecretScan("history"), ...checkPublicRelease(root)];
  }

  return hardenedChecks;
}
