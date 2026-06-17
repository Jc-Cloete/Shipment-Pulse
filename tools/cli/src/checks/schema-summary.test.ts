import { describe, expect, it } from "vitest";
import { generateSchemaSummaryFromSource } from "./schema-summary.js";

describe("schema summary", () => {
  it("extracts tables, fields, indexes, auth model, and seed functions", () => {
    const source = `
      import { defineSchema, defineTable } from "convex/server";
      import { v } from "convex/values";

      export default defineSchema({
        users: defineTable({
          externalAuthProvider: v.union(v.literal("clerk"), v.literal("test")),
          externalAuthId: v.string(),
          createdAt: v.number(),
        }).index("by_external_auth", ["externalAuthProvider", "externalAuthId"]),

        projects: defineTable({
          ownerUserId: v.id("users"),
          status: v.union(v.literal("active"), v.literal("archived")),
        })
          .index("by_owner_status_updatedAt", ["ownerUserId", "status", "updatedAt"])
          .index("by_owner_createdAt", ["ownerUserId", "createdAt"]),
      });
    `;

    expect(generateSchemaSummaryFromSource(source, { hasSeedFunction: true }))
      .toBe(`# Schema Summary

Generated: 2026-06-12
Source command: \`./scripts/verify\`
Edit policy: Do not edit manually after generators are implemented.

## Tables

### users

| Field                  | Validator                                        |
| ---------------------- | ------------------------------------------------ |
| \`externalAuthProvider\` | \`v.union(v.literal("clerk"), v.literal("test"))\` |
| \`externalAuthId\`       | \`v.string()\`                                     |
| \`createdAt\`            | \`v.number()\`                                     |

Indexes:

- \`by_external_auth\`: externalAuthProvider, externalAuthId

### projects

| Field         | Validator                                             |
| ------------- | ----------------------------------------------------- |
| \`ownerUserId\` | \`v.id("users")\`                                       |
| \`status\`      | \`v.union(v.literal("active"), v.literal("archived"))\` |

Indexes:

- \`by_owner_status_updatedAt\`: ownerUserId, status, updatedAt
- \`by_owner_createdAt\`: ownerUserId, createdAt

## Auth Model

- Clerk and deterministic local/test JWT identities map into the internal \`users\` table.
- Domain rows reference internal Convex user IDs, not provider IDs.
- Local/test auth is contained to \`APP_ENV=local\` and \`APP_ENV=test\`.

## Internal Functions

- \`internal/seed:seedLocalData\`: idempotent local/test seed for deterministic logistics users, organizations, shipments, checkpoints, exceptions, and proof of delivery.
`);
  });
});
