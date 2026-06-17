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
  recordProjectArchived,
  recordProjectCreated,
  recordProjectListLoaded,
  recordProjectUpdated,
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
  operationName: "projects.create",
  platform: "web",
  routeOrScreen: "app.projects.index",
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

  it("builds project events with safe derived fields", () => {
    const created = recordProjectCreated({
      context,
      nameLength: 12,
      projectId: "project_123",
      source: "project-form",
      timestampMs: 2,
    });
    const updated = recordProjectUpdated({
      context,
      nameLength: 14,
      projectId: "project_123",
      source: "project-detail",
      timestampMs: 3,
    });
    const archived = recordProjectArchived({
      context,
      projectId: "project_123",
      source: "project-list",
      timestampMs: 4,
    });

    expect(created).toMatchObject({
      attributes: { nameLength: 12, projectId: "project_123", source: "project-form" },
      name: "project.created",
      status: "ok",
    });
    expect(updated.attributes).toEqual({
      nameLength: 14,
      projectId: "project_123",
      source: "project-detail",
    });
    expect(archived.attributes).toEqual({ projectId: "project_123", source: "project-list" });
    expect(JSON.stringify(created)).not.toContain("Project Apollo");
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
      recordProjectListLoaded({
        context,
        projectCount: 2,
        source: "projects-index",
        timestampMs: 8,
      }).attributes,
    ).toEqual({ projectCount: 2, source: "projects-index" });
    expect(
      recordMutationFailed({
        code: "ownership_denied",
        context,
        mutationName: "projects.archive",
        safeMessage: "Project not found",
        timestampMs: 9,
      }),
    ).toMatchObject({
      attributes: {
        code: "ownership_denied",
        mutationName: "projects.archive",
        safeMessage: "Project not found",
      },
      name: "mutation.failed",
      status: "error",
    });
    expect(
      recordUiErrorShown({
        context,
        errorName: "Projects unavailable",
        surface: "project-list",
        timestampMs: 10,
      }).attributes,
    ).toEqual({ errorName: "Projects unavailable", surface: "project-list" });
  });
});
