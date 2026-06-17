import { describe, expect, it } from "vitest";
import { defaultFeatureFlagsByEnv } from "./flags.js";

describe("feature flags", () => {
  it("enables dev tools locally", () => {
    expect(defaultFeatureFlagsByEnv.local.componentGallery).toBe(true);
  });

  it("disables dev tools in production", () => {
    expect(defaultFeatureFlagsByEnv.production.componentGallery).toBe(false);
    expect(defaultFeatureFlagsByEnv.production.localTraceViewerLink).toBe(false);
  });
});
