import { testIds } from "@starter/core";
import {
  ActionCard,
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
} from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { createDriverShiftMetrics } from "./driver-summary";
import type { DriverShipmentState, DriverShipmentSummary } from "./driver-types";

export type DriverHomeDashboardProps = {
  readonly onOpenDemoAccess?: (() => void) | undefined;
  readonly onOpenDriverWork: () => void;
  readonly onRetry?: (() => void) | undefined;
  readonly shipments: readonly DriverShipmentSummary[];
  readonly state: DriverShipmentState;
};

export function DriverHomeDashboard({
  onOpenDemoAccess,
  onOpenDriverWork,
  onRetry,
  shipments,
  state,
}: DriverHomeDashboardProps): ReactNode {
  if (state === "loading") {
    return <LoadingState title="Preparing driver work" description="Loading assigned shipments." />;
  }

  if (state === "error") {
    return (
      <ErrorState
        action={
          onRetry === undefined ? undefined : (
            <Button accessibilityLabel="Retry driver home" onPress={onRetry} variant="secondary">
              Retry
            </Button>
          )
        }
        title="Driver home unavailable"
        description="The mobile driver summary could not be loaded."
      />
    );
  }

  const metrics = createDriverShiftMetrics(shipments);

  if (state === "empty") {
    return (
      <Stack gap="lg">
        <HeroHeader
          eyebrow="Shipment Pulse"
          subtitle="No assigned field work is waiting for this driver account."
          title="Shipment Pulse Driver"
          variant="mobile"
        />
        <EmptyState
          action={
            <Stack gap="sm">
              <Button
                accessibilityLabel="Open driver work"
                onPress={onOpenDriverWork}
                testID={testIds.driver.openDriverWorkButton}
                variant="secondary"
              >
                Open driver work
              </Button>
              {onOpenDemoAccess === undefined ? null : (
                <Button accessibilityLabel="Open demo access" onPress={onOpenDemoAccess}>
                  Open demo access
                </Button>
              )}
            </Stack>
          }
          title="No assigned shipments"
          description="Driver demo work is prepared automatically after sign-in. Use Demo access if this account still has no field work."
        />
      </Stack>
    );
  }

  return (
    <Stack gap="lg">
      <HeroHeader
        badges={<Badge tone="success">Live Convex driver state</Badge>}
        eyebrow="Shipment Pulse"
        subtitle={`Next stop: ${metrics.nextStopLabel}`}
        testID={testIds.driver.homeDashboard}
        title="Shipment Pulse Driver"
        variant="mobile"
      />
      <ActionCard
        action={
          <Button
            accessibilityLabel="Open driver work"
            onPress={onOpenDriverWork}
            testID={testIds.driver.openDriverWorkButton}
          >
            Open driver work
          </Button>
        }
        description="Assigned shipments, checkpoint updates, issue reports, and proof of delivery."
        icon="route"
        meta={`${String(metrics.assigned)} assigned today`}
        title="Driver companion"
        tone="primary"
        variant="workflow"
      />
      <MetricStrip accessibilityLabel="Driver home metrics">
        <MetricCard label="Assigned" tone="primary" value={String(metrics.assigned)} />
        <MetricCard label="In transit" tone="info" value={String(metrics.inTransit)} />
        <MetricCard label="At risk" tone="danger" value={String(metrics.atRisk)} />
        <MetricCard label="Delivered" tone="success" value={String(metrics.delivered)} />
      </MetricStrip>
      <Panel header={<SectionHeader title="Operational proof" />} variant="raised">
        <RecordList
          items={[
            {
              id: "checkpoint",
              meta: "Complete route stops from the field app.",
              title: "Checkpoint updates",
            },
            {
              id: "issue",
              meta: "Report safe exception notes to dispatch.",
              title: "Issue reports",
            },
            {
              id: "pod",
              meta: "Capture recipient and signature-on-file confirmation.",
              title: "Proof of delivery",
            },
          ]}
          label="Driver workflow proof"
        />
      </Panel>
    </Stack>
  );
}
