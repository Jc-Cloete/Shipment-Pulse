export type SafeShipmentStateSnapshot = {
  readonly checkpointCount: number;
  readonly exceptionCount: number;
  readonly referenceCode: string;
  readonly riskLevel: "none" | "low" | "medium" | "high";
  readonly routeCheckpointCount: number;
  readonly shipmentId: string;
  readonly status:
    | "draft"
    | "booked"
    | "assigned"
    | "in_transit"
    | "delayed"
    | "exception"
    | "delivered"
    | "archived";
};

export type SafeStateSnapshot = SafeShipmentStateSnapshot;

export function createShipmentStateSnapshot(
  input: SafeShipmentStateSnapshot,
): SafeShipmentStateSnapshot {
  return Object.freeze({ ...input });
}
