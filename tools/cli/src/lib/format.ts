import type { CheckResult, CommandResult } from "./check-result.js";

export type OutputMode = "human" | "json";

export function parseOutputMode(args: readonly string[]): OutputMode {
  return args.includes("--json") ? "json" : "human";
}

export function printCommandResult(result: CommandResult, outputMode: OutputMode): void {
  if (outputMode === "json") {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  console.log(`\n${result.title}`);
  console.log("=".repeat(result.title.length));

  for (const check of result.checks) {
    console.log(`${formatIcon(check)} ${check.name}: ${check.message}`);
  }

  console.log("");
  console.log(result.ok ? "Result: pass" : "Result: fail");
}

function formatIcon(check: CheckResult): string {
  if (check.ok) {
    return "PASS";
  }

  if (check.severity === "warning") {
    return "WARN";
  }

  return "FAIL";
}
