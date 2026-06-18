import type { DemoRole } from "../../convex/api.js";

export type DemoOnboardingStatus = "grant" | "loading" | "ready";

export function demoOnboardingStatus({
  currentRoles,
  showDemoAccess,
  showLocalTools,
}: {
  readonly currentRoles: readonly DemoRole[] | undefined;
  readonly showDemoAccess: boolean;
  readonly showLocalTools: boolean;
}): DemoOnboardingStatus {
  if (!showDemoAccess || showLocalTools) {
    return "ready";
  }

  if (currentRoles === undefined) {
    return "loading";
  }

  return currentRoles.length === 0 ? "grant" : "ready";
}
