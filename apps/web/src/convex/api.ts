import { api } from "../../../../convex/_generated/api.js";
import type { FunctionReference, PaginationResult } from "convex/server";
import type { GenericId } from "convex/values";

export type ProofOfDeliveryId = GenericId<"proofsOfDelivery">;
export type ShipmentCheckpointId = GenericId<"shipmentCheckpoints">;
export type ShipmentEventId = GenericId<"shipmentEvents">;
export type ShipmentExceptionId = GenericId<"shipmentExceptions">;
export type ShipmentId = GenericId<"shipments">;
export type UserId = GenericId<"users">;
export type DemoRole = "admin" | "customer" | "driver";

export type InternalUser = {
  readonly _creationTime: number;
  readonly _id: UserId;
  readonly createdAt: number;
  readonly displayName?: string;
  readonly email?: string;
  readonly externalAuthId: string;
  readonly externalAuthProvider: "clerk" | "test";
  readonly imageUrl?: string;
  readonly lastSeenAt?: number;
  readonly updatedAt: number;
};

export type DemoAccessSummary = {
  readonly membershipIds: readonly GenericId<"memberships">[];
  readonly roles: readonly DemoRole[];
  readonly userId: UserId;
};

export type ShipmentStatus =
  | "draft"
  | "booked"
  | "assigned"
  | "in_transit"
  | "delayed"
  | "exception"
  | "delivered"
  | "archived";

export type ShipmentPriority = "standard" | "expedited" | "critical";
export type ShipmentRiskLevel = "none" | "low" | "medium" | "high";
export type ShipmentRouteStatus = "established" | "unavailable";
export type ShipmentCheckpointStatus = "pending" | "arrived" | "completed" | "missed";
export type ShipmentExceptionSeverity = "low" | "medium" | "high";
export type ShipmentExceptionStatus = "open" | "acknowledged" | "resolved";
export type ShipmentExceptionKind =
  | "traffic_delay"
  | "address_issue"
  | "customer_unavailable"
  | "customs_hold"
  | "temperature_alert"
  | "vehicle_issue"
  | "proof_of_delivery_issue";
export type ShipmentEventKind =
  | "shipment_created"
  | "shipment_assigned"
  | "checkpoint_completed"
  | "exception_reported"
  | "exception_acknowledged"
  | "exception_resolved"
  | "eta_adjusted"
  | "status_updated"
  | "internal_note_added"
  | "proof_of_delivery_submitted";

export type ShipmentDoc = {
  readonly _creationTime: number;
  readonly _id: ShipmentId;
  readonly archived: boolean;
  readonly assignedDriverUserId?: UserId;
  readonly contactReference?: string;
  readonly createdAt: number;
  readonly currentEta: number;
  readonly deliveryWindowEnd: number;
  readonly deliveryWindowStart: number;
  readonly destinationPlace?: ShipmentGeocodedPlace;
  readonly destinationName: string;
  readonly laneLabel: string;
  readonly latestEventAt?: number;
  readonly originPlace?: ShipmentGeocodedPlace;
  readonly originName: string;
  readonly ownerOrganizationId: GenericId<"organizations">;
  readonly plannedPickupWindowEnd: number;
  readonly plannedPickupWindowStart: number;
  readonly priority: ShipmentPriority;
  readonly referenceCode: string;
  readonly riskLevel: ShipmentRiskLevel;
  readonly riskReason: string;
  readonly routeDistanceMeters?: number;
  readonly routeDurationSeconds?: number;
  readonly routeFailureReason?: string;
  readonly routeProvider?: string;
  readonly routeStatus?: ShipmentRouteStatus;
  readonly status: ShipmentStatus;
  readonly updatedAt: number;
};

export type ShipmentCoordinate = {
  readonly latitude: number;
  readonly longitude: number;
};

export type ShipmentGeocodedPlace = {
  readonly coordinates: ShipmentCoordinate;
  readonly label: string;
  readonly provider: string;
  readonly providerPlaceId?: string;
};

export type ShipmentCheckpointDoc = {
  readonly _creationTime: number;
  readonly _id: ShipmentCheckpointId;
  readonly completedAt?: number;
  readonly coordinates: ShipmentCoordinate;
  readonly createdAt: number;
  readonly label: string;
  readonly plannedTime: number;
  readonly sequence: number;
  readonly shipmentId: ShipmentId;
  readonly status: ShipmentCheckpointStatus;
  readonly updatedAt: number;
};

export type ShipmentSummaryDoc = ShipmentDoc & {
  readonly routePreview: readonly ShipmentCheckpointDoc[];
};

export type ShipmentRouteGeometryDoc = {
  readonly _creationTime: number;
  readonly _id: GenericId<"shipmentRouteGeometries">;
  readonly coordinates: readonly ShipmentCoordinate[];
  readonly createdAt: number;
  readonly distanceMeters: number;
  readonly durationSeconds: number;
  readonly provider: string;
  readonly shipmentId: ShipmentId;
  readonly updatedAt: number;
};

export type ShipmentEventDoc = {
  readonly _creationTime: number;
  readonly _id: ShipmentEventId;
  readonly actorUserId?: UserId;
  readonly createdAt: number;
  readonly customerVisibleMessage?: string;
  readonly eventKind: ShipmentEventKind;
  readonly internalMessage?: string;
  readonly shipmentId: ShipmentId;
};

export type ShipmentExceptionDoc = {
  readonly _creationTime: number;
  readonly _id: ShipmentExceptionId;
  readonly assignedAdminUserId?: UserId;
  readonly createdAt: number;
  readonly description: string;
  readonly kind: ShipmentExceptionKind;
  readonly reportedByUserId?: UserId;
  readonly resolutionNote?: string;
  readonly resolvedAt?: number;
  readonly severity: ShipmentExceptionSeverity;
  readonly shipmentId: ShipmentId;
  readonly status: ShipmentExceptionStatus;
  readonly updatedAt: number;
};

export type ProofOfDeliveryDoc = {
  readonly _creationTime: number;
  readonly _id: ProofOfDeliveryId;
  readonly confirmationType: "signature_on_file" | "photo_confirmed";
  readonly createdAt: number;
  readonly driverUserId: UserId;
  readonly receivedAt: number;
  readonly recipientName: string;
  readonly shipmentId: ShipmentId;
};

export type ShipmentDetail = {
  readonly checkpoints: readonly ShipmentCheckpointDoc[];
  readonly events: readonly ShipmentEventDoc[];
  readonly exceptions: readonly ShipmentExceptionDoc[];
  readonly proofOfDelivery: ProofOfDeliveryDoc | null;
  readonly routeGeometry: ShipmentRouteGeometryDoc | null;
  readonly shipment: ShipmentDoc;
};

export type ShipmentPage = PaginationResult<ShipmentSummaryDoc>;
export type DriverTodayResult = {
  readonly shipments: readonly ShipmentDoc[];
};
export type AdminOperationsResult = {
  readonly driverWorkload: readonly {
    readonly activeShipmentCount: number;
    readonly driverUserId: string;
  }[];
  readonly exceptions: readonly ShipmentExceptionDoc[];
  readonly shipments: readonly ShipmentSummaryDoc[];
};

export type ShipmentCreateInput = {
  readonly contactReference?: string;
  readonly currentEta: number;
  readonly deliveryWindowEnd: number;
  readonly deliveryWindowStart: number;
  readonly destinationPlace?: ShipmentGeocodedPlace;
  readonly destinationName: string;
  readonly laneLabel: string;
  readonly originPlace?: ShipmentGeocodedPlace;
  readonly originName: string;
  readonly plannedPickupWindowEnd: number;
  readonly plannedPickupWindowStart: number;
  readonly priority: ShipmentPriority;
  readonly routePlan?: ShipmentRoutePlan;
};

export type ShipmentRoutePlan =
  | {
      readonly checkpoints: readonly {
        readonly coordinates: ShipmentCoordinate;
        readonly label: string;
      }[];
      readonly distanceMeters: number;
      readonly durationSeconds: number;
      readonly geometry: readonly ShipmentCoordinate[];
      readonly provider: string;
      readonly status: "established";
    }
  | {
      readonly provider: string;
      readonly reason: string;
      readonly status: "unavailable";
    };

export const webApi = {
  shipments: {
    acknowledgeException: api.shipments.acknowledgeException as FunctionReference<
      "mutation",
      "public",
      { readonly exceptionId: ShipmentExceptionId; readonly shipmentId: ShipmentId },
      ShipmentExceptionId
    >,
    addInternalNote: api.shipments.addInternalNote as FunctionReference<
      "mutation",
      "public",
      { readonly internalMessage: string; readonly shipmentId: ShipmentId },
      ShipmentEventId
    >,
    adjustEtaAndCustomerStatus: api.shipments.adjustEtaAndCustomerStatus as FunctionReference<
      "mutation",
      "public",
      {
        readonly currentEta: number;
        readonly customerVisibleMessage?: string;
        readonly shipmentId: ShipmentId;
        readonly status: ShipmentStatus;
      },
      ShipmentId
    >,
    adminGet: api.shipments.adminGet as FunctionReference<
      "query",
      "public",
      { readonly shipmentId: ShipmentId },
      ShipmentDetail | null
    >,
    adminOperations: api.shipments.adminOperations as FunctionReference<
      "query",
      "public",
      Record<string, never>,
      AdminOperationsResult
    >,
    archiveOrCancel: api.shipments.archiveOrCancel as FunctionReference<
      "mutation",
      "public",
      { readonly shipmentId: ShipmentId },
      ShipmentId
    >,
    assignDriver: api.shipments.assignDriver as FunctionReference<
      "mutation",
      "public",
      { readonly driverUserId: UserId; readonly shipmentId: ShipmentId },
      ShipmentId
    >,
    completeCheckpoint: api.shipments.completeCheckpoint as FunctionReference<
      "mutation",
      "public",
      { readonly checkpointId: ShipmentCheckpointId; readonly shipmentId: ShipmentId },
      ShipmentCheckpointId
    >,
    create: api.shipments.create as FunctionReference<
      "mutation",
      "public",
      ShipmentCreateInput,
      ShipmentId
    >,
    customerGet: api.shipments.customerGet as FunctionReference<
      "query",
      "public",
      { readonly shipmentId: ShipmentId },
      ShipmentDetail | null
    >,
    customerList: api.shipments.customerList as FunctionReference<
      "query",
      "public",
      { readonly cursor?: string; readonly numItems: number },
      ShipmentPage
    >,
    driverGet: api.shipments.driverGet as FunctionReference<
      "query",
      "public",
      { readonly shipmentId: ShipmentId },
      ShipmentDetail | null
    >,
    driverToday: api.shipments.driverToday as FunctionReference<
      "query",
      "public",
      Record<string, never>,
      DriverTodayResult
    >,
    reportException: api.shipments.reportException as FunctionReference<
      "mutation",
      "public",
      {
        readonly description: string;
        readonly kind: ShipmentExceptionKind;
        readonly severity: ShipmentExceptionSeverity;
        readonly shipmentId: ShipmentId;
      },
      ShipmentExceptionId
    >,
    resolveException: api.shipments.resolveException as FunctionReference<
      "mutation",
      "public",
      {
        readonly exceptionId: ShipmentExceptionId;
        readonly resolutionNote: string;
        readonly shipmentId: ShipmentId;
      },
      ShipmentExceptionId
    >,
    submitProofOfDelivery: api.shipments.submitProofOfDelivery as FunctionReference<
      "mutation",
      "public",
      {
        readonly confirmationType: ProofOfDeliveryDoc["confirmationType"];
        readonly recipientName: string;
        readonly shipmentId: ShipmentId;
      },
      ProofOfDeliveryId
    >,
    updateMetadata: api.shipments.updateMetadata as FunctionReference<
      "mutation",
      "public",
      Partial<ShipmentCreateInput> & { readonly shipmentId: ShipmentId },
      ShipmentId
    >,
  },
  users: {
    assignDemoRoles: api.users.assignDemoRoles as FunctionReference<
      "mutation",
      "public",
      { readonly roles: readonly DemoRole[] },
      DemoAccessSummary
    >,
    current: api.users.current as FunctionReference<
      "query",
      "public",
      Record<string, never>,
      InternalUser | null
    >,
    currentDemoAccess: api.users.currentDemoAccess as FunctionReference<
      "query",
      "public",
      Record<string, never>,
      DemoAccessSummary | null
    >,
    ensureCurrentUser: api.users.ensureCurrentUser as FunctionReference<
      "mutation",
      "public",
      Record<string, never>,
      UserId
    >,
  },
} as const;
