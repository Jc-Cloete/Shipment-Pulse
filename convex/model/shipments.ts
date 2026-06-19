import type { PaginationResult } from "convex/server";
import type { Doc, Id } from "../_generated/dataModel.js";
import type { MutationCtx, QueryCtx } from "../_generated/server.js";
import { normalizeShipmentLabel, validateShipmentPageSize } from "../validators/shipments.js";

export type ShipmentDoc = Doc<"shipments">;
export type ShipmentCheckpointDoc = Doc<"shipmentCheckpoints">;
export type ShipmentEventDoc = Doc<"shipmentEvents">;
export type ShipmentExceptionDoc = Doc<"shipmentExceptions">;
export type ShipmentRouteGeometryDoc = Doc<"shipmentRouteGeometries">;
export type ProofOfDeliveryDoc = Doc<"proofsOfDelivery">;
export type ShipmentMembershipRole = Doc<"memberships">["role"];
export type ShipmentRiskLevel = ShipmentDoc["riskLevel"];
export type ShipmentStatus = ShipmentDoc["status"];

export type ShipmentDetail = {
  readonly checkpoints: readonly ShipmentCheckpointDoc[];
  readonly events: readonly ShipmentEventDoc[];
  readonly exceptions: readonly ShipmentExceptionDoc[];
  readonly proofOfDelivery: ProofOfDeliveryDoc | null;
  readonly routeGeometry: ShipmentRouteGeometryDoc | null;
  readonly shipment: ShipmentDoc;
};

export type ShipmentSummaryDoc = ShipmentDoc & {
  readonly routePreview: readonly ShipmentCheckpointDoc[];
};

export type AdminOperationsSummary = {
  readonly driverWorkload: readonly {
    readonly activeShipmentCount: number;
    readonly driverUserId: string;
  }[];
  readonly exceptions: readonly ShipmentExceptionDoc[];
  readonly shipments: readonly ShipmentSummaryDoc[];
};

type ShipmentPageInput = {
  readonly cursor?: string | undefined;
  readonly numItems: number;
};

type ShipmentCreateInput = {
  readonly contactReference?: string | undefined;
  readonly currentEta: number;
  readonly deliveryWindowEnd: number;
  readonly deliveryWindowStart: number;
  readonly destinationPlace?: ShipmentGeocodedPlaceInput | undefined;
  readonly destinationName: string;
  readonly laneLabel: string;
  readonly originPlace?: ShipmentGeocodedPlaceInput | undefined;
  readonly originName: string;
  readonly plannedPickupWindowEnd: number;
  readonly plannedPickupWindowStart: number;
  readonly priority: ShipmentDoc["priority"];
  readonly routePlan?: ShipmentRoutePlanInput | undefined;
};

type ShipmentMetadataInput = {
  readonly contactReference?: string | undefined;
  readonly currentEta?: number | undefined;
  readonly deliveryWindowEnd?: number | undefined;
  readonly deliveryWindowStart?: number | undefined;
  readonly destinationName?: string | undefined;
  readonly laneLabel?: string | undefined;
  readonly originName?: string | undefined;
  readonly plannedPickupWindowEnd?: number | undefined;
  readonly plannedPickupWindowStart?: number | undefined;
  readonly priority?: ShipmentDoc["priority"] | undefined;
};

type DerivedCheckpointInput = {
  readonly plannedTime: number;
  readonly status: ShipmentCheckpointDoc["status"];
};

type DerivedExceptionInput = {
  readonly severity: ShipmentExceptionDoc["severity"];
  readonly status: ShipmentExceptionDoc["status"];
};

type DerivedProofOfDeliveryInput = {
  readonly receivedAt: number;
};

type ShipmentCoordinate = {
  readonly latitude: number;
  readonly longitude: number;
};

type ShipmentGeocodedPlaceInput = {
  readonly coordinates: ShipmentCoordinate;
  readonly label: string;
  readonly provider: string;
  readonly providerPlaceId?: string | undefined;
};

type NormalizedGeocodedPlace = {
  readonly coordinates: ShipmentCoordinate;
  readonly label: string;
  readonly provider: string;
  readonly providerPlaceId?: string;
};

type ShipmentRouteCheckpointInput = {
  readonly coordinates: ShipmentCoordinate;
  readonly label: string;
};

type ShipmentRoutePlanInput =
  | {
      readonly checkpoints: readonly ShipmentRouteCheckpointInput[];
      readonly distanceMeters: number;
      readonly durationSeconds: number;
      readonly geometry: readonly ShipmentCoordinate[];
      readonly provider: string;
      readonly status: "established";
    }
  | {
      readonly provider: string;
      readonly reason: string;
      readonly status: "unavailable";
    };

type ShipmentRouteMetadataPatch = {
  readonly routeDistanceMeters?: number;
  readonly routeDurationSeconds?: number;
  readonly routeFailureReason?: string;
  readonly routeProvider?: string;
  readonly routeStatus?: NonNullable<ShipmentDoc["routeStatus"]>;
};

type RouteWaypoint = {
  readonly coordinates: ShipmentCoordinate;
  readonly label: string;
};

export type ShipmentOperationalStateInput = {
  readonly checkpoints: readonly DerivedCheckpointInput[];
  readonly deliveryWindowEnd: number;
  readonly exceptions: readonly DerivedExceptionInput[];
  readonly nowMs: number;
  readonly proofOfDelivery: DerivedProofOfDeliveryInput | null;
  readonly status: ShipmentStatus;
};

export type ShipmentOperationalState = {
  readonly riskLevel: ShipmentRiskLevel;
  readonly riskReason: string;
};

const activeShipmentStatuses = new Set<ShipmentStatus>([
  "draft",
  "booked",
  "assigned",
  "in_transit",
  "delayed",
  "exception",
]);
const driverDeliveredShipmentVisibilityWindowMs = 24 * 60 * 60 * 1000;

export function deriveShipmentOperationalState(
  input: ShipmentOperationalStateInput,
): ShipmentOperationalState {
  if (input.status === "delivered" && input.proofOfDelivery !== null) {
    return { riskLevel: "none", riskReason: "Delivered with proof of delivery" };
  }

  if (
    input.exceptions.some(
      (exception) => exception.status === "open" && exception.severity === "high",
    )
  ) {
    return { riskLevel: "high", riskReason: "High severity exception is open" };
  }

  const missedCheckpoint = input.checkpoints.find((checkpoint) => checkpoint.status === "missed");

  if (missedCheckpoint !== undefined) {
    const delayMs = Math.max(0, input.nowMs - missedCheckpoint.plannedTime);
    return delayMs > 2 * 60 * 60 * 1000
      ? { riskLevel: "high", riskReason: "Checkpoint is more than two hours late" }
      : { riskLevel: "medium", riskReason: "Checkpoint is late" };
  }

  if (
    input.status !== "delivered" &&
    input.status !== "archived" &&
    input.deliveryWindowEnd - input.nowMs <= 4 * 60 * 60 * 1000
  ) {
    return { riskLevel: "medium", riskReason: "Delivery window is approaching" };
  }

  return activeShipmentStatuses.has(input.status)
    ? { riskLevel: "low", riskReason: "No active exception" }
    : { riskLevel: "none", riskReason: "No active shipment risk" };
}

export function deriveExceptionCounts(exceptions: readonly DerivedExceptionInput[]): {
  readonly bySeverity: Record<ShipmentExceptionDoc["severity"], number>;
  readonly byStatus: Record<ShipmentExceptionDoc["status"], number>;
  readonly open: number;
  readonly total: number;
} {
  const bySeverity = { high: 0, low: 0, medium: 0 };
  const byStatus = { acknowledged: 0, open: 0, resolved: 0 };

  for (const exception of exceptions) {
    bySeverity[exception.severity] += 1;
    byStatus[exception.status] += 1;
  }

  return {
    bySeverity,
    byStatus,
    open: byStatus.open,
    total: exceptions.length,
  };
}

export function deriveDriverAssignmentWorkload(
  shipments: readonly {
    readonly assignedDriverUserId?: string | undefined;
    readonly status: ShipmentStatus;
  }[],
): readonly { readonly activeShipmentCount: number; readonly driverUserId: string }[] {
  const workload = new Map<string, number>();

  for (const shipment of shipments) {
    if (shipment.assignedDriverUserId === undefined) {
      continue;
    }

    workload.set(
      shipment.assignedDriverUserId,
      (workload.get(shipment.assignedDriverUserId) ?? 0) +
        (activeShipmentStatuses.has(shipment.status) ? 1 : 0),
    );
  }

  return [...workload.entries()]
    .map(([driverUserId, activeShipmentCount]) => ({ activeShipmentCount, driverUserId }))
    .sort((left, right) => left.driverUserId.localeCompare(right.driverUserId));
}

export async function requireMembership(
  ctx: QueryCtx | MutationCtx,
  userId: Id<"users">,
  role: ShipmentMembershipRole,
): Promise<Doc<"memberships">> {
  const memberships = await ctx.db
    .query("memberships")
    .withIndex("by_user", (query) => query.eq("userId", userId))
    .collect();
  const membership = memberships.find((candidate) => candidate.role === role);

  if (membership === undefined) {
    throw new Error(`${role} access required`);
  }

  return membership;
}

export async function requireAdminAccess(
  ctx: QueryCtx | MutationCtx,
  userId: Id<"users">,
): Promise<Doc<"memberships">> {
  const adminMembership = await findMembershipByRole(ctx, userId, "admin");

  if (adminMembership === null) {
    throw new Error("Admin access required");
  }

  return adminMembership;
}

export async function listCustomerShipments(
  ctx: QueryCtx,
  userId: Id<"users">,
  input: ShipmentPageInput,
): Promise<PaginationResult<ShipmentSummaryDoc>> {
  const membership = await requireMembership(ctx, userId, "customer");
  const shipments = await ctx.db.query("shipments").collect();
  const visibleShipments = shipments
    .filter(
      (shipment) =>
        shipment.ownerOrganizationId === membership.organizationId &&
        !shipment.archived &&
        shipment.status !== "archived",
    )
    .sort((left, right) => right.updatedAt - left.updatedAt);
  const page = pageShipments(visibleShipments, input);

  return {
    ...page,
    page: await buildShipmentSummaries(ctx, page.page),
  };
}

export async function getCustomerShipment(
  ctx: QueryCtx,
  userId: Id<"users">,
  shipmentId: Id<"shipments">,
): Promise<ShipmentDoc | null> {
  const detail = await getCustomerShipmentDetail(ctx, userId, shipmentId);
  return detail?.shipment ?? null;
}

export async function getCustomerShipmentDetail(
  ctx: QueryCtx,
  userId: Id<"users">,
  shipmentId: Id<"shipments">,
): Promise<ShipmentDetail | null> {
  const membership = await requireMembership(ctx, userId, "customer");
  const shipment = await ctx.db.get(shipmentId);

  if (shipment === null || shipment.ownerOrganizationId !== membership.organizationId) {
    return null;
  }

  return await buildShipmentDetail(ctx, shipment, "customer");
}

export async function listAdminOperations(
  ctx: QueryCtx,
  adminUserId: Id<"users">,
): Promise<AdminOperationsSummary> {
  await requireAdminAccess(ctx, adminUserId);
  const shipments = (await ctx.db.query("shipments").collect()).sort(
    (left, right) => right.updatedAt - left.updatedAt,
  );
  const exceptions = (await ctx.db.query("shipmentExceptions").collect()).sort(
    (left, right) => right.createdAt - left.createdAt,
  );

  return {
    driverWorkload: deriveDriverAssignmentWorkload(shipments),
    exceptions,
    shipments: await buildShipmentSummaries(ctx, shipments),
  };
}

export async function getAdminShipmentDetail(
  ctx: QueryCtx,
  adminUserId: Id<"users">,
  shipmentId: Id<"shipments">,
): Promise<ShipmentDetail | null> {
  await requireAdminAccess(ctx, adminUserId);
  const shipment = await ctx.db.get(shipmentId);

  return shipment === null ? null : await buildShipmentDetail(ctx, shipment, "internal");
}

export async function listDriverTodayShipments(
  ctx: QueryCtx,
  driverUserId: Id<"users">,
): Promise<readonly ShipmentDoc[]> {
  await requireMembership(ctx, driverUserId, "driver");
  const nowMs = Date.now();
  const shipments = await ctx.db
    .query("shipments")
    .withIndex("by_assignedDriver_status_eta", (query) =>
      query.eq("assignedDriverUserId", driverUserId),
    )
    .collect();

  return shipments
    .filter((shipment) => isDriverTodayShipment(shipment, nowMs))
    .sort((left, right) => left.currentEta - right.currentEta);
}

function isDriverTodayShipment(shipment: ShipmentDoc, nowMs: number): boolean {
  if (shipment.archived) {
    return false;
  }

  if (activeShipmentStatuses.has(shipment.status)) {
    return true;
  }

  if (shipment.status !== "delivered") {
    return false;
  }

  const completedAt = shipment.latestEventAt ?? shipment.updatedAt;
  return nowMs - completedAt <= driverDeliveredShipmentVisibilityWindowMs;
}

export async function getDriverShipmentDetail(
  ctx: QueryCtx,
  driverUserId: Id<"users">,
  shipmentId: Id<"shipments">,
): Promise<ShipmentDetail | null> {
  const shipment = await requireDriverShipmentAccess(ctx, driverUserId, shipmentId);
  return await buildShipmentDetail(ctx, shipment, "driver");
}

export async function createShipmentForCustomer(
  ctx: MutationCtx,
  customerUserId: Id<"users">,
  input: ShipmentCreateInput,
): Promise<Id<"shipments">> {
  const membership = await requireMembership(ctx, customerUserId, "customer");
  validateRouteCreateInput(input);
  const timestampMs = Date.now();
  const shipmentId = await ctx.db.insert("shipments", {
    archived: false,
    ...optionalContactReference(input.contactReference),
    currentEta: input.currentEta,
    deliveryWindowEnd: input.deliveryWindowEnd,
    deliveryWindowStart: input.deliveryWindowStart,
    ...optionalDestinationPlace(input.destinationPlace),
    destinationName: normalizeShipmentLabel(input.destinationName, "Destination"),
    laneLabel: normalizeShipmentLabel(input.laneLabel, "Lane"),
    latestEventAt: timestampMs,
    ...optionalOriginPlace(input.originPlace),
    originName: normalizeShipmentLabel(input.originName, "Origin"),
    ownerOrganizationId: membership.organizationId,
    plannedPickupWindowEnd: input.plannedPickupWindowEnd,
    plannedPickupWindowStart: input.plannedPickupWindowStart,
    priority: input.priority,
    referenceCode: `SP-${String(timestampMs).slice(-7)}`,
    riskLevel: "low",
    riskReason: "No active exception",
    ...routeMetadata(input.routePlan),
    status: "booked",
    createdAt: timestampMs,
    updatedAt: timestampMs,
  });

  await insertDefaultCheckpoints(ctx, shipmentId, input);
  await insertRouteGeometry(ctx, shipmentId, input.routePlan, timestampMs);
  await insertShipmentEvent(ctx, {
    actorUserId: customerUserId,
    customerVisibleMessage: "Shipment created",
    eventKind: "shipment_created",
    internalMessage: "Customer created shipment",
    shipmentId,
    timestampMs,
  });

  return shipmentId;
}

export async function archiveOrCancelShipment(
  ctx: MutationCtx,
  customerUserId: Id<"users">,
  shipmentId: Id<"shipments">,
): Promise<Id<"shipments">> {
  const shipment = await requireCustomerOwnedShipment(ctx, customerUserId, shipmentId);
  const timestampMs = Date.now();

  await ctx.db.patch(shipment._id, {
    archived: true,
    latestEventAt: timestampMs,
    riskLevel: "none",
    riskReason: "Shipment archived",
    status: "archived",
    updatedAt: timestampMs,
  });
  await insertShipmentEvent(ctx, {
    actorUserId: customerUserId,
    customerVisibleMessage: "Shipment cancelled",
    eventKind: "status_updated",
    internalMessage: "Customer archived or cancelled shipment",
    shipmentId,
    timestampMs,
  });

  return shipmentId;
}

export async function updateShipmentMetadata(
  ctx: MutationCtx,
  customerUserId: Id<"users">,
  shipmentId: Id<"shipments">,
  input: ShipmentMetadataInput,
): Promise<Id<"shipments">> {
  await requireCustomerOwnedShipment(ctx, customerUserId, shipmentId);
  const timestampMs = Date.now();

  await ctx.db.patch(shipmentId, {
    ...metadataPatch(input),
    latestEventAt: timestampMs,
    updatedAt: timestampMs,
  });
  await insertShipmentEvent(ctx, {
    actorUserId: customerUserId,
    customerVisibleMessage: "Shipment details updated",
    eventKind: "status_updated",
    internalMessage: "Customer updated shipment metadata",
    shipmentId,
    timestampMs,
  });

  return shipmentId;
}

export async function assignShipmentDriver(
  ctx: MutationCtx,
  adminUserId: Id<"users">,
  input: { readonly driverUserId: Id<"users">; readonly shipmentId: Id<"shipments"> },
): Promise<Id<"shipments">> {
  await requireAdminAccess(ctx, adminUserId);
  await requireMembership(ctx, input.driverUserId, "driver");
  await requireShipment(ctx, input.shipmentId);
  const timestampMs = Date.now();

  await ctx.db.patch(input.shipmentId, {
    assignedDriverUserId: input.driverUserId,
    latestEventAt: timestampMs,
    status: "assigned",
    updatedAt: timestampMs,
  });
  await insertShipmentEvent(ctx, {
    actorUserId: adminUserId,
    customerVisibleMessage: "Driver assigned",
    eventKind: "shipment_assigned",
    internalMessage: "Driver assignment changed",
    shipmentId: input.shipmentId,
    timestampMs,
  });

  return input.shipmentId;
}

export async function completeShipmentCheckpoint(
  ctx: MutationCtx,
  driverUserId: Id<"users">,
  input: { readonly checkpointId: Id<"shipmentCheckpoints">; readonly shipmentId: Id<"shipments"> },
): Promise<Id<"shipmentCheckpoints">> {
  await requireDriverShipmentAccess(ctx, driverUserId, input.shipmentId);
  const checkpoint = await ctx.db.get(input.checkpointId);

  if (checkpoint === null || checkpoint.shipmentId !== input.shipmentId) {
    throw new Error("Checkpoint not found");
  }

  const timestampMs = Date.now();
  await ctx.db.patch(input.checkpointId, {
    completedAt: timestampMs,
    status: "completed",
    updatedAt: timestampMs,
  });
  await ctx.db.patch(input.shipmentId, {
    latestEventAt: timestampMs,
    status: "in_transit",
    updatedAt: timestampMs,
  });
  await insertShipmentEvent(ctx, {
    actorUserId: driverUserId,
    customerVisibleMessage: "Checkpoint completed",
    eventKind: "checkpoint_completed",
    internalMessage: "Driver completed checkpoint",
    shipmentId: input.shipmentId,
    timestampMs,
  });

  return input.checkpointId;
}

export async function reportShipmentException(
  ctx: MutationCtx,
  driverUserId: Id<"users">,
  input: {
    readonly description: string;
    readonly kind: ShipmentExceptionDoc["kind"];
    readonly severity: ShipmentExceptionDoc["severity"];
    readonly shipmentId: Id<"shipments">;
  },
): Promise<Id<"shipmentExceptions">> {
  await requireDriverShipmentAccess(ctx, driverUserId, input.shipmentId);
  const timestampMs = Date.now();
  const exceptionId = await ctx.db.insert("shipmentExceptions", {
    description: normalizeShipmentLabel(input.description, "Exception description", 400),
    kind: input.kind,
    reportedByUserId: driverUserId,
    severity: input.severity,
    shipmentId: input.shipmentId,
    status: "open",
    createdAt: timestampMs,
    updatedAt: timestampMs,
  });

  await ctx.db.patch(input.shipmentId, {
    latestEventAt: timestampMs,
    riskLevel: input.severity === "high" ? "high" : "medium",
    riskReason: input.severity === "high" ? "High severity exception is open" : "Exception is open",
    status: "exception",
    updatedAt: timestampMs,
  });
  await insertShipmentEvent(ctx, {
    actorUserId: driverUserId,
    customerVisibleMessage: "Delivery issue reported",
    eventKind: "exception_reported",
    internalMessage: input.description,
    shipmentId: input.shipmentId,
    timestampMs,
  });

  return exceptionId;
}

export async function acknowledgeShipmentException(
  ctx: MutationCtx,
  adminUserId: Id<"users">,
  input: { readonly exceptionId: Id<"shipmentExceptions">; readonly shipmentId: Id<"shipments"> },
): Promise<Id<"shipmentExceptions">> {
  await requireAdminAccess(ctx, adminUserId);
  await requireShipmentException(ctx, input);
  const timestampMs = Date.now();

  await ctx.db.patch(input.exceptionId, {
    assignedAdminUserId: adminUserId,
    status: "acknowledged",
    updatedAt: timestampMs,
  });
  await insertShipmentEvent(ctx, {
    actorUserId: adminUserId,
    customerVisibleMessage: "Delivery issue acknowledged",
    eventKind: "exception_acknowledged",
    internalMessage: "Dispatcher acknowledged exception",
    shipmentId: input.shipmentId,
    timestampMs,
  });

  return input.exceptionId;
}

export async function resolveShipmentException(
  ctx: MutationCtx,
  adminUserId: Id<"users">,
  input: {
    readonly exceptionId: Id<"shipmentExceptions">;
    readonly resolutionNote: string;
    readonly shipmentId: Id<"shipments">;
  },
): Promise<Id<"shipmentExceptions">> {
  await requireAdminAccess(ctx, adminUserId);
  await requireShipmentException(ctx, input);
  const timestampMs = Date.now();

  await ctx.db.patch(input.exceptionId, {
    assignedAdminUserId: adminUserId,
    resolutionNote: normalizeShipmentLabel(input.resolutionNote, "Resolution note", 400),
    resolvedAt: timestampMs,
    status: "resolved",
    updatedAt: timestampMs,
  });
  await ctx.db.patch(input.shipmentId, {
    latestEventAt: timestampMs,
    riskLevel: "low",
    riskReason: "No active exception",
    updatedAt: timestampMs,
  });
  await insertShipmentEvent(ctx, {
    actorUserId: adminUserId,
    customerVisibleMessage: "Delivery issue resolved",
    eventKind: "exception_resolved",
    internalMessage: input.resolutionNote,
    shipmentId: input.shipmentId,
    timestampMs,
  });

  return input.exceptionId;
}

export async function addInternalShipmentNote(
  ctx: MutationCtx,
  adminUserId: Id<"users">,
  input: { readonly internalMessage: string; readonly shipmentId: Id<"shipments"> },
): Promise<Id<"shipmentEvents">> {
  await requireAdminAccess(ctx, adminUserId);
  await requireShipment(ctx, input.shipmentId);

  return await insertShipmentEvent(ctx, {
    actorUserId: adminUserId,
    eventKind: "internal_note_added",
    internalMessage: normalizeShipmentLabel(input.internalMessage, "Internal note", 500),
    shipmentId: input.shipmentId,
    timestampMs: Date.now(),
  });
}

export async function adjustShipmentEtaAndCustomerStatus(
  ctx: MutationCtx,
  adminUserId: Id<"users">,
  input: {
    readonly currentEta: number;
    readonly customerVisibleMessage?: string | undefined;
    readonly shipmentId: Id<"shipments">;
    readonly status: ShipmentStatus;
  },
): Promise<Id<"shipments">> {
  await requireAdminAccess(ctx, adminUserId);
  await requireShipment(ctx, input.shipmentId);
  const timestampMs = Date.now();

  await ctx.db.patch(input.shipmentId, {
    currentEta: input.currentEta,
    latestEventAt: timestampMs,
    status: input.status,
    updatedAt: timestampMs,
  });
  await insertShipmentEvent(ctx, {
    actorUserId: adminUserId,
    ...optionalCustomerVisibleMessage(input.customerVisibleMessage),
    eventKind: "eta_adjusted",
    internalMessage: "Dispatcher adjusted ETA or customer status",
    shipmentId: input.shipmentId,
    timestampMs,
  });

  return input.shipmentId;
}

export async function submitShipmentProofOfDelivery(
  ctx: MutationCtx,
  driverUserId: Id<"users">,
  input: {
    readonly confirmationType: ProofOfDeliveryDoc["confirmationType"];
    readonly recipientName: string;
    readonly shipmentId: Id<"shipments">;
  },
): Promise<Id<"proofsOfDelivery">> {
  await requireDriverShipmentAccess(ctx, driverUserId, input.shipmentId);
  const timestampMs = Date.now();
  const existingProof = await getProofOfDelivery(ctx, input.shipmentId);
  const proofId =
    existingProof?._id ??
    (await ctx.db.insert("proofsOfDelivery", {
      confirmationType: input.confirmationType,
      driverUserId,
      receivedAt: timestampMs,
      recipientName: normalizeShipmentLabel(input.recipientName, "Recipient name", 120),
      shipmentId: input.shipmentId,
      createdAt: timestampMs,
    }));

  await ctx.db.patch(input.shipmentId, {
    latestEventAt: timestampMs,
    riskLevel: "none",
    riskReason: "Delivered with proof of delivery",
    status: "delivered",
    updatedAt: timestampMs,
  });
  await insertShipmentEvent(ctx, {
    actorUserId: driverUserId,
    customerVisibleMessage: "Proof of delivery submitted",
    eventKind: "proof_of_delivery_submitted",
    internalMessage: "Driver submitted proof of delivery",
    shipmentId: input.shipmentId,
    timestampMs,
  });

  return proofId;
}

export async function requireDriverShipmentAccess(
  ctx: QueryCtx | MutationCtx,
  driverUserId: Id<"users">,
  shipmentId: Id<"shipments">,
): Promise<ShipmentDoc> {
  await requireMembership(ctx, driverUserId, "driver");
  const shipment = await ctx.db.get(shipmentId);

  if (shipment === null) {
    throw new Error("Shipment not found");
  }

  if (shipment.assignedDriverUserId !== driverUserId) {
    throw new Error("Shipment not assigned to driver");
  }

  return shipment;
}

function pageShipments(
  shipments: readonly ShipmentDoc[],
  input: ShipmentPageInput,
): PaginationResult<ShipmentDoc> {
  const numItems = validateShipmentPageSize(input.numItems);

  return {
    continueCursor: shipments.length > numItems ? "shipment-page-cursor" : "",
    isDone: shipments.length <= numItems,
    page: shipments.slice(0, numItems),
  };
}

async function requireCustomerOwnedShipment(
  ctx: QueryCtx | MutationCtx,
  customerUserId: Id<"users">,
  shipmentId: Id<"shipments">,
): Promise<ShipmentDoc> {
  const membership = await requireMembership(ctx, customerUserId, "customer");
  const shipment = await ctx.db.get(shipmentId);

  if (shipment === null || shipment.ownerOrganizationId !== membership.organizationId) {
    throw new Error("Shipment not found");
  }

  return shipment;
}

async function requireShipment(
  ctx: QueryCtx | MutationCtx,
  shipmentId: Id<"shipments">,
): Promise<ShipmentDoc> {
  const shipment = await ctx.db.get(shipmentId);

  if (shipment === null) {
    throw new Error("Shipment not found");
  }

  return shipment;
}

async function requireShipmentException(
  ctx: QueryCtx | MutationCtx,
  input: { readonly exceptionId: Id<"shipmentExceptions">; readonly shipmentId: Id<"shipments"> },
): Promise<ShipmentExceptionDoc> {
  const exception = await ctx.db.get(input.exceptionId);

  if (exception === null || exception.shipmentId !== input.shipmentId) {
    throw new Error("Shipment exception not found");
  }

  return exception;
}

async function buildShipmentDetail(
  ctx: QueryCtx,
  shipment: ShipmentDoc,
  visibility: "customer" | "driver" | "internal",
): Promise<ShipmentDetail> {
  const checkpoints = await listShipmentCheckpoints(ctx, shipment._id);
  const events = await ctx.db
    .query("shipmentEvents")
    .withIndex("by_shipment_createdAt", (query) => query.eq("shipmentId", shipment._id))
    .collect();
  const exceptions = await ctx.db
    .query("shipmentExceptions")
    .withIndex("by_shipment_status", (query) => query.eq("shipmentId", shipment._id))
    .collect();

  return {
    checkpoints,
    events: [...filterEventsByVisibility(events, visibility)].sort(
      (left, right) => left.createdAt - right.createdAt,
    ),
    exceptions: exceptions.sort((left, right) => right.createdAt - left.createdAt),
    proofOfDelivery: await getProofOfDelivery(ctx, shipment._id),
    routeGeometry: await getRouteGeometry(ctx, shipment._id),
    shipment,
  };
}

async function buildShipmentSummaries(
  ctx: QueryCtx,
  shipments: readonly ShipmentDoc[],
): Promise<ShipmentSummaryDoc[]> {
  return await Promise.all(
    shipments.map(async (shipment) => ({
      ...shipment,
      routePreview: await listShipmentCheckpoints(ctx, shipment._id),
    })),
  );
}

async function listShipmentCheckpoints(
  ctx: QueryCtx,
  shipmentId: Id<"shipments">,
): Promise<readonly ShipmentCheckpointDoc[]> {
  const checkpoints = await ctx.db
    .query("shipmentCheckpoints")
    .withIndex("by_shipment_sequence", (query) => query.eq("shipmentId", shipmentId))
    .collect();

  return checkpoints.sort((left, right) => left.sequence - right.sequence);
}

async function getProofOfDelivery(
  ctx: QueryCtx | MutationCtx,
  shipmentId: Id<"shipments">,
): Promise<ProofOfDeliveryDoc | null> {
  return await ctx.db
    .query("proofsOfDelivery")
    .withIndex("by_shipment", (query) => query.eq("shipmentId", shipmentId))
    .unique();
}

async function getRouteGeometry(
  ctx: QueryCtx | MutationCtx,
  shipmentId: Id<"shipments">,
): Promise<ShipmentRouteGeometryDoc | null> {
  return await ctx.db
    .query("shipmentRouteGeometries")
    .withIndex("by_shipment", (query) => query.eq("shipmentId", shipmentId))
    .unique();
}

function filterEventsByVisibility(
  events: readonly ShipmentEventDoc[],
  visibility: "customer" | "driver" | "internal",
): readonly ShipmentEventDoc[] {
  if (visibility === "internal") {
    return events;
  }

  return events.filter((event) => event.customerVisibleMessage !== undefined);
}

async function insertDefaultCheckpoints(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  input: ShipmentCreateInput,
): Promise<void> {
  const routeWaypoints = routeWaypointsForShipment(input);
  const timestampMs = Date.now();

  for (const [index, waypoint] of routeWaypoints.entries()) {
    await ctx.db.insert("shipmentCheckpoints", {
      coordinates: waypoint.coordinates,
      label: waypoint.label,
      plannedTime: plannedCheckpointTime(input, index, routeWaypoints.length),
      sequence: index + 1,
      shipmentId,
      status: "pending",
      createdAt: timestampMs,
      updatedAt: timestampMs,
    });
  }
}

async function insertRouteGeometry(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  routePlan: ShipmentRoutePlanInput | undefined,
  timestampMs: number,
): Promise<void> {
  if (routePlan?.status !== "established") {
    return;
  }

  await ctx.db.insert("shipmentRouteGeometries", {
    coordinates: routePlan.geometry.map((coordinate) => ({ ...coordinate })),
    distanceMeters: routePlan.distanceMeters,
    durationSeconds: routePlan.durationSeconds,
    provider: routePlan.provider,
    shipmentId,
    createdAt: timestampMs,
    updatedAt: timestampMs,
  });
}

async function insertShipmentEvent(
  ctx: MutationCtx,
  input: {
    readonly actorUserId?: Id<"users"> | undefined;
    readonly customerVisibleMessage?: string | undefined;
    readonly eventKind: ShipmentEventDoc["eventKind"];
    readonly internalMessage?: string | undefined;
    readonly shipmentId: Id<"shipments">;
    readonly timestampMs: number;
  },
): Promise<Id<"shipmentEvents">> {
  const eventId = await ctx.db.insert("shipmentEvents", {
    ...optionalActorUserId(input.actorUserId),
    ...optionalCustomerVisibleMessage(input.customerVisibleMessage),
    eventKind: input.eventKind,
    ...optionalInternalMessage(input.internalMessage),
    shipmentId: input.shipmentId,
    createdAt: input.timestampMs,
  });

  await ctx.db.patch(input.shipmentId, {
    latestEventAt: input.timestampMs,
    updatedAt: input.timestampMs,
  });

  return eventId;
}

function routeWaypointsForShipment(input: ShipmentCreateInput): readonly RouteWaypoint[] {
  if (input.routePlan?.status === "established") {
    return input.routePlan.checkpoints.map((checkpoint) => ({
      coordinates: checkpoint.coordinates,
      label: normalizeShipmentLabel(checkpoint.label, "Checkpoint"),
    }));
  }

  if (input.routePlan?.status === "unavailable") {
    if (input.originPlace === undefined || input.destinationPlace === undefined) {
      throw new Error("Selected origin and destination places are required");
    }

    return [
      {
        coordinates: input.originPlace.coordinates,
        label: normalizeShipmentLabel(input.originPlace.label, "Origin"),
      },
      {
        coordinates: input.destinationPlace.coordinates,
        label: normalizeShipmentLabel(input.destinationPlace.label, "Destination"),
      },
    ];
  }

  const originCoordinates = coordinatesForLocation(input.originName);
  const destinationCoordinates = coordinatesForLocation(input.destinationName);
  const origin = {
    coordinates: originCoordinates ?? fallbackCoordinatesForLabel(input.originName),
    label: normalizeShipmentLabel(input.originName, "Origin"),
  };
  const destination = {
    coordinates: destinationCoordinates ?? fallbackCoordinatesForLabel(input.destinationName),
    label: normalizeShipmentLabel(input.destinationName, "Destination"),
  };
  const corridor = corridorWaypointsForLane(input.laneLabel);

  return [
    origin,
    ...(corridor ?? generatedIntermediateWaypoints(origin.coordinates, destination.coordinates)),
    destination,
  ];
}

function validateRouteCreateInput(input: ShipmentCreateInput): void {
  if (
    input.originPlace === undefined ||
    input.destinationPlace === undefined ||
    input.routePlan === undefined
  ) {
    throw new Error("Selected origin, destination, and route plan are required");
  }

  if (
    input.routePlan.status === "established" &&
    (input.routePlan.geometry.length < 2 || input.routePlan.checkpoints.length < 2)
  ) {
    throw new Error("Established route requires route geometry and checkpoints");
  }
}

function routeMetadata(routePlan: ShipmentRoutePlanInput | undefined): ShipmentRouteMetadataPatch {
  if (routePlan?.status === "established") {
    return {
      routeDistanceMeters: routePlan.distanceMeters,
      routeDurationSeconds: routePlan.durationSeconds,
      routeProvider: routePlan.provider,
      routeStatus: "established",
    };
  }

  if (routePlan?.status === "unavailable") {
    return {
      routeFailureReason: normalizeShipmentLabel(routePlan.reason, "Route failure reason", 240),
      routeProvider: routePlan.provider,
      routeStatus: "unavailable",
    };
  }

  return {};
}

function optionalOriginPlace(place: ShipmentGeocodedPlaceInput | undefined): {
  readonly originPlace?: NormalizedGeocodedPlace;
} {
  return place === undefined ? {} : { originPlace: normalizePlace(place, "Origin") };
}

function optionalDestinationPlace(place: ShipmentGeocodedPlaceInput | undefined): {
  readonly destinationPlace?: NormalizedGeocodedPlace;
} {
  return place === undefined ? {} : { destinationPlace: normalizePlace(place, "Destination") };
}

function normalizePlace(place: ShipmentGeocodedPlaceInput, label: string): NormalizedGeocodedPlace {
  return {
    coordinates: place.coordinates,
    label: normalizeShipmentLabel(place.label, label, 240),
    provider: normalizeShipmentLabel(place.provider, `${label} provider`, 40),
    ...(place.providerPlaceId === undefined
      ? {}
      : {
          providerPlaceId: normalizeShipmentLabel(place.providerPlaceId, `${label} place ID`, 160),
        }),
  };
}

function plannedCheckpointTime(
  input: ShipmentCreateInput,
  index: number,
  waypointCount: number,
): number {
  if (waypointCount <= 1) {
    return input.plannedPickupWindowStart;
  }

  const routeDurationMs = input.deliveryWindowEnd - input.plannedPickupWindowStart;
  return Math.round(
    input.plannedPickupWindowStart + (routeDurationMs * index) / (waypointCount - 1),
  );
}

function corridorWaypointsForLane(laneLabel: string): readonly RouteWaypoint[] | undefined {
  switch (normalizeLocationKey(laneLabel)) {
    case "cape town depot to stellenbosch store":
      return [
        {
          coordinates: { latitude: -33.9004, longitude: 18.6408 },
          label: "Bellville Crossdock",
        },
        {
          coordinates: { latitude: -33.7342, longitude: 18.9621 },
          label: "Paarl Route Check",
        },
      ];
    case "durban cold store to pietermaritzburg clinic":
      return [
        {
          coordinates: { latitude: -29.8136, longitude: 30.8594 },
          label: "Pinetown Ramp",
        },
        {
          coordinates: { latitude: -29.7271, longitude: 30.5385 },
          label: "Camperdown Checkpoint",
        },
      ];
    case "george dc to knysna waterfront":
      return [
        {
          coordinates: { latitude: -33.9949, longitude: 22.5776 },
          label: "Wilderness Hub",
        },
        {
          coordinates: { latitude: -34.0142, longitude: 22.8067 },
          label: "Sedgefield Toll",
        },
      ];
    case "johannesburg fulfilment to pretoria flagship":
    case "johannesburg to pretoria":
      return [
        {
          coordinates: { latitude: -25.9992, longitude: 28.1263 },
          label: "Midrand Sort",
        },
        {
          coordinates: { latitude: -25.8603, longitude: 28.1894 },
          label: "Centurion Gate",
        },
      ];
    case "pretoria to cape town":
      return [
        {
          coordinates: { latitude: -29.0852, longitude: 26.1596 },
          label: "Bloemfontein Route Check",
        },
        {
          coordinates: { latitude: -32.3567, longitude: 22.5829 },
          label: "Beaufort West Route Check",
        },
      ];
    default:
      return undefined;
  }
}

function coordinatesForLocation(label: string): ShipmentCoordinate | undefined {
  return locationCoordinates[normalizeLocationKey(label)];
}

const locationCoordinates: Record<string, ShipmentCoordinate> = {
  "beaufort west": { latitude: -32.3567, longitude: 22.5829 },
  "bellville crossdock": { latitude: -33.9004, longitude: 18.6408 },
  bloemfontein: { latitude: -29.0852, longitude: 26.1596 },
  "camperdown checkpoint": { latitude: -29.7271, longitude: 30.5385 },
  "cape town": { latitude: -33.9189, longitude: 18.4233 },
  "cape town depot": { latitude: -33.9189, longitude: 18.4233 },
  "centurion gate": { latitude: -25.8603, longitude: 28.1894 },
  durban: { latitude: -29.8587, longitude: 31.0218 },
  "durban cold store": { latitude: -29.8587, longitude: 31.0218 },
  "george dc": { latitude: -33.9648, longitude: 22.4617 },
  johannesburg: { latitude: -26.2041, longitude: 28.0473 },
  "johannesburg fulfilment": { latitude: -26.2041, longitude: 28.0473 },
  knysna: { latitude: -34.0351, longitude: 23.0471 },
  "knysna waterfront": { latitude: -34.0351, longitude: 23.0471 },
  "midrand sort": { latitude: -25.9992, longitude: 28.1263 },
  "paarl route check": { latitude: -33.7342, longitude: 18.9621 },
  pietermaritzburg: { latitude: -29.6006, longitude: 30.3794 },
  "pietermaritzburg clinic": { latitude: -29.6006, longitude: 30.3794 },
  "pinetown ramp": { latitude: -29.8136, longitude: 30.8594 },
  pretoria: { latitude: -25.7479, longitude: 28.2293 },
  "pretoria flagship": { latitude: -25.7479, longitude: 28.2293 },
  "sedgefield toll": { latitude: -34.0142, longitude: 22.8067 },
  stellenbosch: { latitude: -33.9321, longitude: 18.8602 },
  "stellenbosch store": { latitude: -33.9321, longitude: 18.8602 },
  "wilderness hub": { latitude: -33.9949, longitude: 22.5776 },
};

function generatedIntermediateWaypoints(
  origin: ShipmentCoordinate,
  destination: ShipmentCoordinate,
): readonly RouteWaypoint[] {
  return [
    {
      coordinates: curvedInterpolation(origin, destination, 0.35, 1),
      label: "Route Check 1",
    },
    {
      coordinates: curvedInterpolation(origin, destination, 0.7, -0.6),
      label: "Route Check 2",
    },
  ];
}

function curvedInterpolation(
  origin: ShipmentCoordinate,
  destination: ShipmentCoordinate,
  progress: number,
  bendDirection: number,
): ShipmentCoordinate {
  const latitudeDelta = destination.latitude - origin.latitude;
  const longitudeDelta = destination.longitude - origin.longitude;
  const distance = Math.hypot(latitudeDelta, longitudeDelta);
  const bend = Math.min(0.45, Math.max(0.08, distance * 0.06)) * bendDirection;
  const perpendicularLatitude = distance === 0 ? 0 : (-longitudeDelta / distance) * bend;
  const perpendicularLongitude = distance === 0 ? 0 : (latitudeDelta / distance) * bend;

  return {
    latitude: roundCoordinate(origin.latitude + latitudeDelta * progress + perpendicularLatitude),
    longitude: roundCoordinate(
      origin.longitude + longitudeDelta * progress + perpendicularLongitude,
    ),
  };
}

function fallbackCoordinatesForLabel(label: string): ShipmentCoordinate {
  let hash = 0;

  for (const character of normalizeLocationKey(label)) {
    hash = (hash * 31 + character.charCodeAt(0)) % 10000;
  }

  return {
    latitude: roundCoordinate(-34.2 + (hash % 8500) / 1000),
    longitude: roundCoordinate(18.2 + (Math.floor(hash / 17) % 13000) / 1000),
  };
}

function normalizeLocationKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/gu, " ");
}

function roundCoordinate(value: number): number {
  return Math.round(value * 10000) / 10000;
}

function metadataPatch(input: ShipmentMetadataInput): Partial<ShipmentDoc> {
  return {
    ...optionalContactReference(input.contactReference),
    ...(input.currentEta === undefined ? {} : { currentEta: input.currentEta }),
    ...(input.deliveryWindowEnd === undefined
      ? {}
      : { deliveryWindowEnd: input.deliveryWindowEnd }),
    ...(input.deliveryWindowStart === undefined
      ? {}
      : { deliveryWindowStart: input.deliveryWindowStart }),
    ...(input.destinationName === undefined
      ? {}
      : { destinationName: normalizeShipmentLabel(input.destinationName, "Destination") }),
    ...(input.laneLabel === undefined
      ? {}
      : { laneLabel: normalizeShipmentLabel(input.laneLabel, "Lane") }),
    ...(input.originName === undefined
      ? {}
      : { originName: normalizeShipmentLabel(input.originName, "Origin") }),
    ...(input.plannedPickupWindowEnd === undefined
      ? {}
      : { plannedPickupWindowEnd: input.plannedPickupWindowEnd }),
    ...(input.plannedPickupWindowStart === undefined
      ? {}
      : { plannedPickupWindowStart: input.plannedPickupWindowStart }),
    ...(input.priority === undefined ? {} : { priority: input.priority }),
  };
}

function optionalActorUserId(
  actorUserId: Id<"users"> | undefined,
): { readonly actorUserId: Id<"users"> } | Record<string, never> {
  return actorUserId === undefined ? {} : { actorUserId };
}

function optionalContactReference(
  contactReference: string | undefined,
): { readonly contactReference: string } | Record<string, never> {
  return contactReference === undefined
    ? {}
    : { contactReference: normalizeShipmentLabel(contactReference, "Contact reference", 120) };
}

function optionalCustomerVisibleMessage(
  customerVisibleMessage: string | undefined,
): { readonly customerVisibleMessage: string } | Record<string, never> {
  return customerVisibleMessage === undefined
    ? {}
    : {
        customerVisibleMessage: normalizeShipmentLabel(
          customerVisibleMessage,
          "Customer-visible message",
          240,
        ),
      };
}

function optionalInternalMessage(
  internalMessage: string | undefined,
): { readonly internalMessage: string } | Record<string, never> {
  return internalMessage === undefined
    ? {}
    : { internalMessage: normalizeShipmentLabel(internalMessage, "Internal message", 500) };
}

async function findMembershipByRole(
  ctx: QueryCtx | MutationCtx,
  userId: Id<"users">,
  role: ShipmentMembershipRole,
): Promise<Doc<"memberships"> | null> {
  const memberships = await ctx.db
    .query("memberships")
    .withIndex("by_user", (query) => query.eq("userId", userId))
    .collect();

  return memberships.find((membership) => membership.role === role) ?? null;
}
