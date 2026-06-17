export type CheckSeverity = "info" | "warning" | "error";

export type CheckResult = {
  readonly name: string;
  readonly severity: CheckSeverity;
  readonly ok: boolean;
  readonly message: string;
};

export type CommandResult = {
  readonly ok: boolean;
  readonly title: string;
  readonly checks: readonly CheckResult[];
};

export function passingCheck(name: string, message: string): CheckResult {
  return { name, severity: "info", ok: true, message };
}

export function failingCheck(name: string, message: string): CheckResult {
  return { name, severity: "error", ok: false, message };
}
