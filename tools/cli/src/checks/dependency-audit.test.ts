import { describe, expect, it } from "vitest";
import { buildNpmBulkAdvisoryRequest, parsePnpmPackageKey } from "./dependency-audit.js";

describe("dependency audit", () => {
  it("parses pnpm package keys with scoped names and peer suffixes", () => {
    expect(parsePnpmPackageKey("@scope/package@1.2.3(peer@4.5.6)")).toEqual({
      name: "@scope/package",
      version: "1.2.3",
    });
    expect(parsePnpmPackageKey("plain-package@2.0.0")).toEqual({
      name: "plain-package",
      version: "2.0.0",
    });
  });

  it("builds the npm bulk advisory request from transitive lockfile packages", () => {
    const request = buildNpmBulkAdvisoryRequest(`
lockfileVersion: "9.0"
packages:
  "@scope/package@1.2.3(peer@4.5.6)":
    resolution:
      integrity: sha512-example
  "plain-package@2.0.0":
    resolution:
      integrity: sha512-example
  "plain-package@2.1.0":
    resolution:
      integrity: sha512-example
`);

    expect(request).toEqual({
      "@scope/package": ["1.2.3"],
      "plain-package": ["2.0.0", "2.1.0"],
    });
  });
});
