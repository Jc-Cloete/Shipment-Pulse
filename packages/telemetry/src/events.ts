import type { TelemetryContext } from "./context.js";
import { sanitizeTelemetryAttributes } from "./redaction.js";

export const telemetryStatuses = ["ok", "error"] as const;
export const telemetryEventNames = [
  "auth.bootstrap.completed",
  "auth.bootstrap.started",
  "mutation.failed",
  "project.archived",
  "project.archive.attempted",
  "project.archive.failed",
  "project.archive.succeeded",
  "project.created",
  "project.create.attempted",
  "project.create.failed",
  "project.create.succeeded",
  "project.list.loaded",
  "project.updated",
  "project.update.attempted",
  "project.update.failed",
  "project.update.succeeded",
  "route.viewed",
  "shipment.checkpoint.completed",
  "shipment.created",
  "shipment.detail.viewed",
  "shipment.driver_assignment.changed",
  "shipment.exception.acknowledged",
  "shipment.exception.reported",
  "shipment.exception.resolved",
  "shipment.list.viewed",
  "shipment.proof_of_delivery.submitted",
  "shipment.updated",
  "ui.error.shown",
] as const;

export type TelemetryStatus = (typeof telemetryStatuses)[number];
export type TelemetryAttributeValue = string | number | boolean;
export type TelemetrySource =
  | "auth"
  | "project-detail"
  | "project-form"
  | "project-list"
  | "projects-index"
  | "admin-shipment-detail"
  | "admin-shipments"
  | "driver-shipment-detail"
  | "driver-today"
  | "shipment-detail"
  | "shipment-form"
  | "shipments-index";

export type ShipmentTelemetryStatus =
  | "draft"
  | "booked"
  | "assigned"
  | "in_transit"
  | "delayed"
  | "exception"
  | "delivered"
  | "archived";

export type ShipmentTelemetryRiskLevel = "none" | "low" | "medium" | "high";

export type TelemetryEventName = (typeof telemetryEventNames)[number];

export type TelemetryEvent = {
  readonly attributes: Readonly<Record<string, TelemetryAttributeValue>>;
  readonly context: TelemetryContext;
  readonly name: TelemetryEventName;
  readonly status: TelemetryStatus;
  readonly timestampMs: number;
};

export type TelemetryEventInput = {
  readonly attributes: Record<string, TelemetryAttributeValue>;
  readonly context: TelemetryContext;
  readonly name: TelemetryEventName;
  readonly status?: TelemetryStatus | undefined;
  readonly timestampMs?: number | undefined;
};

export function createTelemetryEvent(input: TelemetryEventInput): TelemetryEvent {
  return {
    attributes: sanitizeTelemetryAttributes(input.attributes),
    context: input.context,
    name: input.name,
    status: input.status ?? "ok",
    timestampMs: input.timestampMs ?? Date.now(),
  };
}

type BuilderBase = {
  readonly context: TelemetryContext;
  readonly timestampMs?: number | undefined;
};

type ShipmentEventInput = BuilderBase & {
  readonly checkpointCount: number;
  readonly exceptionCount: number;
  readonly referenceCode: string;
  readonly riskLevel: ShipmentTelemetryRiskLevel;
  readonly routeOrScreen: string;
  readonly shipmentId: string;
  readonly source: Extract<
    TelemetrySource,
    | "admin-shipment-detail"
    | "admin-shipments"
    | "driver-shipment-detail"
    | "driver-today"
    | "shipment-detail"
    | "shipment-form"
    | "shipments-index"
  >;
  readonly status: ShipmentTelemetryStatus;
};

export function recordRouteViewed(
  input: BuilderBase & { readonly routeOrScreen: string },
): TelemetryEvent {
  return createTelemetryEvent({
    attributes: { routeOrScreen: input.routeOrScreen },
    context: { ...input.context, routeOrScreen: input.routeOrScreen },
    name: "route.viewed",
    timestampMs: input.timestampMs,
  });
}

export function recordAuthBootstrapStarted(input: BuilderBase): TelemetryEvent {
  return createTelemetryEvent({
    attributes: {},
    context: input.context,
    name: "auth.bootstrap.started",
    timestampMs: input.timestampMs,
  });
}

export function recordAuthBootstrapCompleted(
  input: BuilderBase & { readonly internalUserId?: string | undefined },
): TelemetryEvent {
  return createTelemetryEvent({
    attributes: input.internalUserId === undefined ? {} : { internalUserId: input.internalUserId },
    context:
      input.internalUserId === undefined
        ? input.context
        : { ...input.context, internalUserId: input.internalUserId },
    name: "auth.bootstrap.completed",
    timestampMs: input.timestampMs,
  });
}

export function recordProjectListLoaded(
  input: BuilderBase & {
    readonly projectCount: number;
    readonly source: Extract<TelemetrySource, "projects-index">;
  },
): TelemetryEvent {
  return createTelemetryEvent({
    attributes: { projectCount: input.projectCount, source: input.source },
    context: input.context,
    name: "project.list.loaded",
    timestampMs: input.timestampMs,
  });
}

export function recordProjectCreated(
  input: BuilderBase & {
    readonly nameLength: number;
    readonly projectId: string;
    readonly source: Extract<TelemetrySource, "project-form">;
  },
): TelemetryEvent {
  return createTelemetryEvent({
    attributes: {
      nameLength: input.nameLength,
      projectId: input.projectId,
      source: input.source,
    },
    context: input.context,
    name: "project.created",
    timestampMs: input.timestampMs,
  });
}

export function recordProjectUpdated(
  input: BuilderBase & {
    readonly nameLength: number;
    readonly projectId: string;
    readonly source: Extract<TelemetrySource, "project-detail">;
  },
): TelemetryEvent {
  return createTelemetryEvent({
    attributes: {
      nameLength: input.nameLength,
      projectId: input.projectId,
      source: input.source,
    },
    context: input.context,
    name: "project.updated",
    timestampMs: input.timestampMs,
  });
}

export function recordProjectArchived(
  input: BuilderBase & {
    readonly projectId: string;
    readonly source: Extract<TelemetrySource, "project-detail" | "project-list">;
  },
): TelemetryEvent {
  return createTelemetryEvent({
    attributes: { projectId: input.projectId, source: input.source },
    context: input.context,
    name: "project.archived",
    timestampMs: input.timestampMs,
  });
}

export function recordShipmentListViewed(input: ShipmentEventInput): TelemetryEvent {
  return createShipmentTelemetryEvent("shipment.list.viewed", input);
}

export function recordShipmentDetailViewed(input: ShipmentEventInput): TelemetryEvent {
  return createShipmentTelemetryEvent("shipment.detail.viewed", input);
}

export function recordShipmentCreated(input: ShipmentEventInput): TelemetryEvent {
  return createShipmentTelemetryEvent("shipment.created", input);
}

export function recordShipmentUpdated(input: ShipmentEventInput): TelemetryEvent {
  return createShipmentTelemetryEvent("shipment.updated", input);
}

export function recordDriverAssignmentChanged(input: ShipmentEventInput): TelemetryEvent {
  return createShipmentTelemetryEvent("shipment.driver_assignment.changed", input);
}

export function recordCheckpointCompleted(input: ShipmentEventInput): TelemetryEvent {
  return createShipmentTelemetryEvent("shipment.checkpoint.completed", input);
}

export function recordExceptionReported(input: ShipmentEventInput): TelemetryEvent {
  return createShipmentTelemetryEvent("shipment.exception.reported", input);
}

export function recordExceptionAcknowledged(input: ShipmentEventInput): TelemetryEvent {
  return createShipmentTelemetryEvent("shipment.exception.acknowledged", input);
}

export function recordExceptionResolved(input: ShipmentEventInput): TelemetryEvent {
  return createShipmentTelemetryEvent("shipment.exception.resolved", input);
}

export function recordProofOfDeliverySubmitted(input: ShipmentEventInput): TelemetryEvent {
  return createShipmentTelemetryEvent("shipment.proof_of_delivery.submitted", input);
}

export function recordMutationFailed(
  input: BuilderBase & {
    readonly code: string;
    readonly mutationName: string;
    readonly safeMessage: string;
  },
): TelemetryEvent {
  return createTelemetryEvent({
    attributes: {
      code: input.code,
      mutationName: input.mutationName,
      safeMessage: input.safeMessage,
    },
    context: input.context,
    name: "mutation.failed",
    status: "error",
    timestampMs: input.timestampMs,
  });
}

export function recordUiErrorShown(
  input: BuilderBase & { readonly errorName: string; readonly surface: string },
): TelemetryEvent {
  return createTelemetryEvent({
    attributes: { errorName: input.errorName, surface: input.surface },
    context: input.context,
    name: "ui.error.shown",
    status: "error",
    timestampMs: input.timestampMs,
  });
}

function createShipmentTelemetryEvent(
  name: Extract<TelemetryEventName, `shipment.${string}`>,
  input: ShipmentEventInput,
): TelemetryEvent {
  return createTelemetryEvent({
    attributes: {
      checkpointCount: input.checkpointCount,
      exceptionCount: input.exceptionCount,
      referenceCode: input.referenceCode,
      riskLevel: input.riskLevel,
      routeOrScreen: input.routeOrScreen,
      shipmentId: input.shipmentId,
      source: input.source,
      status: input.status,
    },
    context: { ...input.context, routeOrScreen: input.routeOrScreen },
    name,
    timestampMs: input.timestampMs,
  });
}
