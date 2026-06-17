import { formatDateTime, testIds } from "@starter/core";
import { EmptyState, ErrorState, LoadingState, Stack } from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import type { DriverShipmentState, DriverShipmentSummary } from "./driver-types";

export type DriverShipmentListProps = {
  readonly onOpenShipment: (shipmentId: DriverShipmentSummary["id"]) => void;
  readonly onRetry?: (() => void) | undefined;
  readonly shipments: readonly DriverShipmentSummary[];
  readonly state: DriverShipmentState;
};

export function DriverShipmentList({
  onOpenShipment,
  shipments,
  state,
}: DriverShipmentListProps): ReactNode {
  if (state === "loading") {
    return (
      <LoadingState title="Loading driver shipments" description="Fetching today's assignments." />
    );
  }

  if (state === "error") {
    return (
      <ErrorState
        title="Driver shipments unavailable"
        description="The assigned shipment list could not be loaded."
      />
    );
  }

  if (state === "empty") {
    return (
      <EmptyState
        title="No assigned shipments"
        description="No driver shipments are assigned for today."
      />
    );
  }

  return (
    <Stack gap="md">
      <Text>Today's shipments</Text>
      <View testID={testIds.driver.todayList}>
        {shipments.map((shipment) => (
          <Pressable
            accessibilityRole="button"
            key={shipment.id}
            onPress={() => {
              onOpenShipment(shipment.id);
            }}
          >
            <Text>{shipment.referenceCode}</Text>
            <Text>{shipment.laneLabel}</Text>
            <Text>Next: {shipment.nextStopLabel}</Text>
            <Text>ETA {formatDateTime(shipment.currentEta)}</Text>
            <Text>
              {shipment.status} · Risk {shipment.riskLevel}
            </Text>
          </Pressable>
        ))}
      </View>
    </Stack>
  );
}
