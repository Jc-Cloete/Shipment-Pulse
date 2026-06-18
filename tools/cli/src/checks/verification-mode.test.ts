import { describe, expect, it } from "vitest";
import {
  commandLabelsForMode,
  parseVerificationMode,
  verificationModes,
} from "./verification-mode.js";

describe("verification mode", () => {
  it("parses the supported verification flags", () => {
    expect(verificationModes).toEqual([
      "default",
      "fast",
      "changed",
      "full",
      "ci",
      "public-release",
    ]);
    expect(parseVerificationMode([])).toEqual({ mode: "default", passthroughArgs: [] });
    expect(parseVerificationMode(["--fast"])).toEqual({ mode: "fast", passthroughArgs: [] });
    expect(parseVerificationMode(["--changed"])).toEqual({ mode: "changed", passthroughArgs: [] });
    expect(parseVerificationMode(["--full"])).toEqual({ mode: "full", passthroughArgs: [] });
    expect(parseVerificationMode(["--ci"])).toEqual({ mode: "ci", passthroughArgs: [] });
    expect(parseVerificationMode(["--public-release"])).toEqual({
      mode: "public-release",
      passthroughArgs: [],
    });
  });

  it("rejects multiple verification modes", () => {
    expect(() => parseVerificationMode(["--fast", "--ci"])).toThrow(
      "Choose only one verification mode",
    );
  });

  it("keeps json and runner flags out of mode parsing", () => {
    expect(parseVerificationMode(["--json", "--run"])).toEqual({
      mode: "default",
      passthroughArgs: ["--json", "--run"],
    });
  });

  it("defines increasingly broad command plans", () => {
    expect(commandLabelsForMode("fast")).toEqual([]);
    expect(commandLabelsForMode("default")).toEqual(["format", "lint", "typecheck", "test"]);
    expect(commandLabelsForMode("changed")).toEqual(["format", "lint", "typecheck", "test"]);
    expect(commandLabelsForMode("full")).toContain("web lighthouse");
    expect(commandLabelsForMode("ci")).toEqual(commandLabelsForMode("full"));
    expect(commandLabelsForMode("public-release")).toEqual(commandLabelsForMode("full"));
  });
});
