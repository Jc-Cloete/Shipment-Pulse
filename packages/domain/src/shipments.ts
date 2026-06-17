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

export const shipmentCreateFormSchema = z.object({
  contactReference: z.string().trim().max(80).optional(),
  deliveryWindowEnd: z.iso.datetime(),
  deliveryWindowStart: z.iso.datetime(),
  destinationName: z.string().trim().min(2).max(120),
  originName: z.string().trim().min(2).max(120),
  priority: z.enum(shipmentPriorities),
});

export type ShipmentCreateFormValues = z.infer<typeof shipmentCreateFormSchema>;
