import { createShipmentStateSnapshot } from "@starter/telemetry";
import { Container, Screen } from "@starter/ui-mobile";
import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { useEffect, useMemo, type ReactNode } from "react";
import { mobileApi, type ShipmentDoc } from "../../../src/convex/api";
import { DriverShipmentList } from "../../../src/features/driver/DriverShipmentList";
import type { DriverShipmentSummary } from "../../../src/features/driver/driver-types";
import { useMobileTelemetry } from "../../../src/telemetry/mobile-telemetry";
import { useTheme } from "../../../src/theme/ThemeProvider";

const routeOrScreen = "/driver";

export default function DriverIndexRoute(): ReactNode {
  const telemetry = useMobileTelemetry();
  const router = useRouter();
  const { resolvedMode } = useTheme();
  const result = useQuery(mobileApi.shipments.driverToday, {});
  const shipments = useMemo(() => {
    return result?.shipments.map(shipmentDocToDriverSummary) ?? [];
  }, [result?.shipments]);
  const state = result === undefined ? "loading" : shipments.length === 0 ? "empty" : "ready";

  useEffect(() => {
    telemetry.recordEvent({
      attributes: { routeOrScreen },
      name: "route.viewed",
      operationName: "shipments.driverToday",
      routeOrScreen,
    });
  }, [telemetry]);

  useEffect(() => {
    if (result === undefined) {
      return;
    }

    telemetry.recordEvent({
      attributes: {
        shipmentCount: shipments.length,
        source: "driver-today",
      },
      name: "shipment.list.viewed",
      operationName: "shipments.driverToday",
      routeOrScreen,
      snapshots: shipments.map(driverSummaryToSnapshot),
    });
  }, [result, shipments, telemetry]);

  return (
    <Screen mode={resolvedMode}>
      <Container>
        <DriverShipmentList
          onOpenShipment={(shipmentId) => {
            router.push(`/(app)/driver/${shipmentId}`);
          }}
          shipments={shipments}
          state={state}
        />
      </Container>
    </Screen>
  );
}

function shipmentDocToDriverSummary(shipment: ShipmentDoc): DriverShipmentSummary {
  return {
    currentEta: shipment.currentEta,
    id: shipment._id,
    laneLabel: shipment.laneLabel,
    nextStopLabel: shipment.destinationName,
    referenceCode: shipment.referenceCode,
    riskLevel: shipment.riskLevel,
    status: shipment.status,
  };
}

function driverSummaryToSnapshot(
  shipment: DriverShipmentSummary,
): ReturnType<typeof createShipmentStateSnapshot> {
  return createShipmentStateSnapshot({
    checkpointCount: 0,
    exceptionCount: shipment.status === "exception" ? 1 : 0,
    referenceCode: shipment.referenceCode,
    riskLevel: shipment.riskLevel,
    routeCheckpointCount: 0,
    shipmentId: shipment.id,
    status: shipment.status,
  });
}
