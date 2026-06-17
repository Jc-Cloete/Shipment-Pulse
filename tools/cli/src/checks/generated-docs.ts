import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { pathExists } from "../lib/file-system.js";

const generatedDocs = [
  "docs/generated/env-contract.md",
  "docs/generated/package-boundaries.md",
  "docs/generated/provisioning-state.example.md",
  "docs/generated/route-map.md",
  "docs/generated/parity-report.md",
  "docs/generated/schema-summary.md",
  "docs/generated/dependency-inventory.md",
] as const;

type EnvGeneratorOutput = {
  readonly contract: string;
  readonly examples: Readonly<Record<string, string>>;
};

export function checkGeneratedDocs(root: string): readonly CheckResult[] {
  const expectedEnvOutput = readExpectedEnvOutput(root);
  const driftChecks =
    expectedEnvOutput instanceof Error
      ? [failingCheck("generated-docs", expectedEnvOutput.message)]
      : checkEnvGeneratedFiles(root, expectedEnvOutput);
  const missing = generatedDocs.filter((path) => !pathExists(root, path));

  if (missing.length === 0 && driftChecks.every((check) => check.ok)) {
    return [passingCheck("generated-docs", "template-safe generated docs exist")];
  }

  return [
    ...missing.map((path) => failingCheck("generated-docs", `${path} is missing`)),
    ...driftChecks,
  ];
}

function checkEnvGeneratedFiles(
  root: string,
  expected: EnvGeneratorOutput,
): readonly CheckResult[] {
  const envExampleChecks = Object.entries(expected.examples).map(([path, source]) =>
    checkGeneratedFile(root, path, source),
  );
  const envContractCheck = checkGeneratedFile(
    root,
    "docs/generated/env-contract.md",
    expected.contract,
  );

  return [...envExampleChecks, envContractCheck].filter((check) => !check.ok);
}

function checkGeneratedFile(root: string, relativePath: string, expected: string): CheckResult {
  if (!pathExists(root, relativePath)) {
    return failingCheck("generated-docs", `${relativePath} is missing`);
  }

  const actual = readFileSync(join(root, relativePath), "utf8");

  if (actual === expected) {
    return passingCheck("generated-docs", `${relativePath} is current`);
  }

  return failingCheck("generated-docs", `${relativePath} is stale`);
}

function readExpectedEnvOutput(root: string): EnvGeneratorOutput | Error {
  const script = [
    'import { buildEnvContractMarkdown, buildEnvExample, envExampleTargets } from "@starter/env";',
    "const examples = Object.fromEntries(envExampleTargets.map((target) => [target.path, buildEnvExample(target.id)]));",
    "console.log(JSON.stringify({ contract: buildEnvContractMarkdown(), examples }));",
  ].join("\n");
  const result = spawnSync("node", ["--import", "tsx", "--input-type=module", "--eval", script], {
    cwd: root,
    encoding: "utf8",
  });

  if (result.status !== 0) {
    return new Error(
      `env example generator failed${result.stderr.length === 0 ? "" : `: ${result.stderr.trim()}`}`,
    );
  }

  return JSON.parse(result.stdout) as EnvGeneratorOutput;
}
