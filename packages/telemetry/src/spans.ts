import type { TelemetryContext } from "./context.js";
import type { TelemetryEvent } from "./events.js";
import type { SafeStateSnapshot } from "./snapshots.js";
import type { TraceId } from "./trace-ids.js";

export const telemetrySpanStatuses = ["ok", "error"] as const;

export type SpanId = `span_${string}`;
export type TelemetrySpanStatus = (typeof telemetrySpanStatuses)[number];

export type TelemetrySpan = {
  readonly endedAtMs?: number | undefined;
  readonly name: string;
  readonly parentSpanId?: SpanId | undefined;
  readonly routeOrScreen: string;
  readonly spanId: SpanId;
  readonly startedAtMs: number;
  readonly status: TelemetrySpanStatus;
  readonly traceId: TraceId;
};

export type TelemetryError = {
  readonly code?: string | undefined;
  readonly name: string;
  readonly safeMessage: string;
  readonly spanId?: SpanId | undefined;
  readonly timestampMs: number;
  readonly traceId: TraceId;
};

export type TelemetryEnvelope = {
  readonly context: TelemetryContext;
  readonly errors: readonly TelemetryError[];
  readonly events: readonly TelemetryEvent[];
  readonly snapshots: readonly SafeStateSnapshot[];
  readonly spans: readonly TelemetrySpan[];
};
