import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel.js";
import { mutation, query } from "./_generated/server.js";
import type { MutationCtx } from "./_generated/server.js";
import { readDemoModeFromProcess } from "./env.js";
import {
  ensureUserForIdentity,
  getCurrentUser,
  getDemoAccessForUser,
  grantDemoMembershipRoles,
  identityToSafeProfile,
} from "./model/users.js";
import { demoMembershipRoleValidator, type DemoMembershipRole } from "./validators/users.js";

export const current = query({
  args: {},
  handler: async (ctx) => {
    return await getCurrentUser(ctx);
  },
});

export const currentDemoAccess = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);

    return user === null ? null : await getDemoAccessForUser(ctx, user._id);
  },
});

export const ensureCurrentUser = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();

    if (identity === null) {
      throw new Error("Auth required");
    }

    return await ensureUserForIdentity(ctx, identityToSafeProfile(identity));
  },
});

export const assignDemoRoles = mutation({
  args: {
    roles: v.array(demoMembershipRoleValidator),
  },
  handler: async (ctx, args) => {
    assertDemoModeEnabled();
    const identity = await ctx.auth.getUserIdentity();

    if (identity === null) {
      throw new Error("Auth required");
    }

    const userId = await ensureUserForIdentity(ctx, identityToSafeProfile(identity));
    return await grantDemoMembershipRoles(ctx, userId, args.roles);
  },
});

export const prepareMobileDriverDemo = mutation({
  args: {},
  handler: async (ctx) => {
    assertDemoModeEnabled();
    const identity = await ctx.auth.getUserIdentity();

    if (identity === null) {
      throw new Error("Auth required");
    }

    const userId = await ensureUserForIdentity(ctx, identityToSafeProfile(identity));
    const currentAccess = await getDemoAccessForUser(ctx, userId);
    const roles: readonly DemoMembershipRole[] = currentAccess.roles.includes("driver")
      ? currentAccess.roles
      : [...currentAccess.roles, "driver"];
    const nextAccess = await grantDemoMembershipRoles(ctx, userId, roles);

    await ensureMobileDriverDemoShipments(ctx, userId);

    return nextAccess;
  },
});

function assertDemoModeEnabled(): void {
  if (!readDemoModeFromProcess()) {
    throw new Error("Demo mode is disabled");
  }
}

const activeDriverShipmentStatuses: ReadonlySet<Doc<"shipments">["status"]> = new Set([
  "assigned",
  "booked",
  "delayed",
  "draft",
  "exception",
  "in_transit",
] as const);

async function ensureMobileDriverDemoShipments(
  ctx: MutationCtx,
  driverUserId: Id<"users">,
): Promise<void> {
  const existingDriverShipments = await ctx.db
    .query("shipments")
    .withIndex("by_assignedDriver_status_eta", (query) =>
      query.eq("assignedDriverUserId", driverUserId),
    )
    .collect();

  if (
    existingDriverShipments.some(
      (shipment) => !shipment.archived && activeDriverShipmentStatuses.has(shipment.status),
    )
  ) {
    return;
  }

  const now = Date.now();
  const userSuffix = String(driverUserId).slice(-6).toUpperCase();
  const seedDriver = await ctx.db
    .query("users")
    .withIndex("by_external_auth", (query) =>
      query.eq("externalAuthProvider", "test").eq("externalAuthId", "test-driver"),
    )
    .unique();

  if (seedDriver === null) {
    await createFallbackMobileDriverDemoShipment(ctx, driverUserId, userSuffix, now);
    return;
  }

  const templateShipments = await ctx.db
    .query("shipments")
    .withIndex("by_assignedDriver_status_eta", (query) =>
      query.eq("assignedDriverUserId", seedDriver._id),
    )
    .collect();
  const activeTemplates = templateShipments
    .filter((shipment) => !shipment.archived && activeDriverShipmentStatuses.has(shipment.status))
    .sort((left, right) => left.currentEta - right.currentEta)
    .slice(0, 4);

  if (activeTemplates.length === 0) {
    await createFallbackMobileDriverDemoShipment(ctx, driverUserId, userSuffix, now);
    return;
  }

  for (const template of activeTemplates) {
    const shipmentId = await ctx.db.insert("shipments", {
      archived: false,
      assignedDriverUserId: driverUserId,
      ...(template.contactReference === undefined
        ? {}
        : { contactReference: template.contactReference }),
      currentEta: template.currentEta,
      deliveryWindowEnd: template.deliveryWindowEnd,
      deliveryWindowStart: template.deliveryWindowStart,
      ...(template.destinationPlace === undefined
        ? {}
        : { destinationPlace: template.destinationPlace }),
      destinationName: template.destinationName,
      laneLabel: template.laneLabel,
      latestEventAt: now,
      ...(template.originPlace === undefined ? {} : { originPlace: template.originPlace }),
      originName: template.originName,
      ownerOrganizationId: template.ownerOrganizationId,
      plannedPickupWindowEnd: template.plannedPickupWindowEnd,
      plannedPickupWindowStart: template.plannedPickupWindowStart,
      priority: template.priority,
      referenceCode: `${template.referenceCode}-${userSuffix}`,
      riskLevel: template.riskLevel,
      riskReason: template.riskReason,
      ...(template.routeDistanceMeters === undefined
        ? {}
        : { routeDistanceMeters: template.routeDistanceMeters }),
      ...(template.routeDurationSeconds === undefined
        ? {}
        : { routeDurationSeconds: template.routeDurationSeconds }),
      ...(template.routeFailureReason === undefined
        ? {}
        : { routeFailureReason: template.routeFailureReason }),
      ...(template.routeProvider === undefined ? {} : { routeProvider: template.routeProvider }),
      ...(template.routeStatus === undefined ? {} : { routeStatus: template.routeStatus }),
      status: template.status,
      createdAt: now,
      updatedAt: now,
    });

    await cloneShipmentCheckpoints(ctx, template._id, shipmentId, now);
    await cloneShipmentRouteGeometry(ctx, template._id, shipmentId, now);
    await ctx.db.insert("shipmentEvents", {
      actorUserId: driverUserId,
      customerVisibleMessage: "Driver has accepted the demo shipment.",
      eventKind: "shipment_assigned",
      internalMessage: "Mobile demo shipment prepared for the signed-in driver.",
      shipmentId,
      createdAt: now,
    });
  }
}

async function createFallbackMobileDriverDemoShipment(
  ctx: MutationCtx,
  driverUserId: Id<"users">,
  userSuffix: string,
  timestampMs: number,
): Promise<void> {
  const memberships = await ctx.db
    .query("memberships")
    .withIndex("by_user", (query) => query.eq("userId", driverUserId))
    .collect();
  const driverMembership = memberships.find((membership) => membership.role === "driver");

  if (driverMembership === undefined) {
    return;
  }

  const origin = {
    coordinates: { latitude: -33.9189, longitude: 18.4233 },
    label: "Cape Town Depot",
    provider: "mobile-demo",
    providerPlaceId: "mobile-demo-origin",
  };
  const waypoints = [
    {
      coordinates: { latitude: -33.9004, longitude: 18.6408 },
      label: "Bellville Crossdock",
    },
    {
      coordinates: { latitude: -33.7342, longitude: 18.9621 },
      label: "Paarl Route Check",
    },
  ] as const;
  const destination = {
    coordinates: { latitude: -33.9321, longitude: 18.8602 },
    label: "Stellenbosch Store",
    provider: "mobile-demo",
    providerPlaceId: "mobile-demo-destination",
  };
  const coordinates = [
    origin.coordinates,
    ...waypoints.map((waypoint) => waypoint.coordinates),
    destination.coordinates,
  ];
  const shipmentId = await ctx.db.insert("shipments", {
    archived: false,
    assignedDriverUserId: driverUserId,
    contactReference: "Mobile demo route",
    currentEta: timestampMs + 2 * 60 * 60 * 1000,
    deliveryWindowEnd: timestampMs + 3 * 60 * 60 * 1000,
    deliveryWindowStart: timestampMs + 90 * 60 * 1000,
    destinationPlace: destination,
    destinationName: destination.label,
    laneLabel: `${origin.label} to ${destination.label}`,
    latestEventAt: timestampMs,
    originPlace: origin,
    originName: origin.label,
    ownerOrganizationId: driverMembership.organizationId,
    plannedPickupWindowEnd: timestampMs + 45 * 60 * 1000,
    plannedPickupWindowStart: timestampMs + 15 * 60 * 1000,
    priority: "critical",
    referenceCode: `SP-MOBILE-${userSuffix}`,
    riskLevel: "low",
    riskReason: "Ready for driver dispatch",
    routeDistanceMeters: 54_183,
    routeDurationSeconds: 2_508,
    routeProvider: "mobile-demo",
    routeStatus: "established",
    status: "assigned",
    createdAt: timestampMs,
    updatedAt: timestampMs,
  });
  const checkpointInputs = [
    { coordinates: origin.coordinates, label: origin.label },
    ...waypoints,
    { coordinates: destination.coordinates, label: destination.label },
  ];

  for (const [index, checkpoint] of checkpointInputs.entries()) {
    await ctx.db.insert("shipmentCheckpoints", {
      coordinates: checkpoint.coordinates,
      label: checkpoint.label,
      plannedTime: timestampMs + (index + 1) * 30 * 60 * 1000,
      sequence: index + 1,
      shipmentId,
      status: "pending",
      createdAt: timestampMs,
      updatedAt: timestampMs,
    });
  }

  await ctx.db.insert("shipmentRouteGeometries", {
    coordinates,
    distanceMeters: 54_183,
    durationSeconds: 2_508,
    provider: "mobile-demo",
    shipmentId,
    createdAt: timestampMs,
    updatedAt: timestampMs,
  });
  await ctx.db.insert("shipmentEvents", {
    actorUserId: driverUserId,
    customerVisibleMessage: "Driver has accepted the demo shipment.",
    eventKind: "shipment_assigned",
    internalMessage: "Fallback mobile demo shipment prepared for the signed-in driver.",
    shipmentId,
    createdAt: timestampMs,
  });
}

async function cloneShipmentCheckpoints(
  ctx: MutationCtx,
  templateShipmentId: Id<"shipments">,
  shipmentId: Id<"shipments">,
  timestampMs: number,
): Promise<void> {
  const checkpoints = await ctx.db
    .query("shipmentCheckpoints")
    .withIndex("by_shipment_sequence", (query) => query.eq("shipmentId", templateShipmentId))
    .collect();

  for (const checkpoint of checkpoints) {
    await ctx.db.insert("shipmentCheckpoints", {
      ...(checkpoint.completedAt === undefined ? {} : { completedAt: checkpoint.completedAt }),
      coordinates: checkpoint.coordinates,
      label: checkpoint.label,
      plannedTime: checkpoint.plannedTime,
      sequence: checkpoint.sequence,
      shipmentId,
      status: checkpoint.status,
      createdAt: timestampMs,
      updatedAt: timestampMs,
    });
  }
}

async function cloneShipmentRouteGeometry(
  ctx: MutationCtx,
  templateShipmentId: Id<"shipments">,
  shipmentId: Id<"shipments">,
  timestampMs: number,
): Promise<void> {
  const routeGeometry = await ctx.db
    .query("shipmentRouteGeometries")
    .withIndex("by_shipment", (query) => query.eq("shipmentId", templateShipmentId))
    .unique();

  if (routeGeometry === null) {
    return;
  }

  await ctx.db.insert("shipmentRouteGeometries", {
    coordinates: routeGeometry.coordinates,
    distanceMeters: routeGeometry.distanceMeters,
    durationSeconds: routeGeometry.durationSeconds,
    provider: routeGeometry.provider,
    shipmentId,
    createdAt: timestampMs,
    updatedAt: timestampMs,
  });
}
