import { toSafeErrorMessage } from "@starter/core";
import { createShipmentStateSnapshot } from "@starter/telemetry";
import { Container, Screen } from "@starter/ui-mobile";
import { useMutation, useQuery } from "convex/react";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  mobileApi,
  type ShipmentCheckpointDoc,
  type ShipmentCheckpointId,
  type ShipmentDetail,
  type ShipmentId,
} from "../../../src/convex/api";
import { DriverShipmentDetail } from "../../../src/features/driver/DriverShipmentDetail";
import type {
  DriverActionMessage,
  DriverPendingAction,
  DriverShipmentDetailView,
  IssueReportValues,
  ProofOfDeliveryValues,
} from "../../../src/features/driver/driver-types";
import { useMobileTelemetry } from "../../../src/telemetry/mobile-telemetry";
import { useTheme } from "../../../src/theme/ThemeProvider";

export const driverActionSuccessMessageDismissMs = 4000;

type ScopedDriverActionMessage = DriverActionMessage & {
  readonly shipmentId: ShipmentId;
};

type ScopedDriverPendingAction = {
  readonly action: DriverPendingAction;
  readonly shipmentId: ShipmentId;
};

export default function DriverShipmentDetailRoute(): ReactNode {
  const telemetry = useMobileTelemetry();
  const params = useLocalSearchParams<{ readonly shipmentId: string }>();
  const shipmentId = params.shipmentId as ShipmentId;
  const routeOrScreen = `/driver/${shipmentId}`;
  const { resolvedMode } = useTheme();
  const activeShipmentIdRef = useRef<ShipmentId>(shipmentId);
  const detail = useQuery(mobileApi.shipments.driverGet, { shipmentId });
  const completeCheckpoint = useMutation(mobileApi.shipments.completeCheckpoint);
  const reportException = useMutation(mobileApi.shipments.reportException);
  const submitProofOfDelivery = useMutation(mobileApi.shipments.submitProofOfDelivery);
  const [pendingAction, setPendingAction] = useState<ScopedDriverPendingAction>();
  const [actionMessage, setActionMessage] = useState<ScopedDriverActionMessage>();
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const driverDetail = useMemo(() => {
    return detail === undefined || detail === null ? detail : shipmentDetailToDriverDetail(detail);
  }, [detail]);
  const state = detail === undefined ? "loading" : driverDetail === null ? "empty" : "ready";
  const visibleActionMessage = actionMessage?.shipmentId === shipmentId ? actionMessage : undefined;
  const visiblePendingAction =
    pendingAction?.shipmentId === shipmentId ? pendingAction.action : undefined;
  activeShipmentIdRef.current = shipmentId;

  useEffect(() => {
    telemetry.recordEvent({
      attributes: { routeOrScreen, shipmentId },
      name: "shipment.detail.viewed",
      operationName: "shipments.driverGet",
      routeOrScreen,
      snapshots:
        driverDetail === undefined || driverDetail === null
          ? []
          : [driverDetailToSnapshot(driverDetail)],
    });
  }, [driverDetail, routeOrScreen, shipmentId, telemetry]);

  useEffect(() => {
    setActionMessage(undefined);
    setPendingAction(undefined);
    setScrollEnabled(true);
  }, [shipmentId]);

  useEffect(() => {
    if (visibleActionMessage?.tone !== "success") {
      return undefined;
    }

    const timeout = setTimeout(() => {
      setActionMessage((currentActionMessage) =>
        currentActionMessage === visibleActionMessage ? undefined : currentActionMessage,
      );
    }, driverActionSuccessMessageDismissMs);

    return () => {
      clearTimeout(timeout);
    };
  }, [visibleActionMessage]);

  return (
    <Screen mode={resolvedMode} scrollEnabled={scrollEnabled}>
      <Container>
        <DriverShipmentDetail
          actionMessage={visibleActionMessage}
          detail={driverDetail ?? null}
          onCompleteCheckpoint={async (checkpointId) => {
            await runAction("checkpoint", async () => {
              await completeCheckpoint({
                checkpointId: checkpointId as ShipmentCheckpointId,
                shipmentId,
              });
              telemetry.recordEvent({
                attributes: { checkpointId, shipmentId, source: "driver-detail" },
                name: "shipment.checkpoint.completed",
                operationName: "shipments.completeCheckpoint",
                routeOrScreen,
              });
              setActionMessageForActiveShipment({
                source: "checkpoint",
                shipmentId,
                text: "Checkpoint completed.",
                tone: "success",
              });
            });
          }}
          onReportIssue={async (values: IssueReportValues) => {
            await runAction("issue", async () => {
              await reportException({
                description: values.description,
                kind: values.kind,
                severity: values.severity,
                shipmentId,
              });
              telemetry.recordEvent({
                attributes: {
                  descriptionLength: values.description.length,
                  kind: values.kind,
                  severity: values.severity,
                  shipmentId,
                  source: "driver-detail",
                },
                name: "shipment.exception.reported",
                operationName: "shipments.reportException",
                routeOrScreen,
              });
              setActionMessageForActiveShipment({
                source: "issue",
                shipmentId,
                text: "Issue reported.",
                tone: "success",
              });
            });
          }}
          onRouteMapTouchActiveChange={(active) => {
            setScrollEnabled(!active);
          }}
          onSubmitProofOfDelivery={async (values: ProofOfDeliveryValues) => {
            await runAction("pod", async () => {
              await submitProofOfDelivery({
                confirmationType: values.confirmationType,
                recipientName: values.recipientName,
                shipmentId,
              });
              telemetry.recordEvent({
                attributes: {
                  confirmationType: values.confirmationType,
                  recipientNameLength: values.recipientName.length,
                  shipmentId,
                  source: "driver-detail",
                },
                name: "shipment.proof_of_delivery.submitted",
                operationName: "shipments.submitProofOfDelivery",
                routeOrScreen,
              });
              setActionMessageForActiveShipment({
                source: "pod",
                shipmentId,
                text: "Proof submitted.",
                tone: "success",
              });
            });
          }}
          pendingAction={visiblePendingAction}
          state={state}
        />
      </Container>
    </Screen>
  );

  async function runAction(
    action: DriverPendingAction,
    callback: () => Promise<void>,
  ): Promise<void> {
    const actionShipmentId = shipmentId;
    setPendingAction({ action, shipmentId: actionShipmentId });
    setActionMessage(undefined);

    try {
      await callback();
    } catch (error) {
      setActionMessageForActiveShipment({
        shipmentId: actionShipmentId,
        source: action,
        text: toSafeErrorMessage(error),
        tone: "danger",
      });
    } finally {
      setPendingAction((currentPendingAction) =>
        currentPendingAction?.shipmentId === actionShipmentId &&
        currentPendingAction.action === action
          ? undefined
          : currentPendingAction,
      );
    }
  }

  function setActionMessageForActiveShipment(message: ScopedDriverActionMessage): void {
    if (activeShipmentIdRef.current === message.shipmentId) {
      setActionMessage(message);
    }
  }
}

function shipmentDetailToDriverDetail(detail: ShipmentDetail): DriverShipmentDetailView {
  return {
    checkpoints: detail.checkpoints.map(checkpointDocToDriverCheckpoint),
    currentEta: detail.shipment.currentEta,
    destinationName: detail.shipment.destinationName,
    id: detail.shipment._id,
    laneLabel: detail.shipment.laneLabel,
    originName: detail.shipment.originName,
    referenceCode: detail.shipment.referenceCode,
    riskLevel: detail.shipment.riskLevel,
    routeDistanceMeters:
      detail.routeGeometry?.distanceMeters ?? detail.shipment.routeDistanceMeters,
    routeDurationSeconds:
      detail.routeGeometry?.durationSeconds ?? detail.shipment.routeDurationSeconds,
    routeFailureReason: detail.shipment.routeFailureReason,
    routeGeometry: detail.routeGeometry?.coordinates,
    routeProvider: detail.routeGeometry?.provider ?? detail.shipment.routeProvider,
    routeStatus:
      detail.shipment.routeStatus ??
      (detail.routeGeometry === null ? "unavailable" : "established"),
    status: detail.shipment.status,
  };
}

function checkpointDocToDriverCheckpoint(
  checkpoint: ShipmentCheckpointDoc,
): DriverShipmentDetailView["checkpoints"][number] {
  return {
    coordinates: checkpoint.coordinates,
    id: checkpoint._id,
    label: checkpoint.label,
    plannedTime: checkpoint.plannedTime,
    status: checkpoint.status,
  };
}

function driverDetailToSnapshot(
  detail: DriverShipmentDetailView,
): ReturnType<typeof createShipmentStateSnapshot> {
  return createShipmentStateSnapshot({
    checkpointCount: detail.checkpoints.length,
    exceptionCount: detail.status === "exception" ? 1 : 0,
    referenceCode: detail.referenceCode,
    riskLevel: detail.riskLevel,
    routeCheckpointCount: detail.checkpoints.length,
    shipmentId: detail.id,
    status: detail.status,
  });
}
