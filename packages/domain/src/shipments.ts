import { z } from "zod";

export const shipmentStatuses = [
  "draft",
  "booked",
  "assigned",
  "in_transit",
  "delayed",
  "exception",
  "delivered",
  "archived",
] as const;

export type ShipmentStatus = (typeof shipmentStatuses)[number];

export const shipmentPriorities = ["standard", "expedited", "critical"] as const;
export type ShipmentPriority = (typeof shipmentPriorities)[number];

export const shipmentRiskLevels = ["none", "low", "medium", "high"] as const;
export type ShipmentRiskLevel = (typeof shipmentRiskLevels)[number];

export const shipmentCheckpointStatuses = ["pending", "arrived", "completed", "missed"] as const;
export type ShipmentCheckpointStatus = (typeof shipmentCheckpointStatuses)[number];

export const shipmentExceptionSeverities = ["low", "medium", "high"] as const;
export type ShipmentExceptionSeverity = (typeof shipmentExceptionSeverities)[number];

export const shipmentExceptionStatuses = ["open", "acknowledged", "resolved"] as const;
export type ShipmentExceptionStatus = (typeof shipmentExceptionStatuses)[number];

export const shipmentExceptionKinds = [
  "traffic_delay",
  "address_issue",
  "customer_unavailable",
  "customs_hold",
  "temperature_alert",
  "vehicle_issue",
  "proof_of_delivery_issue",
] as const;
export type ShipmentExceptionKind = (typeof shipmentExceptionKinds)[number];

export const shipmentEventKinds = [
  "shipment_created",
  "shipment_assigned",
  "checkpoint_completed",
  "exception_reported",
  "exception_acknowledged",
  "exception_resolved",
  "eta_adjusted",
  "status_updated",
  "internal_note_added",
  "proof_of_delivery_submitted",
] as const;
export type ShipmentEventKind = (typeof shipmentEventKinds)[number];

export const shipmentCoordinateSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export type ShipmentCoordinate = z.infer<typeof shipmentCoordinateSchema>;

export const shipmentGeocodedPlaceSchema = z.object({
  coordinates: shipmentCoordinateSchema,
  label: z.string().trim().min(2).max(240),
  provider: z.string().trim().min(2).max(40),
  providerPlaceId: z.string().trim().min(1).max(160).optional(),
});

export type ShipmentGeocodedPlace = z.infer<typeof shipmentGeocodedPlaceSchema>;

export const shipmentRouteCheckpointSchema = z.object({
  coordinates: shipmentCoordinateSchema,
  label: z.string().trim().min(2).max(160),
});

export type ShipmentRouteCheckpoint = z.infer<typeof shipmentRouteCheckpointSchema>;

export const shipmentEstablishedRoutePlanSchema = z.object({
  checkpoints: z.array(shipmentRouteCheckpointSchema).min(2).max(12),
  distanceMeters: z.number().nonnegative(),
  durationSeconds: z.number().nonnegative(),
  geometry: z.array(shipmentCoordinateSchema).min(2),
  provider: z.string().trim().min(2).max(40),
  status: z.literal("established"),
});

export type ShipmentEstablishedRoutePlan = z.infer<typeof shipmentEstablishedRoutePlanSchema>;

export const shipmentUnavailableRoutePlanSchema = z.object({
  provider: z.string().trim().min(2).max(40),
  reason: z.string().trim().min(2).max(240),
  status: z.literal("unavailable"),
});

export type ShipmentUnavailableRoutePlan = z.infer<typeof shipmentUnavailableRoutePlanSchema>;

export const shipmentRoutePlanSchema = z.discriminatedUnion("status", [
  shipmentEstablishedRoutePlanSchema,
  shipmentUnavailableRoutePlanSchema,
]);

export type ShipmentRoutePlan = z.infer<typeof shipmentRoutePlanSchema>;

export const shipmentCreateFormSchema = z.object({
  contactReference: z.string().trim().max(80).optional(),
  deliveryWindowEnd: z.iso.datetime(),
  deliveryWindowStart: z.iso.datetime(),
  destinationName: z.string().trim().min(2).max(120),
  destinationPlace: shipmentGeocodedPlaceSchema.optional(),
  originName: z.string().trim().min(2).max(120),
  originPlace: shipmentGeocodedPlaceSchema.optional(),
  priority: z.enum(shipmentPriorities),
  routePlan: shipmentRoutePlanSchema.optional(),
});

export type ShipmentCreateFormValues = z.infer<typeof shipmentCreateFormSchema>;
