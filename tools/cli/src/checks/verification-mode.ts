import { spawnSync } from "node:child_process";
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";

export const verificationModes = ["default", "fast", "changed", "ci", "public-release"] as const;

export type VerificationMode = (typeof verificationModes)[number];

export type ParsedVerificationMode = {
  readonly mode: VerificationMode;
  readonly passthroughArgs: readonly string[];
};

export type VerificationCommand = {
  readonly args: readonly string[];
  readonly label: string;
  readonly timeoutMs?: number;
};

const modeFlags = {
  "--changed": "changed",
  "--ci": "ci",
  "--fast": "fast",
  "--public-release": "public-release",
} satisfies Record<string, VerificationMode>;

const defaultCommands: readonly VerificationCommand[] = [
  { args: ["format"], label: "format" },
  { args: ["lint"], label: "lint" },
  { args: ["typecheck"], label: "typecheck" },
  { args: ["test"], label: "test" },
  { args: ["--filter", "@starter/ui-mobile", "test"], label: "ui-mobile test" },
  { args: ["--filter", "@starter/mobile", "test"], label: "mobile test" },
  { args: ["--filter", "@starter/mobile", "prebuild:check"], label: "mobile prebuild" },
  { args: ["--filter", "@starter/web", "build"], label: "web build" },
  { args: ["--filter", "@starter/web", "e2e"], label: "web e2e" },
  { args: ["--filter", "@starter/web", "lighthouse"], label: "web lighthouse" },
] as const;

const changedCommands: readonly VerificationCommand[] = [
  { args: ["format"], label: "format" },
  { args: ["lint"], label: "lint" },
  { args: ["typecheck"], label: "typecheck" },
  { args: ["test"], label: "test" },
] as const;

export function parseVerificationMode(args: readonly string[]): ParsedVerificationMode {
  const selectedModes = args.filter((arg) => arg in modeFlags);

  if (selectedModes.length > 1) {
    throw new Error("Choose only one verification mode");
  }

  const selectedModeFlag = selectedModes[0];
  const mode =
    selectedModeFlag === undefined
      ? "default"
      : modeFlags[selectedModeFlag as keyof typeof modeFlags];

  return {
    mode,
    passthroughArgs: args.filter((arg) => !(arg in modeFlags)),
  };
}

export function commandsForMode(mode: VerificationMode): readonly VerificationCommand[] {
  if (mode === "fast") {
    return [];
  }

  if (mode === "changed") {
    return changedCommands;
  }

  return defaultCommands;
}

export function commandLabelsForMode(mode: VerificationMode): readonly string[] {
  return commandsForMode(mode).map((command) => command.label);
}

export function runVerificationCommands(mode: VerificationMode): readonly CheckResult[] {
  return commandsForMode(mode).map((command) => runPnpmCommand(command));
}

function runPnpmCommand(command: VerificationCommand): CheckResult {
  const result = spawnSync("pnpm", command.args, {
    encoding: "utf8",
    killSignal: "SIGKILL",
    stdio: "inherit",
    timeout: command.timeoutMs,
  });

  if (result.status === 0) {
    return passingCheck(`command:${command.label}`, `pnpm ${command.args.join(" ")} passed`);
  }

  const timeoutMessage =
    command.timeoutMs === undefined || result.signal !== "SIGKILL"
      ? ""
      : ` after ${String(command.timeoutMs)}ms timeout`;

  return failingCheck(
    `command:${command.label}`,
    `pnpm ${command.args.join(" ")} failed${timeoutMessage} with exit ${String(
      result.status ?? "unknown",
    )}`,
  );
}
