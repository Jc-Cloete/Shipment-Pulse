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

  organizations: defineTable({
    displayName: v.string(),
    organizationType: v.union(v.literal("customer"), v.literal("internal")),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_type", ["organizationType"]),

  memberships: defineTable({
    organizationId: v.id("organizations"),
    role: v.union(v.literal("customer"), v.literal("admin"), v.literal("driver")),
    userId: v.id("users"),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_organization_role", ["organizationId", "role"]),

  shipments: defineTable({
    archived: v.boolean(),
    assignedDriverUserId: v.optional(v.id("users")),
    contactReference: v.optional(v.string()),
    currentEta: v.number(),
    deliveryWindowEnd: v.number(),
    deliveryWindowStart: v.number(),
    destinationName: v.string(),
    laneLabel: v.string(),
    latestEventAt: v.optional(v.number()),
    originName: v.string(),
    ownerOrganizationId: v.id("organizations"),
    plannedPickupWindowEnd: v.number(),
    plannedPickupWindowStart: v.number(),
    priority: v.union(v.literal("standard"), v.literal("expedited"), v.literal("critical")),
    referenceCode: v.string(),
    riskLevel: v.union(v.literal("none"), v.literal("low"), v.literal("medium"), v.literal("high")),
    riskReason: v.string(),
    status: v.union(
      v.literal("draft"),
      v.literal("booked"),
      v.literal("assigned"),
      v.literal("in_transit"),
      v.literal("delayed"),
      v.literal("exception"),
      v.literal("delivered"),
      v.literal("archived"),
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_owner_status_updatedAt", ["ownerOrganizationId", "status", "updatedAt"])
    .index("by_assignedDriver_status_eta", ["assignedDriverUserId", "status", "currentEta"])
    .index("by_status_risk_updatedAt", ["status", "riskLevel", "updatedAt"]),

  shipmentCheckpoints: defineTable({
    completedAt: v.optional(v.number()),
    coordinates: v.object({
      latitude: v.number(),
      longitude: v.number(),
    }),
    label: v.string(),
    plannedTime: v.number(),
    sequence: v.number(),
    shipmentId: v.id("shipments"),
    status: v.union(
      v.literal("pending"),
      v.literal("arrived"),
      v.literal("completed"),
      v.literal("missed"),
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_shipment_sequence", ["shipmentId", "sequence"]),

  shipmentEvents: defineTable({
    actorUserId: v.optional(v.id("users")),
    customerVisibleMessage: v.optional(v.string()),
    eventKind: v.union(
      v.literal("shipment_created"),
      v.literal("shipment_assigned"),
      v.literal("checkpoint_completed"),
      v.literal("exception_reported"),
      v.literal("exception_acknowledged"),
      v.literal("exception_resolved"),
      v.literal("eta_adjusted"),
      v.literal("status_updated"),
      v.literal("internal_note_added"),
      v.literal("proof_of_delivery_submitted"),
    ),
    internalMessage: v.optional(v.string()),
    shipmentId: v.id("shipments"),
    createdAt: v.number(),
  }).index("by_shipment_createdAt", ["shipmentId", "createdAt"]),

  shipmentExceptions: defineTable({
    assignedAdminUserId: v.optional(v.id("users")),
    description: v.string(),
    kind: v.union(
      v.literal("traffic_delay"),
      v.literal("address_issue"),
      v.literal("customer_unavailable"),
      v.literal("customs_hold"),
      v.literal("temperature_alert"),
      v.literal("vehicle_issue"),
      v.literal("proof_of_delivery_issue"),
    ),
    reportedByUserId: v.optional(v.id("users")),
    resolvedAt: v.optional(v.number()),
    resolutionNote: v.optional(v.string()),
    severity: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    shipmentId: v.id("shipments"),
    status: v.union(v.literal("open"), v.literal("acknowledged"), v.literal("resolved")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_status_severity_createdAt", ["status", "severity", "createdAt"])
    .index("by_shipment_status", ["shipmentId", "status"]),

  proofsOfDelivery: defineTable({
    confirmationType: v.union(v.literal("signature_on_file"), v.literal("photo_confirmed")),
    driverUserId: v.id("users"),
    receivedAt: v.number(),
    recipientName: v.string(),
    shipmentId: v.id("shipments"),
    createdAt: v.number(),
  }).index("by_shipment", ["shipmentId"]),
});
