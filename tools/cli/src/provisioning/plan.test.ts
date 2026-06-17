import { describe, expect, it } from "vitest";
import { buildProvisioningPlan } from "./plan.js";

describe("provisioning plan", () => {
  it("defaults to cloud-dev and keeps provider actions dry-run safe", () => {
    const plan = buildProvisioningPlan({ dryRun: true, target: undefined, yes: false });

    expect(plan.target).toBe("cloud-dev");
    expect(plan.steps.map((step) => step.provider)).toContain("clerk");
    expect(plan.steps.map((step) => step.provider)).toContain("convex");
    expect(plan.steps.every((step) => step.secretValue === undefined)).toBe(true);
    expect(plan.summary).toContain("dry-run");
  });

  it("expands all target into every supported provisioning target", () => {
    const plan = buildProvisioningPlan({ dryRun: true, target: "all", yes: false });

    expect(plan.expandedTargets).toEqual(["local", "cloud-dev", "staging", "production"]);
  });

  it("rejects unsupported targets", () => {
    expect(() => buildProvisioningPlan({ dryRun: true, target: "qa", yes: false })).toThrow(
      "Unsupported provision target",
    );
  });
});
