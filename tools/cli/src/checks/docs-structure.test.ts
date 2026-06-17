import { mkdirSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkDocsStructure } from "./docs-structure.js";

describe("checkDocsStructure", () => {
  it("reports missing docs in an empty repo", () => {
    const root = join(tmpdir(), `shipment-pulse-docs-empty-${randomUUID()}`);
    mkdirSync(root, { recursive: true });

    const results = checkDocsStructure(root);

    expect(results.some((result) => !result.ok)).toBe(true);
  });

  it("passes when all required docs exist", () => {
    const root = join(tmpdir(), `shipment-pulse-docs-present-${randomUUID()}`);
    const requiredFiles = [
      "README.md",
      "AGENTS.md",
      "ARCHITECTURE.md",
      "docs/CONFIGURATION.md",
      "docs/DEPENDENCIES.md",
      "docs/DEPLOYMENT.md",
      "docs/FRONTEND.md",
      "docs/MOBILE.md",
      "docs/BACKEND.md",
      "docs/PRIVACY.md",
      "docs/QUALITY.md",
      "docs/RELEASES.md",
      "docs/RELIABILITY.md",
      "docs/SECURITY.md",
      "docs/TESTING.md",
      "docs/design-docs/index.md",
      "docs/exec-plans/active/README.md",
      "docs/exec-plans/completed/README.md",
      "docs/exec-plans/tech-debt-tracker.md",
      "docs/generated/env-contract.md",
      "docs/product-specs/index.md",
      "docs/references/README.md",
    ];

    for (const file of requiredFiles) {
      const absolutePath = join(root, file);
      mkdirSync(dirname(absolutePath), { recursive: true });
      writeFileSync(absolutePath, "# Test\n", "utf8");
    }

    const results = checkDocsStructure(root);

    expect(results.every((result) => result.ok)).toBe(true);
  });
});
