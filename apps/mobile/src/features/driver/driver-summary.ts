import type { ShipmentRiskLevel, ShipmentStatus } from "@starter/domain";
import { createShipmentStateSnapshot } from "@starter/telemetry";
import type { DriverShipmentSummary } from "./driver-types";

export type DriverVisualTone = "danger" | "info" | "neutral" | "primary" | "success" | "warning";

export type DriverShipmentSource = {
  readonly _id: string;
  readonly currentEta: number;
  readonly destinationName: string;
  readonly laneLabel: string;
  readonly referenceCode: string;
  readonly riskLevel: ShipmentRiskLevel;
  readonly status: ShipmentStatus;
};

export type DriverShiftMetrics = {
  readonly assigned: number;
  readonly atRisk: number;
  readonly delivered: number;
  readonly inTransit: number;
  readonly nextStopLabel: string;
};

export function shipmentDocToDriverSummary(shipment: DriverShipmentSource): DriverShipmentSummary {
  return {
    currentEta: shipment.currentEta,
    id: shipment._id,
    laneLabel: shipment.laneLabel,
    nextStopLabel: shipment.destinationName,
    referenceCode: shipment.referenceCode,
    riskLevel: shipment.riskLevel,
    status: shipment.status,
  };
}

export function createDriverShiftMetrics(
  shipments: readonly DriverShipmentSummary[],
): DriverShiftMetrics {
  const firstOpenShipment = shipments.find((shipment) => shipment.status !== "delivered");

  return {
    assigned: shipments.length,
    atRisk: shipments.filter(isDriverShipmentAtRisk).length,
    delivered: shipments.filter((shipment) => shipment.status === "delivered").length,
    inTransit: shipments.filter((shipment) => shipment.status === "in_transit").length,
    nextStopLabel: firstOpenShipment?.nextStopLabel ?? "No active stop",
  };
}

export function driverSummaryToSnapshot(
  shipment: DriverShipmentSummary,
): ReturnType<typeof createShipmentStateSnapshot> {
  return createShipmentStateSnapshot({
    checkpointCount: 0,
    exceptionCount: shipment.status === "exception" ? 1 : 0,
    referenceCode: shipment.referenceCode,
    riskLevel: shipment.riskLevel,
    routeCheckpointCount: 0,
    shipmentId: shipment.id,
    status: shipment.status,
  });
}

export function formatDriverLabel(value: string): string {
  return value
    .split("_")
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}

export function shipmentStatusTone(status: ShipmentStatus): DriverVisualTone {
  if (status === "delivered") {
    return "success";
  }
  if (status === "exception" || status === "delayed") {
    return "danger";
  }
  if (status === "in_transit" || status === "assigned") {
    return "primary";
  }
  if (status === "booked") {
    return "info";
  }
  return "neutral";
}

export function shipmentRiskTone(riskLevel: ShipmentRiskLevel): DriverVisualTone {
  if (riskLevel === "high") {
    return "danger";
  }
  if (riskLevel === "medium") {
    return "warning";
  }
  if (riskLevel === "low") {
    return "success";
  }
  return "neutral";
}

function isDriverShipmentAtRisk(shipment: DriverShipmentSummary): boolean {
  return (
    shipment.riskLevel === "medium" ||
    shipment.riskLevel === "high" ||
    shipment.status === "delayed" ||
    shipment.status === "exception"
  );
}
