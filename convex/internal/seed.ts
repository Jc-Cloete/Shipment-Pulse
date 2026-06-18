import { internalMutation } from "../_generated/server.js";
import { canSeedDataFromProcess } from "../env.js";
import { ensureUserForIdentity } from "../model/users.js";
import type { Doc, Id } from "../_generated/dataModel.js";
import type { MutationCtx } from "../_generated/server.js";

const seedTimestampMs = Date.UTC(2026, 0, 15, 8, 0, 0);

const deterministicUsers = {
  admin: {
    externalAuthProvider: "test",
    externalAuthId: "test-admin",
    email: "dispatcher@example.test",
    displayName: "Avery Dispatcher",
  },
  customer: {
    externalAuthProvider: "test",
    externalAuthId: "test-customer",
    email: "customer@example.test",
    displayName: "Riley Customer",
  },
  driver: {
    externalAuthProvider: "test",
    externalAuthId: "test-driver",
    email: "driver@example.test",
    displayName: "Maya Driver",
  },
} as const;

const organizations = {
  customer: {
    displayName: "Northstar Retail Demo",
    organizationType: "customer",
  },
  internal: {
    displayName: "Shipment Pulse Dispatch",
    organizationType: "internal",
  },
} as const;

type SeedCheckpoint = {
  readonly completedAt?: number;
  readonly coordinates: {
    readonly latitude: number;
    readonly longitude: number;
  };
  readonly label: string;
  readonly plannedTime: number;
  readonly sequence: number;
  readonly status: Doc<"shipmentCheckpoints">["status"];
};

type SeedException = {
  readonly description: string;
  readonly kind: Doc<"shipmentExceptions">["kind"];
  readonly severity: Doc<"shipmentExceptions">["severity"];
  readonly status: Doc<"shipmentExceptions">["status"];
};

type SeedProofOfDelivery = {
  readonly confirmationType: Doc<"proofsOfDelivery">["confirmationType"];
  readonly receivedAt: number;
  readonly recipientName: string;
};

type SeedShipment = {
  readonly checkpoints: readonly SeedCheckpoint[];
  readonly contactReference: string;
  readonly currentEta: number;
  readonly deliveryWindowEnd: number;
  readonly deliveryWindowStart: number;
  readonly destinationName: string;
  readonly eventMessage: string;
  readonly exception?: SeedException;
  readonly laneLabel: string;
  readonly originName: string;
  readonly plannedPickupWindowEnd: number;
  readonly plannedPickupWindowStart: number;
  readonly priority: Doc<"shipments">["priority"];
  readonly proofOfDelivery?: SeedProofOfDelivery;
  readonly referenceCode: string;
  readonly riskLevel: Doc<"shipments">["riskLevel"];
  readonly riskReason: string;
  readonly status: Doc<"shipments">["status"];
};

type SeedPlace = NonNullable<Doc<"shipments">["originPlace"]>;

const seedShipments: readonly SeedShipment[] = [
  {
    checkpoints: [
      {
        completedAt: seedTimestampMs + 15 * 60 * 1000,
        coordinates: { latitude: -33.9189, longitude: 18.4233 },
        label: "Cape Town Depot",
        plannedTime: seedTimestampMs,
        sequence: 1,
        status: "completed",
      },
      {
        completedAt: seedTimestampMs + 85 * 60 * 1000,
        coordinates: { latitude: -33.9004, longitude: 18.6408 },
        label: "Bellville Crossdock",
        plannedTime: seedTimestampMs + 75 * 60 * 1000,
        sequence: 2,
        status: "completed",
      },
      {
        coordinates: { latitude: -33.7342, longitude: 18.9621 },
        label: "Paarl Route Check",
        plannedTime: seedTimestampMs + 3 * 60 * 60 * 1000,
        sequence: 3,
        status: "arrived",
      },
      {
        coordinates: { latitude: -33.9321, longitude: 18.8602 },
        label: "Stellenbosch Store",
        plannedTime: seedTimestampMs + 5 * 60 * 60 * 1000,
        sequence: 4,
        status: "pending",
      },
    ],
    contactReference: "NSR-PO-1001",
    currentEta: seedTimestampMs + 5 * 60 * 60 * 1000,
    deliveryWindowEnd: seedTimestampMs + 6 * 60 * 60 * 1000,
    deliveryWindowStart: seedTimestampMs + 4 * 60 * 60 * 1000,
    destinationName: "Stellenbosch Store",
    eventMessage: "Shipment is moving on schedule",
    laneLabel: "Cape Town Depot to Stellenbosch Store",
    originName: "Cape Town Depot",
    plannedPickupWindowEnd: seedTimestampMs + 30 * 60 * 1000,
    plannedPickupWindowStart: seedTimestampMs,
    priority: "standard",
    referenceCode: "SP-DEMO-1001",
    riskLevel: "low",
    riskReason: "No active exception",
    status: "in_transit",
  },
  {
    checkpoints: [
      {
        completedAt: seedTimestampMs + 10 * 60 * 1000,
        coordinates: { latitude: -33.9648, longitude: 22.4617 },
        label: "George DC",
        plannedTime: seedTimestampMs,
        sequence: 1,
        status: "completed",
      },
      {
        coordinates: { latitude: -33.9949, longitude: 22.5776 },
        label: "Wilderness Hub",
        plannedTime: seedTimestampMs + 90 * 60 * 1000,
        sequence: 2,
        status: "completed",
      },
      {
        coordinates: { latitude: -34.0142, longitude: 22.8067 },
        label: "Sedgefield Toll",
        plannedTime: seedTimestampMs + 2 * 60 * 60 * 1000,
        sequence: 3,
        status: "missed",
      },
      {
        coordinates: { latitude: -34.0351, longitude: 23.0471 },
        label: "Knysna Waterfront",
        plannedTime: seedTimestampMs + 3 * 60 * 60 * 1000,
        sequence: 4,
        status: "missed",
      },
    ],
    contactReference: "NSR-PO-1002",
    currentEta: seedTimestampMs + 7 * 60 * 60 * 1000,
    deliveryWindowEnd: seedTimestampMs + 4 * 60 * 60 * 1000,
    deliveryWindowStart: seedTimestampMs + 2 * 60 * 60 * 1000,
    destinationName: "Knysna Waterfront",
    eventMessage: "Checkpoint delay needs dispatcher attention",
    laneLabel: "George DC to Knysna Waterfront",
    originName: "George DC",
    plannedPickupWindowEnd: seedTimestampMs + 30 * 60 * 1000,
    plannedPickupWindowStart: seedTimestampMs,
    priority: "expedited",
    referenceCode: "SP-DEMO-1002",
    riskLevel: "medium",
    riskReason: "Checkpoint is late",
    status: "delayed",
  },
  {
    checkpoints: [
      {
        completedAt: seedTimestampMs + 18 * 60 * 1000,
        coordinates: { latitude: -29.8587, longitude: 31.0218 },
        label: "Durban Cold Store",
        plannedTime: seedTimestampMs,
        sequence: 1,
        status: "completed",
      },
      {
        completedAt: seedTimestampMs + 2 * 60 * 60 * 1000,
        coordinates: { latitude: -29.8136, longitude: 30.8594 },
        label: "Pinetown Ramp",
        plannedTime: seedTimestampMs + 90 * 60 * 1000,
        sequence: 2,
        status: "completed",
      },
      {
        coordinates: { latitude: -29.7271, longitude: 30.5385 },
        label: "Camperdown Checkpoint",
        plannedTime: seedTimestampMs + 5 * 60 * 60 * 1000,
        sequence: 3,
        status: "arrived",
      },
      {
        coordinates: { latitude: -29.6006, longitude: 30.3794 },
        label: "Pietermaritzburg Clinic",
        plannedTime: seedTimestampMs + 8 * 60 * 60 * 1000,
        sequence: 4,
        status: "pending",
      },
    ],
    contactReference: "NSR-PO-1003",
    currentEta: seedTimestampMs + 8 * 60 * 60 * 1000,
    deliveryWindowEnd: seedTimestampMs + 9 * 60 * 60 * 1000,
    deliveryWindowStart: seedTimestampMs + 7 * 60 * 60 * 1000,
    destinationName: "Pietermaritzburg Clinic",
    eventMessage: "Driver reported a high-priority issue",
    exception: {
      description: "Demo vehicle requires dispatcher review before final delivery.",
      kind: "vehicle_issue",
      severity: "high",
      status: "open",
    },
    laneLabel: "Durban Cold Store to Pietermaritzburg Clinic",
    originName: "Durban Cold Store",
    plannedPickupWindowEnd: seedTimestampMs + 30 * 60 * 1000,
    plannedPickupWindowStart: seedTimestampMs,
    priority: "critical",
    referenceCode: "SP-DEMO-1003",
    riskLevel: "high",
    riskReason: "High severity exception is open",
    status: "exception",
  },
  {
    checkpoints: [
      {
        completedAt: seedTimestampMs + 10 * 60 * 1000,
        coordinates: { latitude: -26.2041, longitude: 28.0473 },
        label: "Johannesburg Fulfilment",
        plannedTime: seedTimestampMs,
        sequence: 1,
        status: "completed",
      },
      {
        completedAt: seedTimestampMs + 70 * 60 * 1000,
        coordinates: { latitude: -25.9992, longitude: 28.1263 },
        label: "Midrand Sort",
        plannedTime: seedTimestampMs + 75 * 60 * 1000,
        sequence: 2,
        status: "completed",
      },
      {
        completedAt: seedTimestampMs + 2 * 60 * 60 * 1000,
        coordinates: { latitude: -25.8603, longitude: 28.1894 },
        label: "Centurion Gate",
        plannedTime: seedTimestampMs + 2 * 60 * 60 * 1000,
        sequence: 3,
        status: "completed",
      },
      {
        completedAt: seedTimestampMs + 4 * 60 * 60 * 1000,
        coordinates: { latitude: -25.7479, longitude: 28.2293 },
        label: "Pretoria Flagship",
        plannedTime: seedTimestampMs + 4 * 60 * 60 * 1000,
        sequence: 4,
        status: "completed",
      },
    ],
    contactReference: "NSR-PO-1004",
    currentEta: seedTimestampMs + 4 * 60 * 60 * 1000,
    deliveryWindowEnd: seedTimestampMs + 5 * 60 * 60 * 1000,
    deliveryWindowStart: seedTimestampMs + 3 * 60 * 60 * 1000,
    destinationName: "Pretoria Flagship",
    eventMessage: "Shipment delivered with proof on file",
    laneLabel: "Johannesburg Fulfilment to Pretoria Flagship",
    originName: "Johannesburg Fulfilment",
    plannedPickupWindowEnd: seedTimestampMs + 30 * 60 * 1000,
    plannedPickupWindowStart: seedTimestampMs,
    priority: "standard",
    proofOfDelivery: {
      confirmationType: "signature_on_file",
      receivedAt: seedTimestampMs + 4 * 60 * 60 * 1000,
      recipientName: "Jordan Receiver",
    },
    referenceCode: "SP-DEMO-1004",
    riskLevel: "none",
    riskReason: "Delivered with proof of delivery",
    status: "delivered",
  },
];

export const seedLocalData = internalMutation({
  args: {},
  handler: async (ctx) => {
    assertSeedEnvironment();

    const customerUserId = await ensureUserForIdentity(ctx, deterministicUsers.customer);
    const adminUserId = await ensureUserForIdentity(ctx, deterministicUsers.admin);
    const driverUserId = await ensureUserForIdentity(ctx, deterministicUsers.driver);
    const customerOrganizationId = await ensureOrganization(ctx, organizations.customer);
    const internalOrganizationId = await ensureOrganization(ctx, organizations.internal);

    await ensureMembership(ctx, customerOrganizationId, customerUserId, "customer");
    await ensureMembership(ctx, internalOrganizationId, adminUserId, "admin");
    await ensureMembership(ctx, internalOrganizationId, driverUserId, "driver");

    for (const shipment of seedShipments) {
      const shipmentId = await ensureShipment(ctx, customerOrganizationId, driverUserId, shipment);
      await ensureShipmentEvent(ctx, shipmentId, shipment.eventMessage);

      for (const checkpoint of shipment.checkpoints) {
        await ensureCheckpoint(ctx, shipmentId, checkpoint);
      }

      if ("exception" in shipment) {
        await ensureException(ctx, shipmentId, driverUserId, shipment.exception);
      }

      if ("proofOfDelivery" in shipment) {
        await ensureProofOfDelivery(ctx, shipmentId, driverUserId, shipment.proofOfDelivery);
      }
    }

    return { seeded: true };
  },
});

async function ensureOrganization(
  ctx: MutationCtx,
  input: (typeof organizations)[keyof typeof organizations],
): Promise<Id<"organizations">> {
  const existingOrganization = await findOrganization(ctx, input.displayName);

  if (existingOrganization !== null) {
    return existingOrganization._id;
  }

  return await ctx.db.insert("organizations", {
    displayName: input.displayName,
    organizationType: input.organizationType,
    createdAt: seedTimestampMs,
    updatedAt: seedTimestampMs,
  });
}

async function ensureMembership(
  ctx: MutationCtx,
  organizationId: Id<"organizations">,
  userId: Id<"users">,
  role: Doc<"memberships">["role"],
): Promise<Id<"memberships">> {
  const existingMembership = await findMembership(ctx, userId, role);

  if (existingMembership !== null) {
    return existingMembership._id;
  }

  return await ctx.db.insert("memberships", {
    organizationId,
    role,
    userId,
    createdAt: seedTimestampMs,
    updatedAt: seedTimestampMs,
  });
}

async function ensureShipment(
  ctx: MutationCtx,
  ownerOrganizationId: Id<"organizations">,
  driverUserId: Id<"users">,
  input: SeedShipment,
): Promise<Id<"shipments">> {
  const existingShipment = await findShipment(ctx, input.referenceCode);
  const originPlace = seedPlaceForShipment(input, "origin");
  const destinationPlace = seedPlaceForShipment(input, "destination");
  const routeDurationSeconds = Math.max(
    0,
    Math.round((input.currentEta - input.plannedPickupWindowStart) / 1000),
  );

  if (existingShipment !== null) {
    await ctx.db.patch(existingShipment._id, {
      archived: false,
      assignedDriverUserId: driverUserId,
      contactReference: input.contactReference,
      currentEta: input.currentEta,
      deliveryWindowEnd: input.deliveryWindowEnd,
      deliveryWindowStart: input.deliveryWindowStart,
      destinationPlace,
      destinationName: input.destinationName,
      laneLabel: input.laneLabel,
      latestEventAt: seedTimestampMs,
      originPlace,
      originName: input.originName,
      ownerOrganizationId,
      plannedPickupWindowEnd: input.plannedPickupWindowEnd,
      plannedPickupWindowStart: input.plannedPickupWindowStart,
      priority: input.priority,
      riskLevel: input.riskLevel,
      riskReason: input.riskReason,
      routeDurationSeconds,
      routeProvider: "seed",
      routeStatus: "established",
      status: input.status,
      updatedAt: seedTimestampMs,
    });
    return existingShipment._id;
  }

  return await ctx.db.insert("shipments", {
    archived: false,
    assignedDriverUserId: driverUserId,
    contactReference: input.contactReference,
    currentEta: input.currentEta,
    deliveryWindowEnd: input.deliveryWindowEnd,
    deliveryWindowStart: input.deliveryWindowStart,
    destinationPlace,
    destinationName: input.destinationName,
    laneLabel: input.laneLabel,
    latestEventAt: seedTimestampMs,
    originPlace,
    originName: input.originName,
    ownerOrganizationId,
    plannedPickupWindowEnd: input.plannedPickupWindowEnd,
    plannedPickupWindowStart: input.plannedPickupWindowStart,
    priority: input.priority,
    referenceCode: input.referenceCode,
    riskLevel: input.riskLevel,
    riskReason: input.riskReason,
    routeDurationSeconds,
    routeProvider: "seed",
    routeStatus: "established",
    status: input.status,
    createdAt: seedTimestampMs,
    updatedAt: seedTimestampMs,
  });
}

function seedPlaceForShipment(input: SeedShipment, kind: "destination" | "origin"): SeedPlace {
  const checkpoint =
    kind === "origin" ? input.checkpoints[0] : input.checkpoints[input.checkpoints.length - 1];

  if (checkpoint === undefined) {
    throw new Error(`Seed shipment ${input.referenceCode} is missing ${kind} checkpoint`);
  }

  return {
    coordinates: checkpoint.coordinates,
    label: kind === "origin" ? input.originName : input.destinationName,
    provider: "seed",
    providerPlaceId: `${input.referenceCode}:${kind}`,
  };
}

async function ensureCheckpoint(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  input: SeedCheckpoint,
): Promise<Id<"shipmentCheckpoints">> {
  const existingCheckpoint = await findCheckpoint(ctx, shipmentId, input.sequence);

  if (existingCheckpoint !== null) {
    await ctx.db.patch(existingCheckpoint._id, {
      completedAt: input.completedAt,
      coordinates: input.coordinates,
      label: input.label,
      plannedTime: input.plannedTime,
      status: input.status,
      updatedAt: seedTimestampMs,
    });
    return existingCheckpoint._id;
  }

  return await ctx.db.insert("shipmentCheckpoints", {
    ...(input.completedAt === undefined ? {} : { completedAt: input.completedAt }),
    coordinates: input.coordinates,
    label: input.label,
    plannedTime: input.plannedTime,
    sequence: input.sequence,
    shipmentId,
    status: input.status,
    createdAt: seedTimestampMs,
    updatedAt: seedTimestampMs,
  });
}

async function ensureShipmentEvent(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  customerVisibleMessage: string,
): Promise<Id<"shipmentEvents">> {
  const existingEvent = await findShipmentEvent(ctx, shipmentId, customerVisibleMessage);

  if (existingEvent !== null) {
    return existingEvent._id;
  }

  return await ctx.db.insert("shipmentEvents", {
    customerVisibleMessage,
    eventKind: "status_updated",
    internalMessage: `Seed event: ${customerVisibleMessage}`,
    shipmentId,
    createdAt: seedTimestampMs,
  });
}

async function ensureException(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  driverUserId: Id<"users">,
  input: SeedException,
): Promise<Id<"shipmentExceptions">> {
  const existingException = await findException(ctx, shipmentId, input.description);

  if (existingException !== null) {
    return existingException._id;
  }

  return await ctx.db.insert("shipmentExceptions", {
    description: input.description,
    kind: input.kind,
    reportedByUserId: driverUserId,
    severity: input.severity,
    shipmentId,
    status: input.status,
    createdAt: seedTimestampMs,
    updatedAt: seedTimestampMs,
  });
}

async function ensureProofOfDelivery(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  driverUserId: Id<"users">,
  input: SeedProofOfDelivery,
): Promise<Id<"proofsOfDelivery">> {
  const existingProof = await ctx.db
    .query("proofsOfDelivery")
    .withIndex("by_shipment", (query) => query.eq("shipmentId", shipmentId))
    .unique();

  if (existingProof !== null) {
    return existingProof._id;
  }

  return await ctx.db.insert("proofsOfDelivery", {
    confirmationType: input.confirmationType,
    driverUserId,
    receivedAt: input.receivedAt,
    recipientName: input.recipientName,
    shipmentId,
    createdAt: seedTimestampMs,
  });
}

async function findOrganization(
  ctx: MutationCtx,
  displayName: string,
): Promise<Doc<"organizations"> | null> {
  const organizationsByType = await ctx.db.query("organizations").collect();
  return (
    organizationsByType.find((organization) => organization.displayName === displayName) ?? null
  );
}

async function findMembership(
  ctx: MutationCtx,
  userId: Id<"users">,
  role: Doc<"memberships">["role"],
): Promise<Doc<"memberships"> | null> {
  const memberships = await ctx.db
    .query("memberships")
    .withIndex("by_user", (query) => query.eq("userId", userId))
    .collect();

  return memberships.find((membership) => membership.role === role) ?? null;
}

async function findShipment(
  ctx: MutationCtx,
  referenceCode: string,
): Promise<Doc<"shipments"> | null> {
  const shipments = await ctx.db.query("shipments").collect();
  return shipments.find((shipment) => shipment.referenceCode === referenceCode) ?? null;
}

async function findCheckpoint(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  sequence: number,
): Promise<Doc<"shipmentCheckpoints"> | null> {
  const checkpoints = await ctx.db
    .query("shipmentCheckpoints")
    .withIndex("by_shipment_sequence", (query) => query.eq("shipmentId", shipmentId))
    .collect();

  return checkpoints.find((checkpoint) => checkpoint.sequence === sequence) ?? null;
}

async function findShipmentEvent(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  customerVisibleMessage: string,
): Promise<Doc<"shipmentEvents"> | null> {
  const events = await ctx.db
    .query("shipmentEvents")
    .withIndex("by_shipment_createdAt", (query) => query.eq("shipmentId", shipmentId))
    .collect();

  return events.find((event) => event.customerVisibleMessage === customerVisibleMessage) ?? null;
}

async function findException(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  description: string,
): Promise<Doc<"shipmentExceptions"> | null> {
  const exceptions = await ctx.db
    .query("shipmentExceptions")
    .withIndex("by_shipment_status", (query) => query.eq("shipmentId", shipmentId))
    .collect();

  return exceptions.find((exception) => exception.description === description) ?? null;
}

function assertSeedEnvironment(): void {
  if (canSeedDataFromProcess()) {
    return;
  }

  throw new Error("Seed data is only available in local/test environments");
}
