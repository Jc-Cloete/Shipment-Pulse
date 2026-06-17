import type { SafeStateSnapshot } from "./snapshots.js";
import type { SpanId, TelemetrySpanStatus } from "./spans.js";
import type { TelemetryAttributeValue, TelemetryEventName, TelemetryStatus } from "./events.js";

export type TelemetryTraceSummary = {
  readonly environment: string;
  readonly errorCount: number;
  readonly itemCount: number;
  readonly operationName: string;
  readonly platform: string;
  readonly receivedAtMs: number;
  readonly routeOrScreen: string;
  readonly sessionId: string;
  readonly startedAtMs: number;
  readonly traceId: string;
};

export type TelemetryTraceDetail = TelemetryTraceSummary & {
  readonly timeline: readonly TelemetryTimelineItem[];
};

export type TelemetrySessionDetail = {
  readonly sessionId: string;
  readonly traces: readonly TelemetryTraceSummary[];
};

export type TelemetryTraceListResponse = {
  readonly traces: readonly TelemetryTraceSummary[];
};

export type TelemetryIngestAcceptedResponse = {
  readonly accepted: true;
  readonly itemCount: number;
  readonly traceId: string;
};

export type TelemetryTimelineItem =
  | {
      readonly attributes: Readonly<Record<string, TelemetryAttributeValue>>;
      readonly kind: "event";
      readonly name: TelemetryEventName;
      readonly routeOrScreen: string;
      readonly status: TelemetryStatus;
      readonly timestampMs: number;
    }
  | {
      readonly durationMs?: number | undefined;
      readonly kind: "span";
      readonly name: string;
      readonly parentSpanId?: SpanId | undefined;
      readonly routeOrScreen: string;
      readonly spanId: SpanId;
      readonly status: TelemetrySpanStatus;
      readonly timestampMs: number;
    }
  | {
      readonly code?: string | undefined;
      readonly kind: "error";
      readonly name: string;
      readonly safeMessage: string;
      readonly spanId?: SpanId | undefined;
      readonly status: "error";
      readonly timestampMs: number;
    }
  | {
      readonly kind: "snapshot";
      readonly name: "project.state" | "shipment.state";
      readonly snapshot: SafeStateSnapshot;
      readonly status: "ok";
      readonly timestampMs: number;
    };
