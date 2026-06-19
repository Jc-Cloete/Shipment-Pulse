import { toSafeErrorMessage } from "@starter/core";
import { createShipmentStateSnapshot } from "@starter/telemetry";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  type ShipmentDetail,
  type ShipmentDoc,
  type ShipmentId,
  webApi,
} from "../../../convex/api.js";
import {
  CustomerShipmentDetail,
  type CustomerShipmentDetailView,
  type ShipmentTimelineEvent,
} from "../../../features/shipments/index.js";
import { useWebTelemetry } from "../../../telemetry/web-telemetry.js";
import { shipmentRouteGeometryForMap } from "../shipment-route-map-geometry.js";
import { checkpointDocsToRoutePreview } from "../shipment-route-preview.js";

export function ShipmentDetailRoute(): ReactNode {
  const telemetry = useWebTelemetry();
  const params = useParams({ strict: false });
  const shipmentId = params["shipmentId"] as ShipmentId;
  const routeOrScreen = `/app/shipments/${shipmentId}`;
  const navigate = useNavigate();
  const detail = useQuery(webApi.shipments.customerGet, { shipmentId });
  const archiveOrCancelShipment = useMutation(webApi.shipments.archiveOrCancel);
  const [pendingArchiveOrCancel, setPendingArchiveOrCancel] = useState(false);
  const [actionError, setActionError] = useState<string>();
  const customerDetail = useMemo(() => {
    return detail === undefined || detail === null
      ? detail
      : shipmentDetailToCustomerDetail(detail);
  }, [detail]);
  const state = detail === undefined ? "loading" : customerDetail === null ? "empty" : "ready";

  useEffect(() => {
    telemetry.recordEvent({
      attributes: { routeOrScreen, shipmentId },
      name: "route.viewed",
      operationName: "shipments.customerDetail",
      routeOrScreen,
    });
  }, [routeOrScreen, shipmentId, telemetry]);

  useEffect(() => {
    if (customerDetail === undefined || customerDetail === null) {
      return;
    }

    telemetry.recordEvent({
      attributes: {
        referenceCode: customerDetail.referenceCode,
        riskLevel: customerDetail.riskLevel,
        shipmentId,
        source: "customer-detail",
        status: customerDetail.status,
      },
      name: "shipment.detail.viewed",
      operationName: "shipments.customerGet",
      routeOrScreen,
      snapshots: [customerDetailToSnapshot(customerDetail)],
    });
  }, [customerDetail, routeOrScreen, shipmentId, telemetry]);

  return (
    <CustomerShipmentDetail
      actionError={actionError}
      detail={customerDetail ?? null}
      onArchiveOrCancel={async () => {
        setPendingArchiveOrCancel(true);
        setActionError(undefined);

        try {
          await archiveOrCancelShipment({ shipmentId });
          telemetry.recordEvent({
            attributes: { shipmentId, source: "customer-detail", status: "archived" },
            name: "shipment.updated",
            operationName: "shipments.archiveOrCancel",
            routeOrScreen,
            snapshots:
              customerDetail === undefined || customerDetail === null
                ? []
                : [customerDetailToSnapshot(customerDetail, "archived")],
          });
          void navigate({ to: "/app/shipments" });
        } catch (error) {
          const safeMessage = toSafeErrorMessage(error);
          setActionError(safeMessage);
          telemetry.recordEvent({
            attributes: { safeMessage, shipmentId, source: "customer-detail" },
            name: "mutation.failed",
            operationName: "shipments.archiveOrCancel",
            routeOrScreen,
            status: "error",
          });
        } finally {
          setPendingArchiveOrCancel(false);
        }
      }}
      onBack={() => {
        void navigate({ to: "/app/shipments" });
      }}
      pendingArchiveOrCancel={pendingArchiveOrCancel}
      state={state}
    />
  );
}

function shipmentDetailToCustomerDetail(detail: ShipmentDetail): CustomerShipmentDetailView {
  const customerVisibleException = customerVisibleExceptionMessage(detail);
  const routeGeometry = shipmentRouteGeometryForMap(detail.routeGeometry);

  return {
    ...(customerVisibleException === undefined ? {} : { customerVisibleException }),
    currentEta: detail.shipment.currentEta,
    deliveryWindowEnd: detail.shipment.deliveryWindowEnd,
    deliveryWindowStart: detail.shipment.deliveryWindowStart,
    destinationName: detail.shipment.destinationName,
    exceptionMarkers:
      customerVisibleException === undefined
        ? []
        : detail.checkpoints.slice(-1).map((checkpoint) => ({
            label: customerVisibleException,
            latitude: checkpoint.coordinates.latitude,
            longitude: checkpoint.coordinates.longitude,
          })),
    id: detail.shipment._id,
    laneLabel: detail.shipment.laneLabel,
    originName: detail.shipment.originName,
    priority: detail.shipment.priority,
    proofOfDelivery:
      detail.proofOfDelivery === null
        ? null
        : {
            confirmationType: detail.proofOfDelivery.confirmationType,
            receivedAt: detail.proofOfDelivery.receivedAt,
            recipientName: detail.proofOfDelivery.recipientName,
          },
    referenceCode: detail.shipment.referenceCode,
    riskLevel: detail.shipment.riskLevel,
    riskReason: detail.shipment.riskReason,
    ...(routeGeometry === undefined ? {} : { routeGeometry }),
    routePreview: checkpointDocsToRoutePreview(detail.checkpoints),
    routeStatus: detail.shipment.routeStatus,
    routeUnavailableReason: detail.shipment.routeFailureReason,
    status: detail.shipment.status,
    timelineEvents: detail.events.map(shipmentEventToTimelineEvent),
  };
}

function shipmentEventToTimelineEvent(
  event: ShipmentDetail["events"][number],
): ShipmentTimelineEvent {
  return {
    createdAt: event.createdAt,
    description: event.customerVisibleMessage ?? "Shipment update",
    label: shipmentEventLabel(event.eventKind),
    visibility: "customer",
  };
}

function customerVisibleExceptionMessage(detail: ShipmentDetail): string | undefined {
  const latestCustomerMessage = [...detail.events]
    .reverse()
    .find((event) => event.customerVisibleMessage !== undefined)?.customerVisibleMessage;

  if (detail.shipment.status === "delayed" || detail.shipment.status === "exception") {
    return latestCustomerMessage ?? detail.shipment.riskReason;
  }

  return undefined;
}

function shipmentEventLabel(eventKind: ShipmentDetail["events"][number]["eventKind"]): string {
  return eventKind
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function customerDetailToSnapshot(
  detail: CustomerShipmentDetailView,
  statusOverride?: ShipmentDoc["status"],
): ReturnType<typeof createShipmentStateSnapshot> {
  return createShipmentStateSnapshot({
    checkpointCount: detail.routePreview.length,
    exceptionCount: detail.exceptionMarkers?.length ?? 0,
    referenceCode: detail.referenceCode,
    riskLevel: detail.riskLevel,
    routeCheckpointCount: detail.routePreview.length,
    shipmentId: detail.id,
    status: statusOverride ?? detail.status,
  });
}
