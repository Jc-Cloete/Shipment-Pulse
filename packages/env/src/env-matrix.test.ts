import { describe, expect, it } from "vitest";
import { envEntriesForSurface, envMatrix } from "./env-matrix.js";

describe("env matrix", () => {
  it("keeps required production secrets out of public app surfaces", () => {
    const clerkSecret = envMatrix.find((entry) => entry.name === "CLERK_SECRET_KEY");

    expect(clerkSecret).toEqual(
      expect.objectContaining({
        surfaces: ["ci", "vercel"],
        visibility: "secret",
      }),
    );
  });

  it("maps web and mobile examples from the same canonical matrix", () => {
    expect(envEntriesForSurface("web").map((entry) => entry.name)).toContain("PUBLIC_CONVEX_URL");
    expect(envEntriesForSurface("mobile").map((entry) => entry.name)).toContain(
      "MOBILE_ANDROID_PACKAGE",
    );
  });

  it("records provider destinations and validation rules for every variable", () => {
    expect(envMatrix.every((entry) => entry.providerDestination.length > 0)).toBe(true);
    expect(envMatrix.every((entry) => entry.validationRule.length > 0)).toBe(true);
  });
});
