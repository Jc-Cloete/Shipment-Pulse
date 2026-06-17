import type { AppEnv } from "@starter/env";

export const featureFlagKeys = ["componentGallery", "demoMode", "localTraceViewerLink"] as const;
export type FeatureFlagKey = (typeof featureFlagKeys)[number];

export type FeatureFlagSet = Record<FeatureFlagKey, boolean>;
export type FeatureFlagOverrides = Partial<Record<FeatureFlagKey, string | boolean | undefined>>;

export const defaultFeatureFlagsByEnv: Record<AppEnv, FeatureFlagSet> = {
  local: { componentGallery: true, demoMode: true, localTraceViewerLink: true },
  test: { componentGallery: true, demoMode: true, localTraceViewerLink: true },
  staging: { componentGallery: false, demoMode: true, localTraceViewerLink: false },
  production: { componentGallery: false, demoMode: false, localTraceViewerLink: false },
};

export function resolveFeatureFlags(
  appEnv: AppEnv,
  overrides: FeatureFlagOverrides = {},
): FeatureFlagSet {
  const defaults = defaultFeatureFlagsByEnv[appEnv];

  return {
    componentGallery: resolveFlagValue(overrides.componentGallery, defaults.componentGallery),
    demoMode: resolveFlagValue(overrides.demoMode, defaults.demoMode),
    localTraceViewerLink: resolveFlagValue(
      overrides.localTraceViewerLink,
      defaults.localTraceViewerLink,
    ),
  };
}

function resolveFlagValue(value: string | boolean | undefined, defaultValue: boolean): boolean {
  if (typeof value === "boolean") {
    return value;
  }

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return defaultValue;
}
