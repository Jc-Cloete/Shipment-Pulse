import { describe, expect, it } from "vitest";
import { buildResetLocalPlan, parseLifecycleTarget } from "./reset-local.js";
import { buildStopPlan } from "./stop.js";

describe("local lifecycle command planning", () => {
  it("refuses non-local lifecycle targets", () => {
    expect(parseLifecycleTarget("local")).toBe("local");
    expect(parseLifecycleTarget("test")).toBe("test");
    expect(() => parseLifecycleTarget("staging")).toThrow("local/test");
  });

  it("prints deletion targets before reset", () => {
    const plan = buildResetLocalPlan({ seed: true, target: "local", yes: false });

    expect(plan.requiresConfirmation).toBe(true);
    expect(plan.paths).toContain(".convex");
    expect(plan.afterActions).toContain("seed");
  });

  it("only stops repo-managed services", () => {
    const plan = buildStopPlan();

    expect(plan.services).toEqual(["local-auth", "telemetry-collector", "convex", "web", "mobile"]);
    expect(plan.description).toContain(".local");
  });
});
