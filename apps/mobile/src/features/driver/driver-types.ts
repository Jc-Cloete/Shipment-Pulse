import type {
  ShipmentCheckpointStatus,
  ShipmentExceptionKind,
  ShipmentExceptionSeverity,
  ShipmentRiskLevel,
  ShipmentStatus,
} from "@starter/domain";

export type DriverShipmentState = "empty" | "error" | "loading" | "ready";

export type DriverPendingAction = "checkpoint" | "issue" | "pod";

export type DriverActionMessage = {
  readonly source: DriverPendingAction;
  readonly text: string;
  readonly tone: "danger" | "success";
};

export type DriverShipmentSummary = {
  readonly currentEta: number;
  readonly id: string;
  readonly laneLabel: string;
  readonly nextStopLabel: string;
  readonly referenceCode: string;
  readonly riskLevel: ShipmentRiskLevel;
  readonly status: ShipmentStatus;
};

export type DriverCheckpoint = {
  readonly id: string;
  readonly label: string;
  readonly plannedTime: number;
  readonly status: ShipmentCheckpointStatus;
};

export type DriverShipmentDetailView = Omit<DriverShipmentSummary, "nextStopLabel"> & {
  readonly checkpoints: readonly DriverCheckpoint[];
  readonly destinationName: string;
  readonly originName: string;
};

export type IssueReportValues = {
  readonly description: string;
  readonly kind: ShipmentExceptionKind;
  readonly severity: ShipmentExceptionSeverity;
};

export type ProofOfDeliveryValues = {
  readonly confirmationType: "photo_confirmed" | "signature_on_file";
  readonly recipientName: string;
};
