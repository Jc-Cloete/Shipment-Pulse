import { spawnSync } from "node:child_process";
import {
  failingCheck,
  passingCheck,
  type CheckResult,
  type CommandResult,
} from "../lib/check-result.js";

type ToolCheck = {
  readonly command: string;
  readonly name: string;
  readonly timeoutMs: number;
};

const requiredTools = [
  { command: "command -v git", name: "git", timeoutMs: 1_000 },
  { command: "command -v node", name: "node", timeoutMs: 1_000 },
  { command: "command -v pnpm", name: "pnpm", timeoutMs: 1_000 },
  { command: "command -v maestro", name: "maestro", timeoutMs: 1_000 },
  { command: "command -v gitleaks", name: "gitleaks", timeoutMs: 1_000 },
] as const satisfies readonly ToolCheck[];
const optionalTools = [
  { command: "command -v brew", name: "brew", timeoutMs: 1_000 },
  { command: "command -v mise", name: "mise", timeoutMs: 1_000 },
  { command: "pnpm exec vercel --version", name: "vercel", timeoutMs: 5_000 },
  { command: "pnpm exec eas --version", name: "eas", timeoutMs: 5_000 },
] as const satisfies readonly ToolCheck[];

export type DoctorOptions = {
  readonly requiredOnly?: boolean;
};

export function runDoctor(options: DoctorOptions = {}): CommandResult {
  const requiredOnly = options.requiredOnly === true;
  const checks = [
    ...requiredTools.map((tool) => checkTool(tool, true)),
    ...(requiredOnly ? [] : optionalTools.map((tool) => checkTool(tool, false))),
  ];

  return {
    title: requiredOnly ? "Doctor Required Checks" : "Doctor",
    ok: checks.filter((check) => check.severity === "error").every((check) => check.ok),
    checks,
  };
}

function checkTool(tool: ToolCheck, required: boolean): CheckResult {
  const result = spawnSync("/bin/sh", ["-c", tool.command], {
    encoding: "utf8",
    timeout: tool.timeoutMs,
  });

  if (result.status === 0) {
    return passingCheck(`tool:${tool.name}`, `${tool.name} is available`);
  }

  if (result.error) {
    return toolUnavailableCheck(
      tool.name,
      required,
      `${tool.name} lookup did not complete within ${tool.timeoutMs.toString()}ms`,
    );
  }

  return toolUnavailableCheck(tool.name, required, `${tool.name} was not available`);
}

function toolUnavailableCheck(tool: string, required: boolean, message: string): CheckResult {
  if (required) {
    return failingCheck(`tool:${tool}`, `${tool} is required: ${message}`);
  }

  return {
    name: `tool:${tool}`,
    severity: "warning",
    ok: true,
    message: `${tool} is optional for the current local workflow: ${message}`,
  };
}
