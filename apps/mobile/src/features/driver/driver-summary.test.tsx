import {
  createDriverShiftMetrics,
  driverSummaryToSnapshot,
  shipmentDocToDriverSummary,
} from "./driver-summary";

describe("driver summary helpers", () => {
  it("maps Convex shipment fields into the driver summary view model", () => {
    expect(shipmentDocToDriverSummary(sourceShipment)).toEqual({
      currentEta: Date.UTC(2026, 0, 15, 12),
      id: "shipment-1",
      laneLabel: "Cape Town Depot to Stellenbosch Store",
      nextStopLabel: "Stellenbosch Store",
      referenceCode: "SP-DEMO-1001",
      riskLevel: "medium",
      status: "in_transit",
    });
  });

  it("derives driver shift metrics for the home and today list surfaces", () => {
    const metrics = createDriverShiftMetrics([
      shipmentDocToDriverSummary(sourceShipment),
      {
        currentEta: Date.UTC(2026, 0, 15, 16),
        id: "shipment-2",
        laneLabel: "Cape Town Depot to Paarl DC",
        nextStopLabel: "Paarl DC",
        referenceCode: "SP-DEMO-1002",
        riskLevel: "high",
        status: "exception",
      },
      {
        currentEta: Date.UTC(2026, 0, 15, 9),
        id: "shipment-3",
        laneLabel: "Cape Town Depot to Sea Point",
        nextStopLabel: "Sea Point",
        referenceCode: "SP-DEMO-1003",
        riskLevel: "low",
        status: "delivered",
      },
    ]);

    expect(metrics).toEqual({
      assigned: 3,
      atRisk: 2,
      delivered: 1,
      inTransit: 1,
      nextStopLabel: "Stellenbosch Store",
    });
  });

  it("builds safe shipment snapshots without raw addresses or notes", () => {
    const snapshot = driverSummaryToSnapshot(shipmentDocToDriverSummary(sourceShipment));

    expect(snapshot).toMatchObject({
      checkpointCount: 0,
      exceptionCount: 0,
      referenceCode: "SP-DEMO-1001",
      riskLevel: "medium",
      routeCheckpointCount: 0,
      shipmentId: "shipment-1",
      status: "in_transit",
    });
  });
});

const sourceShipment = {
  _id: "shipment-1",
  currentEta: Date.UTC(2026, 0, 15, 12),
  destinationName: "Stellenbosch Store",
  laneLabel: "Cape Town Depot to Stellenbosch Store",
  referenceCode: "SP-DEMO-1001",
  riskLevel: "medium",
  status: "in_transit",
} as const;
