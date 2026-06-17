import type { AppEnv } from "@starter/env";

export const featureFlagKeys = ["componentGallery", "localTraceViewerLink"] as const;
export type FeatureFlagKey = (typeof featureFlagKeys)[number];

export type FeatureFlagSet = Record<FeatureFlagKey, boolean>;

export const defaultFeatureFlagsByEnv: Record<AppEnv, FeatureFlagSet> = {
  local: { componentGallery: true, localTraceViewerLink: true },
  test: { componentGallery: true, localTraceViewerLink: true },
  staging: { componentGallery: false, localTraceViewerLink: false },
  production: { componentGallery: false, localTraceViewerLink: false },
};
