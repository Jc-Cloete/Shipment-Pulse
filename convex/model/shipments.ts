import type { PaginationResult } from "convex/server";
import type { Doc, Id } from "../_generated/dataModel.js";
import type { MutationCtx, QueryCtx } from "../_generated/server.js";
import { validateShipmentPageSize } from "../validators/shipments.js";

export type ShipmentDoc = Doc<"shipments">;
export type ShipmentCheckpointDoc = Doc<"shipmentCheckpoints">;
export type ShipmentExceptionDoc = Doc<"shipmentExceptions">;
export type ShipmentMembershipRole = Doc<"memberships">["role"];
export type ShipmentRiskLevel = ShipmentDoc["riskLevel"];
export type ShipmentStatus = ShipmentDoc["status"];

type ShipmentPageInput = {
  readonly cursor?: string | undefined;
  readonly numItems: number;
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
): Promise<PaginationResult<ShipmentDoc>> {
  const membership = await requireMembership(ctx, userId, "customer");

  return await ctx.db
    .query("shipments")
    .withIndex("by_owner_status_updatedAt", (query) =>
      query.eq("ownerOrganizationId", membership.organizationId).eq("status", "booked"),
    )
    .order("desc")
    .paginate({
      cursor: input.cursor ?? null,
      numItems: validateShipmentPageSize(input.numItems),
    });
}

export async function getCustomerShipment(
  ctx: QueryCtx,
  userId: Id<"users">,
  shipmentId: Id<"shipments">,
): Promise<ShipmentDoc | null> {
  const membership = await requireMembership(ctx, userId, "customer");
  const shipment = await ctx.db.get(shipmentId);

  if (shipment === null || shipment.ownerOrganizationId !== membership.organizationId) {
    return null;
  }

  return shipment;
}

export async function assignShipmentDriver(
  ctx: MutationCtx,
  adminUserId: Id<"users">,
  input: { readonly driverUserId: Id<"users">; readonly shipmentId: Id<"shipments"> },
): Promise<Id<"shipments">> {
  await requireAdminAccess(ctx, adminUserId);
  const timestampMs = Date.now();

  await ctx.db.patch(input.shipmentId, {
    assignedDriverUserId: input.driverUserId,
    status: "assigned",
    updatedAt: timestampMs,
  });
  await ctx.db.insert("shipmentEvents", {
    actorUserId: adminUserId,
    customerVisibleMessage: "Driver assigned",
    eventKind: "shipment_assigned",
    internalMessage: "Driver assignment changed",
    shipmentId: input.shipmentId,
    createdAt: timestampMs,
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
    status: "in_transit",
    updatedAt: timestampMs,
  });
  await ctx.db.insert("shipmentEvents", {
    actorUserId: driverUserId,
    customerVisibleMessage: "Checkpoint completed",
    eventKind: "checkpoint_completed",
    internalMessage: "Driver completed checkpoint",
    shipmentId: input.shipmentId,
    createdAt: timestampMs,
  });

  return input.checkpointId;
}

export async function requireDriverShipmentAccess(
  ctx: QueryCtx | MutationCtx,
  driverUserId: Id<"users">,
  shipmentId: Id<"shipments">,
): Promise<ShipmentDoc> {
  const shipment = await ctx.db.get(shipmentId);

  if (shipment === null) {
    throw new Error("Shipment not found");
  }

  if (shipment.assignedDriverUserId !== driverUserId) {
    throw new Error("Shipment not assigned to driver");
  }

  return shipment;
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
