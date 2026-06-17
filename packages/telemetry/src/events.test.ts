import { describe, expect, it } from "vitest";
import {
  recordAuthBootstrapCompleted,
  recordAuthBootstrapStarted,
  recordCheckpointCompleted,
  recordDriverAssignmentChanged,
  recordExceptionAcknowledged,
  recordExceptionReported,
  recordExceptionResolved,
  recordMutationFailed,
  recordProofOfDeliverySubmitted,
  recordRouteViewed,
  recordShipmentCreated,
  recordShipmentDetailViewed,
  recordShipmentListViewed,
  recordShipmentUpdated,
  recordUiErrorShown,
  telemetryEventNames,
  type TelemetryContext,
  type TelemetryEvent,
} from "./index.js";

const context: TelemetryContext = {
  appVersion: "0.0.0",
  environment: "local",
  gitSha: "local",
  operationName: "shipments.create",
  platform: "web",
  routeOrScreen: "app.shipments.index",
  sessionId: "session_00000000-0000-4000-8000-000000000000",
  startedAtMs: 1,
  traceId: "trace_00000000-0000-4000-8000-000000000000",
};

describe("typed telemetry event builders", () => {
  it("builds shipment events with safe operational fields", () => {
    const shipmentInput = {
      checkpointCount: 3,
      context,
      exceptionCount: 1,
      referenceCode: "SP-1003",
      riskLevel: "high",
      routeOrScreen: "app.shipments.detail",
      shipmentId: "shipment_123",
      source: "shipment-detail",
      status: "exception",
      timestampMs: 11,
    } as const;
    const events = [
      recordShipmentListViewed({ ...shipmentInput, source: "shipments-index" }),
      recordShipmentDetailViewed(shipmentInput),
      recordShipmentCreated({ ...shipmentInput, source: "shipment-form" }),
      recordShipmentUpdated(shipmentInput),
      recordDriverAssignmentChanged({ ...shipmentInput, source: "admin-shipment-detail" }),
      recordCheckpointCompleted({ ...shipmentInput, source: "driver-shipment-detail" }),
      recordExceptionReported({ ...shipmentInput, source: "driver-shipment-detail" }),
      recordExceptionAcknowledged({ ...shipmentInput, source: "admin-shipment-detail" }),
      recordExceptionResolved({ ...shipmentInput, source: "admin-shipment-detail" }),
      recordProofOfDeliverySubmitted({ ...shipmentInput, source: "driver-shipment-detail" }),
    ] satisfies readonly TelemetryEvent[];

    expect(telemetryEventNames).toEqual(
      expect.arrayContaining([
        "shipment.checkpoint.completed",
        "shipment.created",
        "shipment.detail.viewed",
        "shipment.driver_assignment.changed",
        "shipment.exception.acknowledged",
        "shipment.exception.reported",
        "shipment.exception.resolved",
        "shipment.list.viewed",
        "shipment.proof_of_delivery.submitted",
        "shipment.updated",
      ]),
    );
    expect(events.map((event) => event.name)).toEqual([
      "shipment.list.viewed",
      "shipment.detail.viewed",
      "shipment.created",
      "shipment.updated",
      "shipment.driver_assignment.changed",
      "shipment.checkpoint.completed",
      "shipment.exception.reported",
      "shipment.exception.acknowledged",
      "shipment.exception.resolved",
      "shipment.proof_of_delivery.submitted",
    ]);
    expect(events[0]?.attributes).toEqual({
      checkpointCount: 3,
      exceptionCount: 1,
      referenceCode: "SP-1003",
      riskLevel: "high",
      routeOrScreen: "app.shipments.detail",
      shipmentId: "shipment_123",
      source: "shipments-index",
      status: "exception",
    });
    expect(JSON.stringify(events)).not.toContain("Raw Address");
    expect(JSON.stringify(events)).not.toContain("internal note");
  });

  it("builds route, auth, list, mutation failure, and UI error events", () => {
    expect(
      recordRouteViewed({ context, routeOrScreen: "app.profile", timestampMs: 5 }),
    ).toMatchObject({
      attributes: { routeOrScreen: "app.profile" },
      name: "route.viewed",
    });
    expect(recordAuthBootstrapStarted({ context, timestampMs: 6 }).name).toBe(
      "auth.bootstrap.started",
    );
    expect(
      recordAuthBootstrapCompleted({
        context,
        internalUserId: "user_123",
        timestampMs: 7,
      }).attributes,
    ).toEqual({ internalUserId: "user_123" });
    expect(
      recordMutationFailed({
        code: "ownership_denied",
        context,
        mutationName: "shipments.archive",
        safeMessage: "Shipment not found",
        timestampMs: 9,
      }),
    ).toMatchObject({
      attributes: {
        code: "ownership_denied",
        mutationName: "shipments.archive",
        safeMessage: "Shipment not found",
      },
      name: "mutation.failed",
      status: "error",
    });
    expect(
      recordUiErrorShown({
        context,
        errorName: "Shipments unavailable",
        surface: "shipments-list",
        timestampMs: 10,
      }).attributes,
    ).toEqual({ errorName: "Shipments unavailable", surface: "shipments-list" });
  });
});
