import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    externalAuthProvider: v.union(v.literal("clerk"), v.literal("test")),
    externalAuthId: v.string(),
    email: v.optional(v.string()),
    displayName: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    lastSeenAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_external_auth", ["externalAuthProvider", "externalAuthId"]),

  projects: defineTable({
    ownerUserId: v.id("users"),
    name: v.string(),
    description: v.optional(v.string()),
    status: v.union(v.literal("active"), v.literal("archived")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_owner_status_updatedAt", ["ownerUserId", "status", "updatedAt"])
    .index("by_owner_createdAt", ["ownerUserId", "createdAt"]),
});
