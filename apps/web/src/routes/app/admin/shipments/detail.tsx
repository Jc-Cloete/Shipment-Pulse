import { toSafeErrorMessage } from "@starter/core";
import { createShipmentStateSnapshot } from "@starter/telemetry";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  type ShipmentDetail,
  type ShipmentDoc,
  type ShipmentExceptionDoc,
  type ShipmentId,
  type UserId,
  webApi,
} from "../../../../convex/api.js";
import {
  AdminShipmentConsole,
  type AdminExceptionItem,
  type AdminPendingAction,
  type AdminShipmentDetailView,
} from "../../../../features/admin-operations/index.js";
import { useWebTelemetry } from "../../../../telemetry/web-telemetry.js";
import { shipmentRouteGeometryForMap } from "../../shipment-route-map-geometry.js";
import { checkpointDocsToRoutePreview } from "../../shipment-route-preview.js";

const internalNoteAddedMessage = "Internal note added.";

export function AdminShipmentDetailRoute(): ReactNode {
  const telemetry = useWebTelemetry();
  const params = useParams({ strict: false });
  const shipmentId = params["shipmentId"] as ShipmentId;
  const routeOrScreen = `/app/admin/shipments/${shipmentId}`;
  const navigate = useNavigate();
  const detail = useQuery(webApi.shipments.adminGet, { shipmentId });
  const operations = useQuery(webApi.shipments.adminOperations, {});
  const assignDriver = useMutation(webApi.shipments.assignDriver);
  const acknowledgeException = useMutation(webApi.shipments.acknowledgeException);
  const resolveException = useMutation(webApi.shipments.resolveException);
  const addInternalNote = useMutation(webApi.shipments.addInternalNote);
  const adjustEtaAndCustomerStatus = useMutation(webApi.shipments.adjustEtaAndCustomerStatus);
  const [pendingAction, setPendingAction] = useState<AdminPendingAction>();
  const [actionMessage, setActionMessage] = useState<string>();
  const adminDetail = useMemo(() => {
    return detail === undefined || detail === null ? detail : shipmentDetailToAdminDetail(detail);
  }, [detail]);
  const driverOptions = useMemo(() => {
    return operations === undefined
      ? []
      : operations.driverWorkload.map((workload, index) => ({
          displayName: driverDisplayName(workload.driverUserId, index),
          userId: workload.driverUserId,
        }));
  }, [operations]);
  const state = detail === undefined ? "loading" : adminDetail === null ? "empty" : "ready";

  useEffect(() => {
    telemetry.recordEvent({
      attributes: { routeOrScreen, shipmentId },
      name: "route.viewed",
      operationName: "shipments.adminDetail",
      routeOrScreen,
    });
  }, [routeOrScreen, shipmentId, telemetry]);

  useEffect(() => {
    if (adminDetail === undefined || adminDetail === null) {
      return;
    }

    telemetry.recordEvent({
      attributes: {
        referenceCode: adminDetail.referenceCode,
        riskLevel: adminDetail.riskLevel,
        shipmentId,
        source: "admin-detail",
        status: adminDetail.status,
      },
      name: "shipment.detail.viewed",
      operationName: "shipments.adminGet",
      routeOrScreen,
      snapshots: [adminDetailToSnapshot(adminDetail)],
    });
  }, [adminDetail, routeOrScreen, shipmentId, telemetry]);

  return (
    <AdminShipmentConsole
      actionMessage={actionMessage}
      detail={adminDetail ?? null}
      driverOptions={driverOptions}
      internalNoteSaved={actionMessage === internalNoteAddedMessage}
      onAcknowledgeException={async (exceptionId) => {
        await runAction("acknowledge", async () => {
          await acknowledgeException({
            exceptionId: exceptionId as ShipmentExceptionDoc["_id"],
            shipmentId,
          });
          telemetry.recordEvent({
            attributes: { exceptionId, shipmentId, source: "admin-detail" },
            name: "shipment.exception.acknowledged",
            operationName: "shipments.acknowledgeException",
            routeOrScreen,
          });
          setActionMessage("Exception acknowledged.");
        });
      }}
      onAddInternalNote={async (internalMessage) => {
        await runAction("note", async () => {
          await addInternalNote({ internalMessage, shipmentId });
          telemetry.recordEvent({
            attributes: {
              internalMessageLength: internalMessage.length,
              shipmentId,
              source: "admin-detail",
            },
            name: "shipment.updated",
            operationName: "shipments.addInternalNote",
            routeOrScreen,
          });
          setActionMessage(internalNoteAddedMessage);
        });
      }}
      onAdjustEtaAndStatus={async (values) => {
        await runAction("eta", async () => {
          await adjustEtaAndCustomerStatus({
            currentEta: Date.parse(values.currentEta),
            ...(values.customerVisibleMessage === undefined
              ? {}
              : { customerVisibleMessage: values.customerVisibleMessage }),
            shipmentId,
            status: values.status,
          });
          telemetry.recordEvent({
            attributes: { shipmentId, source: "admin-detail", status: values.status },
            name: "shipment.updated",
            operationName: "shipments.adjustEtaAndCustomerStatus",
            routeOrScreen,
            snapshots:
              adminDetail === undefined || adminDetail === null
                ? []
                : [adminDetailToSnapshot({ ...adminDetail, status: values.status })],
          });
          setActionMessage("Customer status updated.");
        });
      }}
      onAssignDriver={async (driverUserId) => {
        await runAction("assign", async () => {
          await assignDriver({ driverUserId: driverUserId as UserId, shipmentId });
          const driverName =
            driverOptions.find((driver) => driver.userId === driverUserId)?.displayName ??
            "selected driver";
          telemetry.recordEvent({
            attributes: { driverUserId, shipmentId, source: "admin-detail" },
            name: "shipment.driver_assignment.changed",
            operationName: "shipments.assignDriver",
            routeOrScreen,
            snapshots:
              adminDetail === undefined || adminDetail === null
                ? []
                : [adminDetailToSnapshot({ ...adminDetail, assignedDriverUserId: driverUserId })],
          });
          setActionMessage(`Assigned to ${driverName}.`);
        });
      }}
      onBack={() => {
        void navigate({ to: "/app/admin/operations" });
      }}
      onResolveException={async (exceptionId, values) => {
        await runAction("resolve", async () => {
          await resolveException({
            exceptionId: exceptionId as ShipmentExceptionDoc["_id"],
            resolutionNote: values.internalNote,
            shipmentId,
          });

          if (
            values.customerVisibleUpdate !== undefined &&
            adminDetail !== null &&
            adminDetail !== undefined
          ) {
            await adjustEtaAndCustomerStatus({
              currentEta: adminDetail.currentEta,
              customerVisibleMessage: values.customerVisibleUpdate,
              shipmentId,
              status: adminDetail.status,
            });
          }

          telemetry.recordEvent({
            attributes: {
              customerVisibleUpdateLength: values.customerVisibleUpdate?.length ?? 0,
              exceptionId,
              internalNoteLength: values.internalNote.length,
              shipmentId,
              source: "admin-detail",
            },
            name: "shipment.exception.resolved",
            operationName: "shipments.resolveException",
            routeOrScreen,
          });
          setActionMessage("Exception resolved.");
        });
      }}
      pendingAction={pendingAction}
      state={state}
    />
  );

  async function runAction(
    action: AdminPendingAction,
    callback: () => Promise<void>,
  ): Promise<void> {
    setPendingAction(action);
    setActionMessage(undefined);

    try {
      await callback();
    } catch (error) {
      setActionMessage(toSafeErrorMessage(error));
    } finally {
      setPendingAction(undefined);
    }
  }
}

function shipmentDetailToAdminDetail(detail: ShipmentDetail): AdminShipmentDetailView {
  const routeGeometry = shipmentRouteGeometryForMap(detail.routeGeometry);

  return {
    ...(detail.shipment.assignedDriverUserId === undefined
      ? {}
      : { assignedDriverUserId: detail.shipment.assignedDriverUserId }),
    currentEta: detail.shipment.currentEta,
    destinationName: detail.shipment.destinationName,
    events: detail.events.flatMap(shipmentEventToTimelineEvents),
    exceptions: detail.exceptions.map((exception) =>
      exceptionDocToAdminException(exception, detail.shipment),
    ),
    id: detail.shipment._id,
    laneLabel: detail.shipment.laneLabel,
    originName: detail.shipment.originName,
    priority: detail.shipment.priority,
    referenceCode: detail.shipment.referenceCode,
    riskLevel: detail.shipment.riskLevel,
    riskReason: detail.shipment.riskReason,
    ...(routeGeometry === undefined ? {} : { routeGeometry }),
    routePreview: checkpointDocsToRoutePreview(detail.checkpoints),
    routeStatus: detail.shipment.routeStatus,
    routeUnavailableReason: detail.shipment.routeFailureReason,
    status: detail.shipment.status,
    updatedAt: detail.shipment.updatedAt,
  };
}

function shipmentEventToTimelineEvents(
  event: ShipmentDetail["events"][number],
): AdminShipmentDetailView["events"] {
  const customerEvent =
    event.customerVisibleMessage === undefined
      ? []
      : [
          {
            createdAt: event.createdAt,
            description: event.customerVisibleMessage,
            label: shipmentEventLabel(event.eventKind),
            visibility: "customer" as const,
          },
        ];
  const internalEvent =
    event.internalMessage === undefined
      ? []
      : [
          {
            createdAt: event.createdAt,
            description: event.internalMessage,
            label: shipmentEventLabel(event.eventKind),
            visibility: "internal" as const,
          },
        ];

  return [...customerEvent, ...internalEvent];
}

function exceptionDocToAdminException(
  exception: ShipmentExceptionDoc,
  shipment: ShipmentDoc,
): AdminExceptionItem {
  return {
    createdAt: exception.createdAt,
    description: exception.description,
    id: exception._id,
    kind: exception.kind,
    referenceCode: shipment.referenceCode,
    riskLevel: shipment.riskLevel,
    severity: exception.severity,
    shipmentId: exception.shipmentId,
    status: exception.status,
  };
}

function shipmentEventLabel(eventKind: ShipmentDetail["events"][number]["eventKind"]): string {
  return eventKind
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function driverDisplayName(driverUserId: string, index: number): string {
  return index === 0 ? "Maya Driver" : `Driver ${driverUserId.slice(-6)}`;
}

function adminDetailToSnapshot(
  detail: AdminShipmentDetailView,
): ReturnType<typeof createShipmentStateSnapshot> {
  return createShipmentStateSnapshot({
    checkpointCount: detail.routePreview.length,
    exceptionCount: detail.exceptions.length,
    referenceCode: detail.referenceCode,
    riskLevel: detail.riskLevel,
    routeCheckpointCount: detail.routePreview.length,
    shipmentId: detail.id,
    status: detail.status,
  });
}
