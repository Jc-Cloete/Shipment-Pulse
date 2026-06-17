import {
  assertSafeTelemetryAttributes,
  telemetryEnvironments,
  telemetryEventNames,
  telemetryPlatforms,
  telemetrySpanStatuses,
  telemetryStatuses,
  type SafeStateSnapshot,
  type SessionId,
  type SpanId,
  type TelemetryAttributeValue,
  type TelemetryContext,
  type TelemetryEnvelope,
  type TelemetryError,
  type TelemetryEvent,
  type TelemetrySpan,
  type TraceId,
} from "@starter/telemetry";
import { z } from "zod";

export type TelemetryValidationResult =
  | { readonly ok: true; readonly envelope: TelemetryEnvelope }
  | { readonly ok: false; readonly reason: string };

const finiteNumberSchema = z.number();
const telemetryAttributeValueSchema: z.ZodType<TelemetryAttributeValue> = z.union([
  z.string(),
  z.number(),
  z.boolean(),
]);
const telemetryAttributesSchema = z
  .record(z.string(), telemetryAttributeValueSchema)
  .superRefine((attributes, context) => {
    try {
      assertSafeTelemetryAttributes(attributes);
    } catch (error) {
      context.addIssue({
        code: "custom",
        message: error instanceof Error ? error.message : "Unsafe telemetry attributes",
      });
    }
  });

const traceIdSchema = z
  .string()
  .regex(/^trace_[A-Za-z0-9_-]+$/)
  .transform((value): TraceId => value as TraceId);
const sessionIdSchema = z
  .string()
  .regex(/^session_[A-Za-z0-9_-]+$/)
  .transform((value): SessionId => value as SessionId);
const spanIdSchema = z
  .string()
  .regex(/^span_[A-Za-z0-9_-]+$/)
  .transform((value): SpanId => value as SpanId);

const contextSchema: z.ZodType<TelemetryContext> = z.strictObject({
  appVersion: z.string().min(1),
  environment: z.enum(telemetryEnvironments),
  gitSha: z.string().min(1),
  internalUserId: z.string().min(1).optional(),
  operationName: z.string().min(1),
  platform: z.enum(telemetryPlatforms),
  routeOrScreen: z.string().min(1),
  sessionId: sessionIdSchema,
  startedAtMs: finiteNumberSchema,
  traceId: traceIdSchema,
});

const eventSchema: z.ZodType<TelemetryEvent> = z.strictObject({
  attributes: telemetryAttributesSchema,
  context: contextSchema,
  name: z.enum(telemetryEventNames),
  status: z.enum(telemetryStatuses),
  timestampMs: finiteNumberSchema,
});

const spanSchema: z.ZodType<TelemetrySpan> = z.strictObject({
  endedAtMs: finiteNumberSchema.optional(),
  name: z.string().min(1),
  parentSpanId: spanIdSchema.optional(),
  routeOrScreen: z.string().min(1),
  spanId: spanIdSchema,
  startedAtMs: finiteNumberSchema,
  status: z.enum(telemetrySpanStatuses),
  traceId: traceIdSchema,
});

const errorSchema: z.ZodType<TelemetryError> = z.strictObject({
  code: z.string().min(1).optional(),
  name: z.string().min(1),
  safeMessage: z.string().min(1),
  spanId: spanIdSchema.optional(),
  timestampMs: finiteNumberSchema,
  traceId: traceIdSchema,
});

const projectSnapshotSchema = z.strictObject({
  archived: z.boolean(),
  descriptionLength: z.number().int().nonnegative().optional(),
  nameLength: z.number().int().nonnegative(),
  projectId: z.string().min(1),
});

const shipmentSnapshotSchema = z.strictObject({
  checkpointCount: z.number().int().nonnegative(),
  exceptionCount: z.number().int().nonnegative(),
  referenceCode: z.string().min(1),
  riskLevel: z.enum(["none", "low", "medium", "high"]),
  routeCheckpointCount: z.number().int().nonnegative(),
  shipmentId: z.string().min(1),
  status: z.enum([
    "draft",
    "booked",
    "assigned",
    "in_transit",
    "delayed",
    "exception",
    "delivered",
    "archived",
  ]),
});

const snapshotSchema: z.ZodType<SafeStateSnapshot> = z.union([
  projectSnapshotSchema,
  shipmentSnapshotSchema,
]);

const envelopeSchema: z.ZodType<TelemetryEnvelope> = z.strictObject({
  context: contextSchema,
  errors: z.array(errorSchema),
  events: z.array(eventSchema),
  snapshots: z.array(snapshotSchema),
  spans: z.array(spanSchema),
});

export function parseTelemetryEnvelope(input: unknown): TelemetryValidationResult {
  const result = envelopeSchema.safeParse(input);

  if (!result.success) {
    return {
      ok: false,
      reason: result.error.issues.map((issue) => issue.message).join("; "),
    };
  }

  if (!allNestedTraceIdsMatch(result.data)) {
    return { ok: false, reason: "Envelope contains mismatched trace identifiers" };
  }

  return { envelope: result.data, ok: true };
}

function allNestedTraceIdsMatch(envelope: TelemetryEnvelope): boolean {
  const traceId = envelope.context.traceId;

  return (
    envelope.events.every((event) => event.context.traceId === traceId) &&
    envelope.spans.every((span) => span.traceId === traceId) &&
    envelope.errors.every((error) => error.traceId === traceId)
  );
}
