import type {
  ShipmentCheckpointStatus,
  ShipmentPriority,
  ShipmentRiskLevel,
  ShipmentStatus,
} from "@starter/domain";

export type ShipmentCoordinate = {
  readonly latitude: number;
  readonly longitude: number;
};

export type ShipmentRouteStatus = "established" | "unavailable";

export type ShipmentMapCheckpoint = {
  readonly coordinates: ShipmentCoordinate;
  readonly label: string;
  readonly status: ShipmentCheckpointStatus;
};

export type ShipmentMapExceptionMarker = ShipmentCoordinate & {
  readonly label: string;
};

export type ShipmentMetricSummary = {
  readonly activeCount: number;
  readonly atRiskCount: number;
  readonly deliveredThisWeekCount: number;
  readonly inTransitCount: number;
  readonly onTimeRate: number;
};

export type ShipmentChartTone = "danger" | "info" | "neutral" | "success" | "warning";

export type ShipmentChartDatum = {
  readonly count: number;
  readonly label: string;
  readonly tone: ShipmentChartTone;
};

export type ShipmentTimelineEvent = {
  readonly createdAt: number;
  readonly description: string;
  readonly label: string;
  readonly visibility: "customer" | "internal";
};

export type ShipmentFormInitialValues = {
  readonly contactReference?: string | undefined;
  readonly deliveryWindowEnd: string;
  readonly deliveryWindowStart: string;
  readonly destinationName: string;
  readonly originName: string;
  readonly priority: ShipmentPriority;
};

export type ShipmentStatusView = ShipmentStatus;
export type ShipmentRiskView = ShipmentRiskLevel;

export type CustomerShipmentState = "empty" | "error" | "loading" | "ready";

export type CustomerShipmentProofOfDelivery = {
  readonly confirmationType: "photo_confirmed" | "signature_on_file";
  readonly receivedAt: number;
  readonly recipientName: string;
};

export type CustomerShipmentSummary = {
  readonly currentEta: number;
  readonly customerVisibleException?: string | undefined;
  readonly deliveryWindowEnd: number;
  readonly deliveryWindowStart: number;
  readonly destinationName: string;
  readonly exceptionMarkers?: readonly ShipmentMapExceptionMarker[] | undefined;
  readonly id: string;
  readonly laneLabel: string;
  readonly originName: string;
  readonly priority: ShipmentPriority;
  readonly referenceCode: string;
  readonly riskLevel: ShipmentRiskView;
  readonly riskReason: string;
  readonly routePreview: readonly ShipmentMapCheckpoint[];
  readonly routeStatus?: ShipmentRouteStatus | undefined;
  readonly routeUnavailableReason?: string | undefined;
  readonly status: ShipmentStatusView;
};

export type CustomerShipmentDetailView = CustomerShipmentSummary & {
  readonly proofOfDelivery: CustomerShipmentProofOfDelivery | null;
  readonly routeGeometry?: readonly ShipmentCoordinate[] | undefined;
  readonly timelineEvents: readonly ShipmentTimelineEvent[];
};
