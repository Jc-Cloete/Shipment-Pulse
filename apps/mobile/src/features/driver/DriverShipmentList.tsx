import { formatDateTime, testIds } from "@starter/core";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  HeroHeader,
  LoadingState,
  MetricCard,
  MetricStrip,
  Panel,
  SectionHeader,
  Stack,
  StatusDot,
  useMobileTheme,
} from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  createDriverShiftMetrics,
  formatDriverLabel,
  shipmentRiskTone,
  shipmentStatusTone,
} from "./driver-summary";
import type { DriverShipmentState, DriverShipmentSummary } from "./driver-types";

export type DriverShipmentListProps = {
  readonly onOpenDemoAccess?: (() => void) | undefined;
  readonly onOpenShipment: (shipmentId: DriverShipmentSummary["id"]) => void;
  readonly onRetry?: (() => void) | undefined;
  readonly shipments: readonly DriverShipmentSummary[];
  readonly state: DriverShipmentState;
};

export function DriverShipmentList({
  onOpenDemoAccess,
  onOpenShipment,
  onRetry,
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
        action={
          onRetry === undefined ? undefined : (
            <Button
              accessibilityLabel="Retry driver shipments"
              onPress={onRetry}
              variant="secondary"
            >
              Retry
            </Button>
          )
        }
        title="Driver shipments unavailable"
        description="The assigned shipment list could not be loaded."
      />
    );
  }

  if (state === "empty") {
    return (
      <EmptyState
        action={
          onOpenDemoAccess === undefined ? undefined : (
            <Button accessibilityLabel="Open demo access" onPress={onOpenDemoAccess}>
              Open demo access
            </Button>
          )
        }
        title="No assigned shipments"
        description="Driver demo work is prepared automatically after sign-in. Use Demo access if this account still has no field work."
      />
    );
  }

  const metrics = createDriverShiftMetrics(shipments);

  return (
    <Stack gap="lg">
      <HeroHeader
        badges={<Badge tone="primary">{shipments.length} assigned</Badge>}
        eyebrow="Driver work"
        subtitle={`Next stop: ${metrics.nextStopLabel}`}
        title="Today's driver work"
        variant="mobile"
      />
      <MetricStrip accessibilityLabel="Driver shift metrics">
        <MetricCard label="Assigned" tone="primary" value={String(metrics.assigned)} />
        <MetricCard label="In transit" tone="info" value={String(metrics.inTransit)} />
        <MetricCard label="At risk" tone="danger" value={String(metrics.atRisk)} />
        <MetricCard label="Delivered" tone="success" value={String(metrics.delivered)} />
      </MetricStrip>
      <Panel
        header={
          <SectionHeader
            description="Tap into a shipment to review the route, stops, and proof workflow."
            title="Assigned shipments"
          />
        }
        testID={testIds.driver.todayList}
        variant="raised"
      >
        <Stack gap="sm">
          {shipments.map((shipment) => (
            <DriverShipmentCard
              key={shipment.id}
              onOpenShipment={onOpenShipment}
              shipment={shipment}
            />
          ))}
        </Stack>
      </Panel>
    </Stack>
  );
}

function DriverShipmentCard({
  onOpenShipment,
  shipment,
}: {
  readonly onOpenShipment: DriverShipmentListProps["onOpenShipment"];
  readonly shipment: DriverShipmentSummary;
}): ReactNode {
  const theme = useMobileTheme();
  const statusTone = shipmentStatusTone(shipment.status);
  const riskTone = shipmentRiskTone(shipment.riskLevel);
  const statusLabel = formatDriverLabel(shipment.status);
  const riskLabel = formatDriverLabel(shipment.riskLevel);

  return (
    <View
      accessible
      accessibilityLabel={`${shipment.referenceCode}, ${shipment.laneLabel}, ${statusLabel}, risk ${riskLabel}, next stop ${shipment.nextStopLabel}`}
      accessibilityRole="summary"
      style={[
        styles.shipmentCard,
        {
          backgroundColor: theme.color.surfaceRaised,
          borderColor: shipment.riskLevel === "high" ? theme.color.danger : theme.color.border,
        },
      ]}
    >
      <View style={styles.shipmentHeader}>
        <View style={styles.shipmentTitleGroup}>
          <Text numberOfLines={2} style={[styles.shipmentReference, { color: theme.color.text }]}>
            {shipment.referenceCode}
          </Text>
          <Text numberOfLines={2} style={[styles.shipmentLane, { color: theme.color.textMuted }]}>
            {shipment.laneLabel}
          </Text>
        </View>
        <View style={styles.shipmentBadges}>
          <Badge tone={statusTone}>{statusLabel}</Badge>
          <Badge tone={riskTone}>Risk {riskLabel}</Badge>
        </View>
      </View>

      <View style={styles.shipmentDetails}>
        <Text style={[styles.shipmentDetailText, { color: theme.color.textSecondary }]}>
          Next stop: {shipment.nextStopLabel}
        </Text>
        <Text style={[styles.shipmentDetailText, { color: theme.color.textMuted }]}>
          ETA {formatDateTime(shipment.currentEta)}
        </Text>
      </View>

      <View style={styles.shipmentFooter}>
        <StatusDot
          label={`${statusLabel} / Risk ${riskLabel}`}
          tone={
            shipment.status === "exception" || shipment.status === "delayed" ? statusTone : riskTone
          }
        />
        <Button
          accessibilityLabel={`Open ${shipment.referenceCode}`}
          onPress={() => {
            onOpenShipment(shipment.id);
          }}
          size="sm"
          testID={testIds.driver.openShipmentButton}
          variant="secondary"
        >
          Open shipment
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shipmentBadges: {
    alignItems: "flex-start",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "flex-start",
  },
  shipmentCard: {
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 14,
    padding: 14,
  },
  shipmentDetailText: {
    fontSize: 14,
    fontWeight: "700",
  },
  shipmentDetails: {
    gap: 6,
  },
  shipmentFooter: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
  },
  shipmentHeader: {
    alignItems: "flex-start",
    gap: 10,
  },
  shipmentLane: {
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 18,
  },
  shipmentReference: {
    fontSize: 18,
    fontWeight: "900",
    lineHeight: 22,
  },
  shipmentTitleGroup: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
});
