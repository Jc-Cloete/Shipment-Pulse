import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkForbiddenDependencies } from "./forbidden-dependencies.js";

let root = "";

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "shipment-pulse-forbidden-deps-"));
});

afterEach(() => {
  rmSync(root, { force: true, recursive: true });
});

describe("forbidden dependency policy", () => {
  it("passes when package manifests avoid direct forbidden dependencies", () => {
    writePackageJson("package.json", {
      dependencies: { convex: "1.41.0" },
      devDependencies: { vitest: "4.1.8" },
      name: "root",
    });

    expect(checkForbiddenDependencies(root)).toEqual([
      expect.objectContaining({ name: "forbidden-dependencies", ok: true }),
    ]);
  });

  it("fails on direct forbidden server-state dependencies", () => {
    writePackageJson("apps/web/package.json", {
      dependencies: { swr: "2.3.4" },
      name: "@starter/web",
    });

    const [result] = checkForbiddenDependencies(root);

    expect(result?.ok).toBe(false);
    expect(result?.message).toContain("Use Convex live queries");
  });
});

function writePackageJson(
  path: string,
  value: {
    readonly dependencies?: Readonly<Record<string, string>>;
    readonly devDependencies?: Readonly<Record<string, string>>;
    readonly name: string;
  },
): void {
  mkdirSync(join(root, path, ".."), { recursive: true });
  writeFileSync(
    join(root, path),
    JSON.stringify({ private: true, version: "0.0.0", ...value }, null, 2),
    "utf8",
  );
}
