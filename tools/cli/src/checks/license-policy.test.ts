import { describe, expect, it } from "vitest";
import { evaluateLicenseExpression } from "./license-policy.js";

describe("license policy", () => {
  it("allows baseline permissive licenses", () => {
    expect(evaluateLicenseExpression("MIT")).toBe("allowed");
    expect(evaluateLicenseExpression("Apache-2.0")).toBe("allowed");
    expect(evaluateLicenseExpression("MIT AND Apache-2.0")).toBe("allowed");
  });

  it("allows expressions with an approved alternative", () => {
    expect(evaluateLicenseExpression("(BSD-3-Clause OR GPL-2.0)")).toBe("allowed");
  });

  it("requires documented review for non-baseline permissive licenses", () => {
    expect(evaluateLicenseExpression("MPL-2.0")).toBe("review-required");
    expect(evaluateLicenseExpression("CC-BY-4.0")).toBe("review-required");
  });

  it("blocks unknown and copyleft-only licenses by default", () => {
    expect(evaluateLicenseExpression("unknown")).toBe("blocked");
    expect(evaluateLicenseExpression("AGPL-3.0")).toBe("blocked");
  });
});
