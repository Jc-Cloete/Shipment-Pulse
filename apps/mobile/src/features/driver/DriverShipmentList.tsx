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
  RecordList,
  SectionHeader,
  Stack,
  StatusDot,
} from "@starter/ui-mobile";
import type { ReactNode } from "react";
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
        header={<SectionHeader title="Assigned shipments" />}
        testID={testIds.driver.todayList}
        variant="raised"
      >
        <RecordList
          accessibilityLabel="Driver shipment cards"
          items={shipments.map((shipment) => ({
            action: (
              <Button
                accessibilityLabel={`Open ${shipment.referenceCode}`}
                onPress={() => {
                  onOpenShipment(shipment.id);
                }}
                size="sm"
                testID={testIds.driver.openShipmentButton}
                variant="secondary"
              >
                Open
              </Button>
            ),
            id: shipment.id,
            meta: `Next stop: ${shipment.nextStopLabel} - ETA ${formatDateTime(
              shipment.currentEta,
            )}`,
            status: (
              <StatusDot
                label={`${formatDriverLabel(shipment.status)} / Risk ${formatDriverLabel(
                  shipment.riskLevel,
                )}`}
                tone={
                  shipment.status === "exception" || shipment.status === "delayed"
                    ? shipmentStatusTone(shipment.status)
                    : shipmentRiskTone(shipment.riskLevel)
                }
              />
            ),
            title: shipment.referenceCode,
          }))}
          label="Driver shipment cards"
        />
      </Panel>
    </Stack>
  );
}
