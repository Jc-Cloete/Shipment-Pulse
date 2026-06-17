import { testIds } from "@starter/core";
import { Container, EmptyState, ErrorState, LoadingState, Screen, Stack } from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { View } from "react-native";

const driverToday = "driverToday";

export function DriverShipmentList(): ReactNode {
  return (
    <Screen>
      <Container>
        <Stack>
          <View testID={testIds.driver.todayList}>
            <EmptyState
              title="Today's shipments"
              description={`${driverToday} placeholder for assigned Shipment Pulse work.`}
            />
          </View>
          <LoadingState title="Loading driver shipments" description="Preparing assignments." />
          <ErrorState title="Driver shipments unavailable" description="Try again shortly." />
        </Stack>
      </Container>
    </Screen>
  );
}
