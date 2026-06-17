import { describe, expect, it } from "vitest";
import { defaultFeatureFlagsByEnv, resolveFeatureFlags } from "./flags.js";

describe("feature flags", () => {
  it("enables dev tools locally", () => {
    expect(defaultFeatureFlagsByEnv.local.componentGallery).toBe(true);
  });

  it("disables dev tools in production", () => {
    expect(defaultFeatureFlagsByEnv.production.componentGallery).toBe(false);
    expect(defaultFeatureFlagsByEnv.production.localTraceViewerLink).toBe(false);
  });

  it("enables demo mode outside production by default", () => {
    expect(defaultFeatureFlagsByEnv.local.demoMode).toBe(true);
    expect(defaultFeatureFlagsByEnv.test.demoMode).toBe(true);
    expect(defaultFeatureFlagsByEnv.staging.demoMode).toBe(true);
    expect(defaultFeatureFlagsByEnv.production.demoMode).toBe(false);
  });

  it("allows public env overrides for demo mode", () => {
    expect(resolveFeatureFlags("production", { demoMode: "true" }).demoMode).toBe(true);
    expect(resolveFeatureFlags("staging", { demoMode: "false" }).demoMode).toBe(false);
  });
});
