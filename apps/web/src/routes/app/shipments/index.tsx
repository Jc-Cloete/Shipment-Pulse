import { toSafeErrorMessage } from "@starter/core";
import type { ShipmentCreateFormValues } from "@starter/domain";
import { createShipmentStateSnapshot } from "@starter/telemetry";
import { useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  type ShipmentCreateInput,
  type ShipmentDoc,
  type ShipmentId,
  type ShipmentSummaryDoc,
  webApi,
} from "../../../convex/api.js";
import {
  CustomerShipmentPortal,
  type CustomerShipmentSummary,
} from "../../../features/shipments/index.js";
import { useWebTelemetry } from "../../../telemetry/web-telemetry.js";
import { checkpointDocsToRoutePreview } from "../shipment-route-preview.js";

const initialShipmentPageSize = 25;
const routeOrScreen = "/app/shipments";
const hourMs = 60 * 60 * 1000;

export function ShipmentsIndexRoute(): ReactNode {
  const telemetry = useWebTelemetry();
  const navigate = useNavigate();
  const shipmentPage = useQuery(webApi.shipments.customerList, {
    numItems: initialShipmentPageSize,
  });
  const createShipment = useMutation(webApi.shipments.create);
  const archiveOrCancelShipment = useMutation(webApi.shipments.archiveOrCancel);
  const [createPending, setCreatePending] = useState(false);
  const [pendingArchiveOrCancelShipmentId, setPendingArchiveOrCancelShipmentId] =
    useState<string>();
  const [createError, setCreateError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const shipments = useMemo(() => {
    return shipmentPage?.page.map(shipmentDocToCustomerSummary) ?? [];
  }, [shipmentPage?.page]);
  const state = shipmentPage === undefined ? "loading" : shipments.length === 0 ? "empty" : "ready";

  useEffect(() => {
    telemetry.recordEvent({
      attributes: { routeOrScreen },
      name: "route.viewed",
      operationName: "shipments.customerPortal",
      routeOrScreen,
    });
  }, [telemetry]);

  useEffect(() => {
    if (shipmentPage === undefined) {
      return;
    }

    telemetry.recordEvent({
      attributes: {
        shipmentCount: shipments.length,
        source: "customer-portal",
      },
      name: "shipment.list.viewed",
      operationName: "shipments.customerList",
      routeOrScreen,
    });
  }, [shipmentPage, shipments.length, telemetry]);

  return (
    <CustomerShipmentPortal
      actionError={actionError}
      createError={createError}
      onArchiveOrCancel={async (shipmentId) => {
        const summary = shipments.find((shipment) => shipment.id === shipmentId);
        setPendingArchiveOrCancelShipmentId(shipmentId);
        setActionError(undefined);
        telemetry.recordEvent({
          attributes: { shipmentId, source: "customer-portal" },
          name: "shipment.updated",
          operationName: "shipments.archiveOrCancel.attempted",
          routeOrScreen,
        });

        try {
          await archiveOrCancelShipment({ shipmentId: shipmentId as ShipmentId });
          telemetry.recordEvent({
            attributes: { shipmentId, source: "customer-portal", status: "archived" },
            name: "shipment.updated",
            operationName: "shipments.archiveOrCancel",
            routeOrScreen,
            snapshots:
              summary === undefined ? [] : [customerSummaryToSnapshot(summary, "archived")],
          });
        } catch (error) {
          const safeMessage = toSafeErrorMessage(error);
          setActionError(safeMessage);
          telemetry.recordEvent({
            attributes: { safeMessage, shipmentId, source: "customer-portal" },
            name: "mutation.failed",
            operationName: "shipments.archiveOrCancel",
            routeOrScreen,
            status: "error",
          });
        } finally {
          setPendingArchiveOrCancelShipmentId(undefined);
        }
      }}
      onCreate={async (values) => {
        setCreatePending(true);
        setCreateError(undefined);
        telemetry.recordEvent({
          attributes: {
            destinationLength: values.destinationName.length,
            originLength: values.originName.length,
            priority: values.priority,
            source: "customer-portal",
          },
          name: "shipment.created",
          operationName: "shipments.create.attempted",
          routeOrScreen,
        });

        try {
          const shipmentId = await createShipment(shipmentValuesToCreateInput(values));
          telemetry.recordEvent({
            attributes: {
              priority: values.priority,
              shipmentId,
              source: "customer-portal",
            },
            name: "shipment.created",
            operationName: "shipments.create",
            routeOrScreen,
          });
          void navigate({
            params: { shipmentId },
            to: "/app/shipments/$shipmentId",
          });
        } catch (error) {
          const safeMessage = toSafeErrorMessage(error);
          setCreateError(safeMessage);
          telemetry.recordEvent({
            attributes: { safeMessage, source: "customer-portal" },
            name: "mutation.failed",
            operationName: "shipments.create",
            routeOrScreen,
            status: "error",
          });
          throw error;
        } finally {
          setCreatePending(false);
        }
      }}
      pendingArchiveOrCancelShipmentId={pendingArchiveOrCancelShipmentId}
      pendingCreate={createPending}
      shipments={shipments}
      state={state}
    />
  );
}

function shipmentDocToCustomerSummary(shipment: ShipmentSummaryDoc): CustomerShipmentSummary {
  const routePreview = checkpointDocsToRoutePreview(shipment.routePreview);
  const customerVisibleException =
    shipment.status === "delayed" || shipment.status === "exception"
      ? shipment.riskReason
      : undefined;

  return {
    ...(customerVisibleException === undefined ? {} : { customerVisibleException }),
    currentEta: shipment.currentEta,
    deliveryWindowEnd: shipment.deliveryWindowEnd,
    deliveryWindowStart: shipment.deliveryWindowStart,
    destinationName: shipment.destinationName,
    exceptionMarkers:
      customerVisibleException === undefined
        ? []
        : [
            {
              coordinates: routePreview[routePreview.length - 1]?.coordinates ?? {
                latitude: -33.92,
                longitude: 18.42,
              },
              label: customerVisibleException,
            },
          ].map((marker) => ({
            label: marker.label,
            latitude: marker.coordinates.latitude,
            longitude: marker.coordinates.longitude,
          })),
    id: shipment._id,
    laneLabel: shipment.laneLabel,
    originName: shipment.originName,
    priority: shipment.priority,
    referenceCode: shipment.referenceCode,
    riskLevel: shipment.riskLevel,
    riskReason: shipment.riskReason,
    routePreview,
    routeStatus: shipment.routeStatus,
    routeUnavailableReason: shipment.routeFailureReason,
    status: shipment.status,
  };
}

function shipmentValuesToCreateInput(values: ShipmentCreateFormValues): ShipmentCreateInput {
  const deliveryWindowStart = Date.parse(values.deliveryWindowStart);
  const deliveryWindowEnd = Date.parse(values.deliveryWindowEnd);
  const contactReference = values.contactReference?.trim();
  const destinationPlace = shipmentFormPlaceToCreateInput(values.destinationPlace);
  const originPlace = shipmentFormPlaceToCreateInput(values.originPlace);

  return {
    ...(contactReference === undefined || contactReference.length === 0
      ? {}
      : { contactReference }),
    currentEta: deliveryWindowEnd,
    deliveryWindowEnd,
    deliveryWindowStart,
    ...(destinationPlace === undefined ? {} : { destinationPlace }),
    destinationName: values.destinationName,
    laneLabel: `${values.originName} to ${values.destinationName}`,
    ...(originPlace === undefined ? {} : { originPlace }),
    originName: values.originName,
    plannedPickupWindowEnd: deliveryWindowStart,
    plannedPickupWindowStart: deliveryWindowStart - hourMs,
    priority: values.priority,
    ...(values.routePlan === undefined ? {} : { routePlan: values.routePlan }),
  };
}

function shipmentFormPlaceToCreateInput(
  place: ShipmentCreateFormValues["originPlace"],
): ShipmentCreateInput["originPlace"] | undefined {
  if (place === undefined) {
    return undefined;
  }

  return {
    coordinates: place.coordinates,
    label: place.label,
    provider: place.provider,
    ...(place.providerPlaceId === undefined ? {} : { providerPlaceId: place.providerPlaceId }),
  };
}

function customerSummaryToSnapshot(
  summary: CustomerShipmentSummary,
  statusOverride?: ShipmentDoc["status"],
): ReturnType<typeof createShipmentStateSnapshot> {
  const exceptionCount = summary.exceptionMarkers?.length ?? 0;

  return createShipmentStateSnapshot({
    checkpointCount: summary.routePreview.length,
    exceptionCount,
    referenceCode: summary.referenceCode,
    riskLevel: summary.riskLevel,
    routeCheckpointCount: summary.routePreview.length,
    shipmentId: summary.id,
    status: statusOverride ?? summary.status,
  });
}
