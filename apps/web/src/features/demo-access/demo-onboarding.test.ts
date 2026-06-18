import { describe, expect, it } from "vitest";
import { demoOnboardingStatus } from "./demo-onboarding.js";

describe("demoOnboardingStatus", () => {
  it("skips local tools and non-demo environments", () => {
    expect(
      demoOnboardingStatus({
        currentRoles: [],
        showDemoAccess: false,
        showLocalTools: false,
      }),
    ).toBe("ready");
    expect(
      demoOnboardingStatus({
        currentRoles: [],
        showDemoAccess: true,
        showLocalTools: true,
      }),
    ).toBe("ready");
  });

  it("loads while demo access is unknown", () => {
    expect(
      demoOnboardingStatus({
        currentRoles: undefined,
        showDemoAccess: true,
        showLocalTools: false,
      }),
    ).toBe("loading");
  });

  it("auto-grants all roles for real signed-in demo users without roles", () => {
    expect(
      demoOnboardingStatus({
        currentRoles: [],
        showDemoAccess: true,
        showLocalTools: false,
      }),
    ).toBe("grant");
  });

  it("renders the app once any demo roles exist", () => {
    expect(
      demoOnboardingStatus({
        currentRoles: ["admin"],
        showDemoAccess: true,
        showLocalTools: false,
      }),
    ).toBe("ready");
  });
});
