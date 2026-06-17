import { describe, expect, it } from "vitest";
import { externalAuthProviders, normalizeOptionalProfileField } from "./users.js";

describe("user validators", () => {
  it("declares supported external auth providers", () => {
    expect(externalAuthProviders).toEqual(["clerk", "test"]);
  });

  it("normalizes blank optional profile fields", () => {
    expect(normalizeOptionalProfileField("  Test User  ")).toBe("Test User");
    expect(normalizeOptionalProfileField("   ")).toBeUndefined();
    expect(normalizeOptionalProfileField(undefined)).toBeUndefined();
  });
});
