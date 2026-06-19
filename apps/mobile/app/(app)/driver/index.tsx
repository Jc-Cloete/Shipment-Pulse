import { Container, Screen } from "@starter/ui-mobile";
import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { useEffect, useMemo, type ReactNode } from "react";
import { mobileApi } from "../../../src/convex/api";
import { DriverShipmentList } from "../../../src/features/driver/DriverShipmentList";
import {
  driverSummaryToSnapshot,
  shipmentDocToDriverSummary,
} from "../../../src/features/driver/driver-summary";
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
          onOpenDemoAccess={() => {
            router.push("/(app)/demo");
          }}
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
