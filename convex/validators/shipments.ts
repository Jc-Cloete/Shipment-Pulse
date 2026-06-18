import { v } from "convex/values";

export const shipmentStatusValidator = v.union(
  v.literal("draft"),
  v.literal("booked"),
  v.literal("assigned"),
  v.literal("in_transit"),
  v.literal("delayed"),
  v.literal("exception"),
  v.literal("delivered"),
  v.literal("archived"),
);

export const shipmentPriorityValidator = v.union(
  v.literal("standard"),
  v.literal("expedited"),
  v.literal("critical"),
);

export const shipmentExceptionKindValidator = v.union(
  v.literal("traffic_delay"),
  v.literal("address_issue"),
  v.literal("customer_unavailable"),
  v.literal("customs_hold"),
  v.literal("temperature_alert"),
  v.literal("vehicle_issue"),
  v.literal("proof_of_delivery_issue"),
);

export const shipmentExceptionSeverityValidator = v.union(
  v.literal("low"),
  v.literal("medium"),
  v.literal("high"),
);

export const shipmentIdArgsValidator = {
  shipmentId: v.id("shipments"),
};

const shipmentCoordinateValidator = v.object({
  latitude: v.number(),
  longitude: v.number(),
});

const shipmentGeocodedPlaceValidator = v.object({
  coordinates: shipmentCoordinateValidator,
  label: v.string(),
  provider: v.string(),
  providerPlaceId: v.optional(v.string()),
});

const shipmentRouteCheckpointValidator = v.object({
  coordinates: shipmentCoordinateValidator,
  label: v.string(),
});

const shipmentRoutePlanValidator = v.union(
  v.object({
    checkpoints: v.array(shipmentRouteCheckpointValidator),
    distanceMeters: v.number(),
    durationSeconds: v.number(),
    geometry: v.array(shipmentCoordinateValidator),
    provider: v.string(),
    status: v.literal("established"),
  }),
  v.object({
    provider: v.string(),
    reason: v.string(),
    status: v.literal("unavailable"),
  }),
);

export const shipmentPaginationArgsValidator = {
  cursor: v.optional(v.string()),
  numItems: v.number(),
};

export const createShipmentArgsValidator = {
  contactReference: v.optional(v.string()),
  currentEta: v.number(),
  deliveryWindowEnd: v.number(),
  deliveryWindowStart: v.number(),
  destinationPlace: v.optional(shipmentGeocodedPlaceValidator),
  destinationName: v.string(),
  laneLabel: v.string(),
  originPlace: v.optional(shipmentGeocodedPlaceValidator),
  originName: v.string(),
  plannedPickupWindowEnd: v.number(),
  plannedPickupWindowStart: v.number(),
  priority: shipmentPriorityValidator,
  routePlan: v.optional(shipmentRoutePlanValidator),
};

export const updateShipmentMetadataArgsValidator = {
  contactReference: v.optional(v.string()),
  currentEta: v.optional(v.number()),
  deliveryWindowEnd: v.optional(v.number()),
  deliveryWindowStart: v.optional(v.number()),
  destinationName: v.optional(v.string()),
  laneLabel: v.optional(v.string()),
  originName: v.optional(v.string()),
  plannedPickupWindowEnd: v.optional(v.number()),
  plannedPickupWindowStart: v.optional(v.number()),
  priority: v.optional(shipmentPriorityValidator),
  shipmentId: v.id("shipments"),
};

export const assignShipmentDriverArgsValidator = {
  driverUserId: v.id("users"),
  shipmentId: v.id("shipments"),
};

export const completeShipmentCheckpointArgsValidator = {
  checkpointId: v.id("shipmentCheckpoints"),
  shipmentId: v.id("shipments"),
};

export const reportShipmentExceptionArgsValidator = {
  description: v.string(),
  kind: shipmentExceptionKindValidator,
  severity: shipmentExceptionSeverityValidator,
  shipmentId: v.id("shipments"),
};

export const exceptionActionArgsValidator = {
  exceptionId: v.id("shipmentExceptions"),
  shipmentId: v.id("shipments"),
};

export const resolveShipmentExceptionArgsValidator = {
  exceptionId: v.id("shipmentExceptions"),
  resolutionNote: v.string(),
  shipmentId: v.id("shipments"),
};

export const addInternalNoteArgsValidator = {
  internalMessage: v.string(),
  shipmentId: v.id("shipments"),
};

export const adjustEtaAndCustomerStatusArgsValidator = {
  currentEta: v.number(),
  customerVisibleMessage: v.optional(v.string()),
  shipmentId: v.id("shipments"),
  status: shipmentStatusValidator,
};

export const submitProofOfDeliveryArgsValidator = {
  confirmationType: v.union(v.literal("signature_on_file"), v.literal("photo_confirmed")),
  recipientName: v.string(),
  shipmentId: v.id("shipments"),
};

export function validateShipmentPageSize(numItems: number): number {
  if (!Number.isInteger(numItems) || numItems < 1 || numItems > 50) {
    throw new Error("Page size must be between 1 and 50");
  }

  return numItems;
}

export function normalizeShipmentLabel(value: string, label: string, maxLength = 120): string {
  const normalizedValue = value.trim();

  if (normalizedValue.length === 0) {
    throw new Error(`${label} is required`);
  }

  if (normalizedValue.length > maxLength) {
    throw new Error(`${label} must be ${String(maxLength)} characters or less`);
  }

  return normalizedValue;
}
