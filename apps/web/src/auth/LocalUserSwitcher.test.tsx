import { describe, expect, it } from "vitest";
import { shouldShowLocalUserSwitcher } from "./LocalUserSwitcher.js";

describe("shouldShowLocalUserSwitcher", () => {
  it("shows local users only in local and test environments", () => {
    expect(shouldShowLocalUserSwitcher("local")).toBe(true);
    expect(shouldShowLocalUserSwitcher("test")).toBe(true);
    expect(shouldShowLocalUserSwitcher("staging")).toBe(false);
    expect(shouldShowLocalUserSwitcher("production")).toBe(false);
  });
});
