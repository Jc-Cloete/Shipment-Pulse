import type {
  ShipmentExceptionKind,
  ShipmentExceptionSeverity,
  ShipmentExceptionStatus,
  ShipmentPriority,
  ShipmentRiskLevel,
  ShipmentStatus,
} from "@starter/domain";
import type {
  ShipmentCoordinate,
  ShipmentMapCheckpoint,
  ShipmentRouteStatus,
  ShipmentTimelineEvent,
} from "../shipments/index.js";

export type AdminRouteState = "empty" | "error" | "forbidden" | "loading" | "ready";

export type AdminDriverOption = {
  readonly displayName: string;
  readonly userId: string;
};

export type AdminShipmentSummary = {
  readonly assignedDriverUserId?: string | undefined;
  readonly currentEta: number;
  readonly destinationName: string;
  readonly id: string;
  readonly laneLabel: string;
  readonly originName: string;
  readonly referenceCode: string;
  readonly riskLevel: ShipmentRiskLevel;
  readonly riskReason: string;
  readonly routePreview: readonly ShipmentMapCheckpoint[];
  readonly routeStatus?: ShipmentRouteStatus | undefined;
  readonly routeUnavailableReason?: string | undefined;
  readonly status: ShipmentStatus;
  readonly updatedAt: number;
};

export type AdminExceptionItem = {
  readonly createdAt: number;
  readonly description: string;
  readonly id: string;
  readonly kind: ShipmentExceptionKind;
  readonly referenceCode: string;
  readonly riskLevel: ShipmentRiskLevel;
  readonly severity: ShipmentExceptionSeverity;
  readonly shipmentId: string;
  readonly status: ShipmentExceptionStatus;
};

export type AdminDriverWorkload = {
  readonly activeShipmentCount: number;
  readonly displayName: string;
  readonly userId: string;
};

export type AdminOperationsView = {
  readonly driverWorkload: readonly AdminDriverWorkload[];
  readonly exceptions: readonly AdminExceptionItem[];
  readonly shipments: readonly AdminShipmentSummary[];
};

export type AdminShipmentDetailView = AdminShipmentSummary & {
  readonly events: readonly ShipmentTimelineEvent[];
  readonly exceptions: readonly AdminExceptionItem[];
  readonly priority: ShipmentPriority;
  readonly routeGeometry?: readonly ShipmentCoordinate[] | undefined;
};

export type AdminPendingAction = "acknowledge" | "assign" | "eta" | "note" | "resolve";

export type AdminResolveExceptionValues = {
  readonly customerVisibleUpdate?: string | undefined;
  readonly internalNote: string;
};
