import { mkdirSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkForbiddenFiles } from "./forbidden-files.js";

describe("checkForbiddenFiles", () => {
  it("fails real production env files", () => {
    const root = join(tmpdir(), `shipment-pulse-forbidden-env-${randomUUID()}`);
    mkdirSync(root, { recursive: true });
    writeFileSync(join(root, ".env.production"), "SECRET=value\n", "utf8");

    const results = checkForbiddenFiles(root);

    expect(results.some((result) => !result.ok)).toBe(true);
  });

  it("fails committed real provisioning state", () => {
    const root = join(tmpdir(), `shipment-pulse-forbidden-generated-${randomUUID()}`);
    mkdirSync(join(root, "docs/generated"), { recursive: true });
    writeFileSync(join(root, "docs/generated/provisioning-state.md"), "# Real state\n", "utf8");

    const results = checkForbiddenFiles(root);

    expect(results.some((result) => !result.ok)).toBe(true);
  });

  it("allows Convex generated JavaScript only under convex/_generated", () => {
    const root = join(tmpdir(), `shipment-pulse-convex-generated-js-${randomUUID()}`);
    mkdirSync(join(root, "convex/_generated"), { recursive: true });
    writeFileSync(join(root, "convex/_generated/server.js"), "export {};\n", "utf8");

    const results = checkForbiddenFiles(root);

    expect(results.every((result) => result.ok)).toBe(true);
  });

  it("fails non-generated Convex JavaScript", () => {
    const root = join(tmpdir(), `shipment-pulse-convex-source-js-${randomUUID()}`);
    mkdirSync(join(root, "convex"), { recursive: true });
    writeFileSync(join(root, "convex/users.js"), "export {};\n", "utf8");

    const results = checkForbiddenFiles(root);

    expect(results.some((result) => !result.ok)).toBe(true);
  });
});
