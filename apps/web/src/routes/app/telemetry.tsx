import { formatDateTime } from "@starter/core";
import { telemetryEventNames } from "@starter/telemetry";
import type {
  TelemetryTraceDetail,
  TelemetryTraceListResponse,
  TelemetryTraceSummary,
  TelemetryTimelineItem,
} from "@starter/telemetry";
import { Button, EmptyState, ErrorState, LoadingState, Stack } from "@starter/ui-web";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { webConfig } from "../../config/env.js";
import styles from "../route-styles.module.css";

type JsonPrimitive = string | number | boolean | null;
type JsonValue = JsonPrimitive | JsonObject | readonly JsonValue[];
type JsonObject = { readonly [key: string]: JsonValue };
type EventTimelineItem = Extract<TelemetryTimelineItem, { readonly kind: "event" }>;
type SpanTimelineItem = Extract<TelemetryTimelineItem, { readonly kind: "span" }>;
type SnapshotTimelineItem = Extract<TelemetryTimelineItem, { readonly kind: "snapshot" }>;

type ViewerState =
  | { readonly status: "loading" }
  | { readonly message: string; readonly status: "error" }
  | {
      readonly selectedTrace: TelemetryTraceDetail | null;
      readonly status: "ready";
      readonly traces: readonly TelemetryTraceSummary[];
    };

export function TelemetryRoute(): ReactNode {
  const [state, setState] = useState<ViewerState>({ status: "loading" });
  const telemetryCollectorUrl = webConfig.telemetryCollectorUrl;

  useEffect(() => {
    if (telemetryCollectorUrl === undefined) {
      setState({
        message: "Telemetry collection is disabled for this environment.",
        status: "error",
      });
      return undefined;
    }

    const collectorUrl = telemetryCollectorUrl;
    let active = true;

    async function loadTraces(): Promise<void> {
      try {
        const traces = await fetchTraceList(collectorUrl);
        const selectedTrace =
          traces.length === 0
            ? null
            : await fetchTraceDetail(collectorUrl, traces[0]?.traceId ?? "");

        if (active) {
          setState({ selectedTrace, status: "ready", traces });
        }
      } catch (error) {
        if (active) {
          setState({
            message: error instanceof Error ? error.message : "Telemetry collector unavailable.",
            status: "error",
          });
        }
      }
    }

    void loadTraces();

    return () => {
      active = false;
    };
  }, [telemetryCollectorUrl]);

  if (state.status === "loading") {
    return <LoadingState title="Loading traces" description="Reading local telemetry." />;
  }

  if (state.status === "error") {
    return <ErrorState title="Telemetry unavailable" description={state.message} />;
  }

  if (state.traces.length === 0) {
    return (
      <EmptyState
        title="No traces yet"
        description="Use the Shipment Pulse customer, operations, or driver journey to emit local telemetry."
        icon="gauge"
      />
    );
  }

  return (
    <section className={styles["telemetryRoute"]}>
      <div>
        <h1>Trace viewer</h1>
        <p className={styles["muted"]}>{telemetryCollectorUrl}</p>
      </div>
      <div className={styles["telemetryGrid"]}>
        <TraceList
          onSelectTrace={(traceId) => {
            if (telemetryCollectorUrl === undefined) {
              return;
            }

            void fetchTraceDetail(telemetryCollectorUrl, traceId).then((selectedTrace) => {
              setState((currentState) =>
                currentState.status === "ready" ? { ...currentState, selectedTrace } : currentState,
              );
            });
          }}
          selectedTraceId={state.selectedTrace?.traceId}
          traces={state.traces}
        />
        {state.selectedTrace === null ? null : <TraceWaterfall trace={state.selectedTrace} />}
      </div>
    </section>
  );
}

function TraceList({
  onSelectTrace,
  selectedTraceId,
  traces,
}: {
  readonly onSelectTrace: (traceId: string) => void;
  readonly selectedTraceId: string | undefined;
  readonly traces: readonly TelemetryTraceSummary[];
}): ReactNode {
  return (
    <div className={styles["telemetryPanel"]}>
      <h2>Traces</h2>
      <Stack gap="sm">
        {traces.map((trace) => (
          <Button
            key={trace.traceId}
            leadingIcon="route"
            onClick={() => {
              onSelectTrace(trace.traceId);
            }}
            variant={trace.traceId === selectedTraceId ? "primary" : "secondary"}
          >
            {trace.operationName} · {trace.itemCount}
          </Button>
        ))}
      </Stack>
    </div>
  );
}

function TraceWaterfall({ trace }: { readonly trace: TelemetryTraceDetail }): ReactNode {
  const range = useMemo(() => timelineRange(trace.timeline), [trace.timeline]);

  return (
    <div className={styles["telemetryPanel"]}>
      <h2>{trace.operationName}</h2>
      <dl className={styles["definitionList"]}>
        <dt>Trace</dt>
        <dd>{trace.traceId}</dd>
        <dt>Session</dt>
        <dd>{trace.sessionId}</dd>
        <dt>Started</dt>
        <dd>{formatDateTime(trace.startedAtMs)}</dd>
        <dt>Items</dt>
        <dd>{trace.itemCount}</dd>
      </dl>
      <ol className={styles["waterfall"]}>
        {trace.timeline.map((item, index) => (
          <WaterfallItem
            item={item}
            key={`${item.kind}-${item.name}-${String(item.timestampMs)}-${String(index)}`}
            range={range}
          />
        ))}
      </ol>
    </div>
  );
}

function WaterfallItem({
  item,
  range,
}: {
  readonly item: TelemetryTimelineItem;
  readonly range: { readonly maxMs: number; readonly minMs: number };
}): ReactNode {
  const offsetPercent = percentage(item.timestampMs - range.minMs, range.maxMs - range.minMs);
  const durationMs = item.kind === "span" ? (item.durationMs ?? 0) : 0;
  const widthPercent = Math.max(2, percentage(durationMs, range.maxMs - range.minMs));

  return (
    <li className={styles["waterfallItem"]}>
      <div className={styles["waterfallMeta"]}>
        <strong>{item.name}</strong>
        <span>
          {item.kind} · {item.status}
        </span>
      </div>
      <div className={styles["waterfallTrack"]} aria-hidden="true">
        <div
          className={styles["waterfallBar"]}
          style={{
            marginLeft: `${String(offsetPercent)}%`,
            width: `${String(widthPercent)}%`,
          }}
        />
      </div>
      <pre
        aria-label={`${item.name} telemetry payload`}
        className={styles["waterfallJson"]}
        tabIndex={0}
      >
        {JSON.stringify(item, null, 2)}
      </pre>
    </li>
  );
}

function timelineRange(timeline: readonly TelemetryTimelineItem[]): {
  readonly maxMs: number;
  readonly minMs: number;
} {
  const timestamps = timeline.flatMap((item) => [
    item.timestampMs,
    item.kind === "span" ? item.timestampMs + (item.durationMs ?? 0) : item.timestampMs,
  ]);
  const minMs = Math.min(...timestamps);
  const maxMs = Math.max(...timestamps);

  return { maxMs: maxMs === minMs ? minMs + 1 : maxMs, minMs };
}

function percentage(value: number, total: number): number {
  if (total <= 0) {
    return 0;
  }

  return Math.min(100, Math.max(0, (value / total) * 100));
}

async function fetchTraceList(collectorUrl: string): Promise<readonly TelemetryTraceSummary[]> {
  const response = await fetch(new URL("/v1/traces", collectorUrl));

  if (!response.ok) {
    throw new Error(`Trace list failed with status ${String(response.status)}`);
  }

  const value: unknown = await response.json();
  return parseTraceList(value).traces;
}

async function fetchTraceDetail(
  collectorUrl: string,
  traceId: string,
): Promise<TelemetryTraceDetail> {
  const response = await fetch(new URL(`/v1/traces/${traceId}`, collectorUrl));

  if (!response.ok) {
    throw new Error(`Trace detail failed with status ${String(response.status)}`);
  }

  const value: unknown = await response.json();
  return parseTraceDetail(value);
}

function parseTraceList(value: unknown): TelemetryTraceListResponse {
  const object = requireJsonObject(value);
  return { traces: requireJsonArray(object, "traces").map(parseTraceSummary) };
}

function parseTraceDetail(value: unknown): TelemetryTraceDetail {
  const object = requireJsonObject(value);
  return {
    ...parseTraceSummary(object),
    timeline: requireJsonArray(object, "timeline").map(parseTimelineItem),
  };
}

function parseTraceSummary(value: JsonValue): TelemetryTraceSummary {
  const object = requireJsonObject(value);

  return {
    environment: readString(object, "environment"),
    errorCount: readNumber(object, "errorCount"),
    itemCount: readNumber(object, "itemCount"),
    operationName: readString(object, "operationName"),
    platform: readString(object, "platform"),
    receivedAtMs: readNumber(object, "receivedAtMs"),
    routeOrScreen: readString(object, "routeOrScreen"),
    sessionId: readString(object, "sessionId"),
    startedAtMs: readNumber(object, "startedAtMs"),
    traceId: readString(object, "traceId"),
  };
}

function parseTimelineItem(value: JsonValue): TelemetryTimelineItem {
  const object = requireJsonObject(value);
  const kind = readString(object, "kind");

  if (kind === "event") {
    return {
      attributes: readAttributes(object),
      kind,
      name: readEventName(object),
      routeOrScreen: readString(object, "routeOrScreen"),
      status: readStatus(object),
      timestampMs: readNumber(object, "timestampMs"),
    };
  }

  if (kind === "span") {
    return {
      ...(object["durationMs"] === undefined
        ? {}
        : { durationMs: readNumber(object, "durationMs") }),
      kind,
      name: readString(object, "name"),
      ...(object["parentSpanId"] === undefined
        ? {}
        : { parentSpanId: readString(object, "parentSpanId") as SpanTimelineItem["spanId"] }),
      routeOrScreen: readString(object, "routeOrScreen"),
      spanId: readString(object, "spanId") as SpanTimelineItem["spanId"],
      status: readStatus(object),
      timestampMs: readNumber(object, "timestampMs"),
    };
  }

  if (kind === "error") {
    return {
      ...(object["code"] === undefined ? {} : { code: readString(object, "code") }),
      kind,
      name: readString(object, "name"),
      safeMessage: readString(object, "safeMessage"),
      ...(object["spanId"] === undefined
        ? {}
        : { spanId: readString(object, "spanId") as SpanTimelineItem["spanId"] }),
      status: "error",
      timestampMs: readNumber(object, "timestampMs"),
    };
  }

  if (kind === "snapshot") {
    return {
      kind,
      name: "shipment.state",
      snapshot: readSnapshot(object),
      status: "ok",
      timestampMs: readNumber(object, "timestampMs"),
    };
  }

  throw new Error(`Unknown timeline item kind: ${kind}`);
}

function readAttributes(object: JsonObject): EventTimelineItem["attributes"] {
  const attributes = requireJsonObject(object["attributes"]);
  const result: Record<string, string | number | boolean> = {};

  for (const [key, value] of Object.entries(attributes)) {
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
      result[key] = value;
    }
  }

  return result;
}

function readSnapshot(object: JsonObject): SnapshotTimelineItem["snapshot"] {
  const snapshot = requireJsonObject(object["snapshot"]);

  return {
    checkpointCount: readNumber(snapshot, "checkpointCount"),
    exceptionCount: readNumber(snapshot, "exceptionCount"),
    referenceCode: readString(snapshot, "referenceCode"),
    riskLevel: readShipmentRiskLevel(snapshot),
    routeCheckpointCount: readNumber(snapshot, "routeCheckpointCount"),
    shipmentId: readString(snapshot, "shipmentId"),
    status: readShipmentStatus(snapshot),
  };
}

function readShipmentRiskLevel(object: JsonObject): SnapshotTimelineItem["snapshot"]["riskLevel"] {
  const riskLevel = readString(object, "riskLevel");

  if (
    riskLevel === "none" ||
    riskLevel === "low" ||
    riskLevel === "medium" ||
    riskLevel === "high"
  ) {
    return riskLevel;
  }

  throw new Error(`Invalid shipment risk level: ${riskLevel}`);
}

function readShipmentStatus(object: JsonObject): SnapshotTimelineItem["snapshot"]["status"] {
  const status = readString(object, "status");

  if (
    status === "draft" ||
    status === "booked" ||
    status === "assigned" ||
    status === "in_transit" ||
    status === "delayed" ||
    status === "exception" ||
    status === "delivered" ||
    status === "archived"
  ) {
    return status;
  }

  throw new Error(`Invalid shipment status: ${status}`);
}

function readStatus(object: JsonObject): "ok" | "error" {
  const status = readString(object, "status");

  if (status === "ok" || status === "error") {
    return status;
  }

  throw new Error(`Invalid telemetry status: ${status}`);
}

function readEventName(object: JsonObject): EventTimelineItem["name"] {
  const name = readString(object, "name");

  if ((telemetryEventNames as readonly string[]).includes(name)) {
    return name as EventTimelineItem["name"];
  }

  throw new Error(`Invalid telemetry event name: ${name}`);
}

function requireJsonArray(object: JsonObject, key: string): readonly JsonValue[] {
  const value = object[key];

  if (isJsonArray(value)) {
    return value;
  }

  throw new Error(`${key} must be an array`);
}

function isJsonArray(value: JsonValue | undefined): value is readonly JsonValue[] {
  return Array.isArray(value);
}

function requireJsonObject(value: unknown): JsonObject {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as JsonObject;
  }

  throw new Error("Expected JSON object");
}

function readString(object: JsonObject, key: string): string {
  const value = object[key];

  if (typeof value === "string") {
    return value;
  }

  throw new Error(`${key} must be a string`);
}

function readNumber(object: JsonObject, key: string): number {
  const value = object[key];

  if (typeof value === "number") {
    return value;
  }

  throw new Error(`${key} must be a number`);
}
