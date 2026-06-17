import { formatDateTime, testIds } from "@starter/core";
import { Button, EmptyState, ErrorState, LoadingState, Stack } from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { IssueReportForm } from "./IssueReportForm";
import { ProofOfDeliveryForm } from "./ProofOfDeliveryForm";
import type {
  DriverPendingAction,
  DriverShipmentDetailView,
  DriverShipmentState,
  IssueReportValues,
  ProofOfDeliveryValues,
} from "./driver-types";

export type DriverShipmentDetailProps = {
  readonly actionMessage?: string | undefined;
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

  return (
    <Stack gap="lg">
      <View>
        <Text>{detail.referenceCode}</Text>
        <Text>{detail.laneLabel}</Text>
        <Text>
          {detail.originName} to {detail.destinationName}
        </Text>
        <Text>ETA {formatDateTime(detail.currentEta)}</Text>
        <Text>
          {detail.status} · Risk {detail.riskLevel}
        </Text>
      </View>
      {actionMessage === undefined ? null : <Text>{actionMessage}</Text>}
      <View>
        <Text>
          Next action:{" "}
          {nextCheckpoint === undefined
            ? "Submit proof of delivery"
            : `Complete ${nextCheckpoint.label}`}
        </Text>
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
      </View>
      <View>
        <Text>Stops</Text>
        {detail.checkpoints.map((checkpoint) => (
          <Text key={checkpoint.id}>
            {checkpoint.label} · {checkpoint.status} · {formatDateTime(checkpoint.plannedTime)}
          </Text>
        ))}
      </View>
      <View>
        <Text>Report issue</Text>
        <IssueReportForm onSubmit={onReportIssue} pending={pendingAction === "issue"} />
      </View>
      <View>
        <Text>Proof of delivery</Text>
        <ProofOfDeliveryForm onSubmit={onSubmitProofOfDelivery} pending={pendingAction === "pod"} />
      </View>
    </Stack>
  );
}
