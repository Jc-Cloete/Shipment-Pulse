import { toSafeErrorMessage } from "@starter/core";
import { createShipmentStateSnapshot } from "@starter/telemetry";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  type AdminOperationsResult,
  type ShipmentDoc,
  type ShipmentExceptionDoc,
  type ShipmentId,
  type UserId,
  webApi,
} from "../../../convex/api.js";
import {
  AdminOperationsBoard,
  type AdminDriverOption,
  type AdminExceptionItem,
  type AdminOperationsView,
  type AdminShipmentSummary,
} from "../../../features/admin-operations/index.js";
import { useWebTelemetry } from "../../../telemetry/web-telemetry.js";

const routeOrScreen = "/app/admin/operations";

export function AdminOperationsRoute(): ReactNode {
  const telemetry = useWebTelemetry();
  const result = useQuery(webApi.shipments.adminOperations, {});
  const assignDriver = useMutation(webApi.shipments.assignDriver);
  const [pendingAssignmentShipmentId, setPendingAssignmentShipmentId] = useState<string>();
  const [actionMessage, setActionMessage] = useState<string>();
  const operations = useMemo(() => {
    return result === undefined ? emptyOperationsView : adminOperationsResultToView(result);
  }, [result]);
  const driverOptions = useMemo(() => driverOptionsFromOperations(operations), [operations]);
  const state =
    result === undefined ? "loading" : operations.shipments.length === 0 ? "empty" : "ready";

  useEffect(() => {
    telemetry.recordEvent({
      attributes: { routeOrScreen },
      name: "route.viewed",
      operationName: "shipments.adminOperations",
      routeOrScreen,
    });
  }, [telemetry]);

  return (
    <AdminOperationsBoard
      actionMessage={actionMessage}
      driverOptions={driverOptions}
      onAssignShipment={async (shipmentId, driverUserId) => {
        const shipment = operations.shipments.find((candidate) => candidate.id === shipmentId);
        setPendingAssignmentShipmentId(shipmentId);
        setActionMessage(undefined);

        try {
          await assignDriver({
            driverUserId: driverUserId as UserId,
            shipmentId: shipmentId as ShipmentId,
          });
          const driverName =
            driverOptions.find((driver) => driver.userId === driverUserId)?.displayName ??
            "selected driver";
          telemetry.recordEvent({
            attributes: {
              driverUserId,
              shipmentId,
              source: "admin-operations",
            },
            name: "shipment.driver_assignment.changed",
            operationName: "shipments.assignDriver",
            routeOrScreen,
            snapshots:
              shipment === undefined
                ? []
                : [
                    adminShipmentSummaryToSnapshot({
                      ...shipment,
                      assignedDriverUserId: driverUserId,
                    }),
                  ],
          });
          setActionMessage(`Assigned to ${driverName}.`);
        } catch (error) {
          setActionMessage(toSafeErrorMessage(error));
        } finally {
          setPendingAssignmentShipmentId(undefined);
        }
      }}
      operations={operations}
      pendingAssignmentShipmentId={pendingAssignmentShipmentId}
      state={state}
    />
  );
}

const emptyOperationsView: AdminOperationsView = {
  driverWorkload: [],
  exceptions: [],
  shipments: [],
};

function adminOperationsResultToView(result: AdminOperationsResult): AdminOperationsView {
  return {
    driverWorkload: result.driverWorkload.map((workload, index) => ({
      activeShipmentCount: workload.activeShipmentCount,
      displayName: driverDisplayName(workload.driverUserId, index),
      userId: workload.driverUserId,
    })),
    exceptions: result.exceptions.map((exception) =>
      exceptionDocToAdminException(exception, result.shipments),
    ),
    shipments: result.shipments.map(shipmentDocToAdminSummary),
  };
}

function driverOptionsFromOperations(
  operations: AdminOperationsView,
): readonly AdminDriverOption[] {
  const workloads = operations.driverWorkload;

  if (workloads.length > 0) {
    return workloads.map((workload) => ({
      displayName: workload.displayName,
      userId: workload.userId,
    }));
  }

  return operations.shipments
    .flatMap((shipment) =>
      shipment.assignedDriverUserId === undefined ? [] : [shipment.assignedDriverUserId],
    )
    .filter(
      (driverUserId, index, allDriverUserIds) => allDriverUserIds.indexOf(driverUserId) === index,
    )
    .map((driverUserId, index) => ({
      displayName: driverDisplayName(driverUserId, index),
      userId: driverUserId,
    }));
}

function shipmentDocToAdminSummary(shipment: ShipmentDoc): AdminShipmentSummary {
  return {
    ...(shipment.assignedDriverUserId === undefined
      ? {}
      : { assignedDriverUserId: shipment.assignedDriverUserId }),
    currentEta: shipment.currentEta,
    destinationName: shipment.destinationName,
    id: shipment._id,
    laneLabel: shipment.laneLabel,
    originName: shipment.originName,
    referenceCode: shipment.referenceCode,
    riskLevel: shipment.riskLevel,
    riskReason: shipment.riskReason,
    routePreview: routePreviewForShipment(shipment),
    status: shipment.status,
    updatedAt: shipment.updatedAt,
  };
}

function exceptionDocToAdminException(
  exception: ShipmentExceptionDoc,
  shipments: readonly ShipmentDoc[],
): AdminExceptionItem {
  const shipment = shipments.find((candidate) => candidate._id === exception.shipmentId);

  return {
    createdAt: exception.createdAt,
    description: exception.description,
    id: exception._id,
    kind: exception.kind,
    referenceCode: shipment?.referenceCode ?? "Unknown shipment",
    riskLevel: shipment?.riskLevel ?? "none",
    severity: exception.severity,
    shipmentId: exception.shipmentId,
    status: exception.status,
  };
}

function routePreviewForShipment(shipment: ShipmentDoc): AdminShipmentSummary["routePreview"] {
  const offset = coordinateOffset(shipment.referenceCode);

  return [
    {
      coordinates: { latitude: -33.9189 + offset, longitude: 18.4233 + offset },
      label: shipment.originName,
      status: shipment.status === "draft" || shipment.status === "booked" ? "pending" : "completed",
    },
    {
      coordinates: { latitude: -33.9321 + offset, longitude: 18.8602 + offset },
      label: shipment.destinationName,
      status:
        shipment.status === "delivered"
          ? "completed"
          : shipment.status === "exception"
            ? "missed"
            : "pending",
    },
  ];
}

function coordinateOffset(referenceCode: string): number {
  let total = 0;

  for (let index = 0; index < referenceCode.length; index += 1) {
    total += referenceCode.charCodeAt(index);
  }

  return (total % 25) / 1000;
}

function driverDisplayName(driverUserId: string, index: number): string {
  return index === 0 ? "Maya Driver" : `Driver ${driverUserId.slice(-6)}`;
}

function adminShipmentSummaryToSnapshot(
  shipment: AdminShipmentSummary,
): ReturnType<typeof createShipmentStateSnapshot> {
  return createShipmentStateSnapshot({
    checkpointCount: shipment.routePreview.length,
    exceptionCount: shipment.status === "exception" ? 1 : 0,
    referenceCode: shipment.referenceCode,
    riskLevel: shipment.riskLevel,
    routeCheckpointCount: shipment.routePreview.length,
    shipmentId: shipment.id,
    status: shipment.status,
  });
}
