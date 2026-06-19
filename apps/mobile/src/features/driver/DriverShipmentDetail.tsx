import { formatDateTime, testIds } from "@starter/core";
import {
  ActionCard,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  HeroHeader,
  LoadingState,
  MapControls,
  MapLegend,
  MapMarker,
  type MapLegendProps,
  type MapMarkerProps,
  MetadataStrip,
  Panel,
  RouteMapFrame,
  SectionHeader,
  Stack,
  WorkflowList,
} from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { IssueReportForm } from "./IssueReportForm";
import { ProofOfDeliveryForm } from "./ProofOfDeliveryForm";
import type {
  DriverActionMessage,
  DriverCheckpoint,
  DriverPendingAction,
  DriverShipmentDetailView,
  DriverShipmentState,
  IssueReportValues,
  ProofOfDeliveryValues,
} from "./driver-types";

export type DriverShipmentDetailProps = {
  readonly actionMessage?: DriverActionMessage | undefined;
  readonly detail: DriverShipmentDetailView | null;
  readonly onCompleteCheckpoint: (checkpointId: string) => Promise<void>;
  readonly onReportIssue: (values: IssueReportValues) => Promise<void>;
  readonly onSubmitProofOfDelivery: (values: ProofOfDeliveryValues) => Promise<void>;
  readonly pendingAction?: DriverPendingAction | undefined;
  readonly state: DriverShipmentState;
};

export function DriverShipmentDetail({
  actionMessage,
  detail,
  onCompleteCheckpoint,
  onReportIssue,
  onSubmitProofOfDelivery,
  pendingAction,
  state,
}: DriverShipmentDetailProps): ReactNode {
  if (state === "loading") {
    return <LoadingState title="Loading shipment" description="Fetching route details." />;
  }

  if (state === "error") {
    return (
      <ErrorState title="Shipment unavailable" description="Driver shipment could not load." />
    );
  }

  if (state === "empty" || detail === null) {
    return <EmptyState title="Shipment not found" description="This stop is no longer assigned." />;
  }

  const nextCheckpoint = detail.checkpoints.find((checkpoint) => checkpoint.status !== "completed");
  const nextActionLabel =
    nextCheckpoint === undefined ? "Submit proof of delivery" : `Complete ${nextCheckpoint.label}`;

  return (
    <Stack gap="lg">
      <HeroHeader
        badges={
          <>
            <Badge tone={statusTone(detail.status)}>{formatLabel(detail.status)}</Badge>
            <Badge tone={riskTone(detail.riskLevel)}>Risk {formatLabel(detail.riskLevel)}</Badge>
          </>
        }
        eyebrow="Active shipment"
        metadata={
          <MetadataStrip
            items={[
              { id: "eta", label: "ETA", value: formatDateTime(detail.currentEta) },
              { id: "origin", label: "Origin", value: detail.originName },
              { id: "destination", label: "Destination", value: detail.destinationName },
            ]}
            label="Driver shipment metadata"
            variant="mobile"
          />
        }
        subtitle={detail.laneLabel}
        title={detail.referenceCode}
        variant="mobile"
      />
      <DriverRouteStrip checkpoints={detail.checkpoints} currentCheckpointId={nextCheckpoint?.id} />
      <ActionCard
        action={
          <Button
            accessibilityLabel="Complete checkpoint"
            disabled={nextCheckpoint === undefined}
            loading={pendingAction === "checkpoint"}
            onPress={() => {
              if (nextCheckpoint !== undefined) {
                void onCompleteCheckpoint(nextCheckpoint.id);
              }
            }}
            testID={testIds.driver.completeCheckpointButton}
          >
            Complete checkpoint
          </Button>
        }
        description={nextActionLabel}
        icon={nextCheckpoint === undefined ? "check" : "flag"}
        meta={
          nextCheckpoint === undefined
            ? "All checkpoints complete"
            : `ETA ${formatDateTime(nextCheckpoint.plannedTime)}`
        }
        state={pendingAction === "checkpoint" ? "pending" : "default"}
        title="Next action"
        tone={nextCheckpoint === undefined ? "success" : "primary"}
        variant="workflow"
      />
      <DriverActionMessagePanel actionMessage={actionMessage} source="checkpoint" />
      <Panel
        header={<SectionHeader badge={<Badge>{detail.checkpoints.length}</Badge>} title="Stops" />}
      >
        <WorkflowList
          label="Driver stop list"
          steps={detail.checkpoints.map((checkpoint) =>
            checkpointStep(checkpoint, nextCheckpoint?.id),
          )}
          variant="stopList"
        />
      </Panel>
      <IssueReportForm onSubmit={onReportIssue} pending={pendingAction === "issue"} />
      <DriverActionMessagePanel actionMessage={actionMessage} source="issue" />
      <ProofOfDeliveryForm onSubmit={onSubmitProofOfDelivery} pending={pendingAction === "pod"} />
      <DriverActionMessagePanel actionMessage={actionMessage} source="pod" />
    </Stack>
  );
}

function DriverActionMessagePanel({
  actionMessage,
  source,
}: {
  readonly actionMessage: DriverActionMessage | undefined;
  readonly source: DriverPendingAction;
}): ReactNode {
  if (actionMessage === undefined || actionMessage.source !== source) {
    return null;
  }

  return (
    <Panel
      state={actionMessage.tone === "danger" ? "error" : "success"}
      stateMessage={actionMessage.text}
      variant="raised"
    >
      <Badge tone={actionMessage.tone}>
        {actionMessage.tone === "danger" ? "Action blocked" : "Action saved"}
      </Badge>
    </Panel>
  );
}

type DriverRouteMarkerVisual = {
  readonly meta: string;
  readonly tone: NonNullable<MapMarkerProps["tone"]>;
  readonly variant: DriverRouteMarkerVariant;
};

type DriverRouteLegendItem = MapLegendProps["items"][number];
type DriverRouteMarkerVariant = Extract<
  MapMarkerProps["variant"],
  "completed" | "current" | "exception" | "pending"
>;

function DriverRouteStrip({
  checkpoints,
  currentCheckpointId,
}: {
  readonly checkpoints: readonly DriverCheckpoint[];
  readonly currentCheckpointId: string | undefined;
}): ReactNode {
  return (
    <RouteMapFrame
      controls={
        <MapControls
          controls={[
            {
              disabled: true,
              icon: "maximize",
              label: "Open fullscreen map",
              variant: "fullscreen",
            },
          ]}
          label="Mobile route controls"
        />
      }
      label="Driver route strip"
      legend={
        <MapLegend
          items={driverRouteLegendItems(checkpoints, currentCheckpointId)}
          label="Driver route legend"
          variant="mobileCompact"
        />
      }
      variant="mobileRouteStrip"
    >
      {checkpoints.map((checkpoint) => {
        const selected = checkpoint.id === currentCheckpointId || checkpoint.status === "arrived";
        const visual = driverRouteMarkerVisual(checkpoint, selected);

        return (
          <MapMarker
            key={checkpoint.id}
            label={checkpoint.label}
            meta={visual.meta}
            selected={selected}
            tone={visual.tone}
            variant={visual.variant}
          />
        );
      })}
    </RouteMapFrame>
  );
}

function driverRouteLegendItems(
  checkpoints: readonly DriverCheckpoint[],
  currentCheckpointId: string | undefined,
): readonly DriverRouteLegendItem[] {
  const counts: Record<DriverRouteMarkerVariant, number> = {
    completed: 0,
    current: 0,
    exception: 0,
    pending: 0,
  };

  checkpoints.forEach((checkpoint) => {
    const selected = checkpoint.id === currentCheckpointId || checkpoint.status === "arrived";
    counts[driverRouteMarkerVisual(checkpoint, selected).variant] += 1;
  });

  const items: readonly DriverRouteLegendItem[] = [
    {
      id: "completed",
      label: "Completed",
      marker: "completed",
      tone: "success",
      value: String(counts.completed),
    },
    {
      id: "current",
      label: "Current stop",
      marker: "current",
      tone: "primary",
      value: String(counts.current),
    },
    {
      id: "pending",
      label: "Pending",
      marker: "pending",
      tone: "neutral",
      value: String(counts.pending),
    },
    {
      id: "exception",
      label: "Exception",
      marker: "exception",
      tone: "danger",
      value: String(counts.exception),
    },
  ];

  return items.filter((item) => item.value !== "0");
}

function driverRouteMarkerVisual(
  checkpoint: DriverCheckpoint,
  selected: boolean,
): DriverRouteMarkerVisual {
  if (checkpoint.status === "completed") {
    return { meta: "Completed", tone: "success", variant: "completed" };
  }

  if (checkpoint.status === "missed") {
    return { meta: "Exception", tone: "danger", variant: "exception" };
  }

  if (selected || checkpoint.status === "arrived") {
    return { meta: "Current", tone: "primary", variant: "current" };
  }

  return { meta: "Pending", tone: "neutral", variant: "pending" };
}

function checkpointStep(
  checkpoint: DriverCheckpoint,
  currentCheckpointId: string | undefined,
): {
  readonly id: string;
  readonly meta: string;
  readonly selected: boolean;
  readonly status: "completed" | "current" | "pending" | "exception" | "delayed";
  readonly title: string;
  readonly trailing: string;
} {
  const selected = checkpoint.id === currentCheckpointId;

  return {
    id: checkpoint.id,
    meta: `${checkpoint.status === "completed" ? "Completed" : "ETA"} ${formatDateTime(
      checkpoint.plannedTime,
    )}`,
    selected,
    status: checkpointWorkflowStatus(checkpoint, selected),
    title: checkpoint.label,
    trailing: formatLabel(checkpoint.status),
  };
}

function checkpointWorkflowStatus(
  checkpoint: DriverCheckpoint,
  selected: boolean,
): "completed" | "current" | "pending" | "exception" | "delayed" {
  if (checkpoint.status === "completed") {
    return "completed";
  }
  if (checkpoint.status === "missed") {
    return "exception";
  }
  if (selected || checkpoint.status === "arrived") {
    return "current";
  }
  return "pending";
}

function statusTone(
  status: DriverShipmentDetailView["status"],
): "neutral" | "primary" | "success" | "warning" | "danger" {
  if (status === "delivered") {
    return "success";
  }
  if (status === "delayed") {
    return "warning";
  }
  if (status === "exception") {
    return "danger";
  }
  if (status === "in_transit" || status === "assigned") {
    return "primary";
  }
  return "neutral";
}

function riskTone(
  riskLevel: DriverShipmentDetailView["riskLevel"],
): "neutral" | "success" | "warning" | "danger" {
  if (riskLevel === "high") {
    return "danger";
  }
  if (riskLevel === "medium") {
    return "warning";
  }
  if (riskLevel === "low") {
    return "success";
  }
  return "neutral";
}

function formatLabel(value: string): string {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
