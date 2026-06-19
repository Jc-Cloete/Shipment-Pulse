import { Container, Screen } from "@starter/ui-mobile";
import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { useMemo, type ReactNode } from "react";
import { mobileConfig } from "../../src/config/mobile-env";
import { mobileApi } from "../../src/convex/api";
import { DriverHomeDashboard } from "../../src/features/driver/DriverHomeDashboard";
import { shipmentDocToDriverSummary } from "../../src/features/driver/driver-summary";
import { useTheme } from "../../src/theme/ThemeProvider";

export default function HomeRoute(): ReactNode {
  const router = useRouter();
  const { resolvedMode } = useTheme();
  const result = useQuery(mobileApi.shipments.driverToday, {});
  const shipments = useMemo(() => {
    return result?.shipments.map(shipmentDocToDriverSummary) ?? [];
  }, [result?.shipments]);
  const state = result === undefined ? "loading" : shipments.length === 0 ? "empty" : "ready";

  return (
    <Screen mode={resolvedMode}>
      <Container>
        <DriverHomeDashboard
          onOpenDemoAccess={
            mobileConfig.featureFlags.demoMode
              ? () => {
                  router.push("/(app)/demo");
                }
              : undefined
          }
          onOpenDriverWork={() => {
            router.push("/(app)/driver");
          }}
          shipments={shipments}
          state={state}
        />
      </Container>
    </Screen>
  );
}
