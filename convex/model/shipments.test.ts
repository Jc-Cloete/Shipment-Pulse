import { describe, expect, it } from "vitest";
import {
  deriveDriverAssignmentWorkload,
  deriveExceptionCounts,
  deriveShipmentOperationalState,
} from "./shipments.js";

describe("shipment model derived state", () => {
  it("derives high risk from an open high severity exception", () => {
    const result = deriveShipmentOperationalState({
      checkpoints: [
        {
          plannedTime: 1_704_067_200_000,
          status: "completed",
        },
      ],
      deliveryWindowEnd: 1_704_153_600_000,
      exceptions: [
        {
          severity: "high",
          status: "open",
        },
      ],
      nowMs: 1_704_067_200_000,
      proofOfDelivery: null,
      status: "in_transit",
    });

    expect(result).toMatchObject({
      riskLevel: "high",
      riskReason: "High severity exception is open",
    });
  });

  it("derives no active risk for delivered shipments with proof of delivery", () => {
    const result = deriveShipmentOperationalState({
      checkpoints: [
        {
          plannedTime: 1_704_067_200_000,
          status: "completed",
        },
      ],
      deliveryWindowEnd: 1_704_153_600_000,
      exceptions: [],
      nowMs: 1_704_067_200_000,
      proofOfDelivery: { receivedAt: 1_704_067_200_000 },
      status: "delivered",
    });

    expect(result).toMatchObject({
      riskLevel: "none",
      riskReason: "Delivered with proof of delivery",
    });
  });

  it("counts exceptions by status and severity", () => {
    expect(
      deriveExceptionCounts([
        { severity: "high", status: "open" },
        { severity: "medium", status: "open" },
        { severity: "high", status: "resolved" },
      ]),
    ).toEqual({
      bySeverity: { high: 2, low: 0, medium: 1 },
      byStatus: { acknowledged: 0, open: 2, resolved: 1 },
      open: 2,
      total: 3,
    });
  });

  it("derives driver assignment workload", () => {
    expect(
      deriveDriverAssignmentWorkload([
        { assignedDriverUserId: "driver-1", status: "assigned" },
        { assignedDriverUserId: "driver-1", status: "in_transit" },
        { assignedDriverUserId: "driver-2", status: "delivered" },
        { assignedDriverUserId: undefined, status: "booked" },
      ]),
    ).toEqual([
      { activeShipmentCount: 2, driverUserId: "driver-1" },
      { activeShipmentCount: 0, driverUserId: "driver-2" },
    ]);
  });
});
