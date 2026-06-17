import { api } from "../../../../convex/_generated/api.js";
import type { FunctionReference, PaginationResult } from "convex/server";
import type { GenericId } from "convex/values";

export type ProjectId = GenericId<"projects">;
export type ProofOfDeliveryId = GenericId<"proofsOfDelivery">;
export type ShipmentCheckpointId = GenericId<"shipmentCheckpoints">;
export type ShipmentEventId = GenericId<"shipmentEvents">;
export type ShipmentExceptionId = GenericId<"shipmentExceptions">;
export type ShipmentId = GenericId<"shipments">;
export type UserId = GenericId<"users">;

export type ProjectDoc = {
  readonly _creationTime: number;
  readonly _id: ProjectId;
  readonly createdAt: number;
  readonly description?: string | undefined;
  readonly name: string;
  readonly ownerUserId: UserId;
  readonly status: "active" | "archived";
  readonly updatedAt: number;
};

export type InternalUser = {
  readonly _creationTime: number;
  readonly _id: UserId;
  readonly createdAt: number;
  readonly displayName?: string | undefined;
  readonly email?: string | undefined;
  readonly externalAuthId: string;
  readonly externalAuthProvider: "clerk" | "test";
  readonly imageUrl?: string | undefined;
  readonly lastSeenAt?: number | undefined;
  readonly updatedAt: number;
};

export type ProjectPage = PaginationResult<ProjectDoc>;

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
  readonly assignedDriverUserId?: UserId | undefined;
  readonly contactReference?: string | undefined;
  readonly createdAt: number;
  readonly currentEta: number;
  readonly deliveryWindowEnd: number;
  readonly deliveryWindowStart: number;
  readonly destinationName: string;
  readonly laneLabel: string;
  readonly latestEventAt?: number | undefined;
  readonly originName: string;
  readonly ownerOrganizationId: GenericId<"organizations">;
  readonly plannedPickupWindowEnd: number;
  readonly plannedPickupWindowStart: number;
  readonly priority: ShipmentPriority;
  readonly referenceCode: string;
  readonly riskLevel: ShipmentRiskLevel;
  readonly riskReason: string;
  readonly status: ShipmentStatus;
  readonly updatedAt: number;
};

export type ShipmentCheckpointDoc = {
  readonly _creationTime: number;
  readonly _id: ShipmentCheckpointId;
  readonly completedAt?: number | undefined;
  readonly coordinates: {
    readonly latitude: number;
    readonly longitude: number;
  };
  readonly createdAt: number;
  readonly label: string;
  readonly plannedTime: number;
  readonly sequence: number;
  readonly shipmentId: ShipmentId;
  readonly status: ShipmentCheckpointStatus;
  readonly updatedAt: number;
};

export type ShipmentEventDoc = {
  readonly _creationTime: number;
  readonly _id: ShipmentEventId;
  readonly actorUserId?: UserId | undefined;
  readonly createdAt: number;
  readonly customerVisibleMessage?: string | undefined;
  readonly eventKind: ShipmentEventKind;
  readonly internalMessage?: string | undefined;
  readonly shipmentId: ShipmentId;
};

export type ShipmentExceptionDoc = {
  readonly _creationTime: number;
  readonly _id: ShipmentExceptionId;
  readonly assignedAdminUserId?: UserId | undefined;
  readonly createdAt: number;
  readonly description: string;
  readonly kind: ShipmentExceptionKind;
  readonly reportedByUserId?: UserId | undefined;
  readonly resolutionNote?: string | undefined;
  readonly resolvedAt?: number | undefined;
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
  readonly shipment: ShipmentDoc;
};

export type ShipmentPage = PaginationResult<ShipmentDoc>;
export type DriverTodayResult = {
  readonly shipments: readonly ShipmentDoc[];
};
export type AdminOperationsResult = {
  readonly driverWorkload: readonly {
    readonly activeShipmentCount: number;
    readonly driverUserId: string;
  }[];
  readonly exceptions: readonly ShipmentExceptionDoc[];
  readonly shipments: readonly ShipmentDoc[];
};

export type ShipmentCreateInput = {
  readonly contactReference?: string | undefined;
  readonly currentEta: number;
  readonly deliveryWindowEnd: number;
  readonly deliveryWindowStart: number;
  readonly destinationName: string;
  readonly laneLabel: string;
  readonly originName: string;
  readonly plannedPickupWindowEnd: number;
  readonly plannedPickupWindowStart: number;
  readonly priority: ShipmentPriority;
};

export const mobileApi = {
  projects: {
    archive: api.projects.archive as FunctionReference<
      "mutation",
      "public",
      { readonly projectId: ProjectId },
      ProjectId
    >,
    create: api.projects.create as FunctionReference<
      "mutation",
      "public",
      { readonly description?: string | undefined; readonly name: string },
      ProjectId
    >,
    get: api.projects.get as FunctionReference<
      "query",
      "public",
      { readonly projectId: ProjectId },
      ProjectDoc | null
    >,
    list: api.projects.list as FunctionReference<
      "query",
      "public",
      { readonly cursor?: string | undefined; readonly numItems: number },
      ProjectPage
    >,
    update: api.projects.update as FunctionReference<
      "mutation",
      "public",
      {
        readonly description?: string | undefined;
        readonly name: string;
        readonly projectId: ProjectId;
      },
      ProjectId
    >,
  },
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
        readonly customerVisibleMessage?: string | undefined;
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
      { readonly cursor?: string | undefined; readonly numItems: number },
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
    current: api.users.current as FunctionReference<
      "query",
      "public",
      Record<string, never>,
      InternalUser | null
    >,
    ensureCurrentUser: api.users.ensureCurrentUser as FunctionReference<
      "mutation",
      "public",
      Record<string, never>,
      UserId
    >,
  },
} as const;
