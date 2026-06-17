import { describe, expect, it } from "vitest";
import { defaultTemplateIdentity, parseTemplateIdentity } from "./identity.js";
import { buildReplacementPlan } from "./replacements.js";

describe("template customization identity", () => {
  it("validates package scope and native identifiers", () => {
    expect(parseTemplateIdentity(defaultTemplateIdentity)).toEqual(defaultTemplateIdentity);
    expect(() =>
      parseTemplateIdentity({ ...defaultTemplateIdentity, packageScope: "starter" }),
    ).toThrow("package scope");
    expect(() =>
      parseTemplateIdentity({ ...defaultTemplateIdentity, mobileScheme: "Agent Starter" }),
    ).toThrow("mobile scheme");
    expect(() =>
      parseTemplateIdentity({
        ...defaultTemplateIdentity,
        mobileAndroidPackage: "Com.Example.App",
      }),
    ).toThrow("Android package");
  });

  it("builds a replacement plan that keeps secrets out of customization", () => {
    const identity = parseTemplateIdentity({
      ...defaultTemplateIdentity,
      projectDisplayName: "Acme Field Ops",
      readmeTitle: "Acme Field Ops Starter",
    });
    const plan = buildReplacementPlan(identity);

    expect(plan.replacements.length).toBeGreaterThan(0);
    expect(
      plan.replacements.every((replacement) => !replacement.replacement.includes("SECRET")),
    ).toBe(true);
    expect(plan.summary).toContain("Acme Field Ops");
  });
});
