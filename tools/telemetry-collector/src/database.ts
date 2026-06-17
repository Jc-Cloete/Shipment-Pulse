import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import DatabaseConstructor, { type Database as SqliteDatabase } from "better-sqlite3";
import type {
  SafeStateSnapshot,
  SpanId,
  TelemetryAttributeValue,
  TelemetryEnvelope,
  TelemetryEventName,
  TelemetrySessionDetail,
  TelemetryTimelineItem,
  TelemetryTraceDetail,
  TelemetryTraceSummary,
} from "@starter/telemetry";
import { createTelemetryTablesSql } from "./schema.js";

export type TelemetryDatabase = {
  readonly close: () => void;
  readonly clear: () => void;
  readonly getSession: (sessionId: string) => TelemetrySessionDetail;
  readonly getTrace: (traceId: string) => TelemetryTraceDetail | null;
  readonly ingestEnvelope: (
    envelope: TelemetryEnvelope,
    receivedAtMs: number,
  ) => TelemetryTraceSummary;
  readonly listTraces: () => readonly TelemetryTraceSummary[];
  readonly path: string;
};

type TraceRow = {
  readonly environment: string;
  readonly error_count: number;
  readonly item_count: number;
  readonly operation_name: string;
  readonly platform: string;
  readonly received_at_ms: number;
  readonly route_or_screen: string;
  readonly session_id: string;
  readonly started_at_ms: number;
  readonly trace_id: string;
};

type TimelineRow = {
  readonly duration_ms: number | null;
  readonly id: number;
  readonly item_json: string;
  readonly kind: "event" | "span" | "error" | "snapshot";
  readonly name: string;
  readonly route_or_screen: string;
  readonly status: string;
  readonly timestamp_ms: number;
};

type TraceBind = {
  readonly environment: string;
  readonly operationName: string;
  readonly platform: string;
  readonly receivedAtMs: number;
  readonly routeOrScreen: string;
  readonly sessionId: string;
  readonly startedAtMs: number;
  readonly traceId: string;
};

type ItemBind = {
  readonly durationMs: number | null;
  readonly itemJson: string;
  readonly kind: string;
  readonly name: string;
  readonly receivedAtMs: number;
  readonly routeOrScreen: string;
  readonly sessionId: string;
  readonly status: string;
  readonly timestampMs: number;
  readonly traceId: string;
};

type EventPayload = {
  readonly attributes: Readonly<Record<string, TelemetryAttributeValue>>;
};

type SpanPayload = {
  readonly parentSpanId?: SpanId | undefined;
  readonly spanId: SpanId;
};

type ErrorPayload = {
  readonly code?: string | undefined;
  readonly safeMessage: string;
  readonly spanId?: SpanId | undefined;
};

type SnapshotPayload = {
  readonly snapshot: SafeStateSnapshot;
};

const traceSummarySql = `SELECT
  t.trace_id,
  t.session_id,
  t.operation_name,
  t.platform,
  t.environment,
  t.route_or_screen,
  t.started_at_ms,
  t.received_at_ms,
  COUNT(i.id) AS item_count,
  COALESCE(SUM(CASE WHEN i.status = 'error' THEN 1 ELSE 0 END), 0) AS error_count
FROM telemetry_traces t
LEFT JOIN telemetry_items i ON i.trace_id = t.trace_id`;

export function openTelemetryDatabase(path: string): TelemetryDatabase {
  mkdirSync(dirname(path), { recursive: true });

  const sqlite = new DatabaseConstructor(path);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.exec(createTelemetryTablesSql.join(";\n"));

  return createTelemetryDatabase(path, sqlite);
}

function createTelemetryDatabase(path: string, sqlite: SqliteDatabase): TelemetryDatabase {
  return {
    close: () => {
      sqlite.close();
    },
    clear: () => {
      sqlite.prepare("DELETE FROM telemetry_items").run();
      sqlite.prepare("DELETE FROM telemetry_traces").run();
    },
    getSession: (sessionId: string): TelemetrySessionDetail => ({
      sessionId,
      traces: selectTraceSummaries(
        sqlite,
        "WHERE t.session_id = ? GROUP BY t.trace_id ORDER BY t.received_at_ms DESC",
        [sessionId],
      ),
    }),
    getTrace: (traceId: string): TelemetryTraceDetail | null => {
      const summary = selectTraceSummary(sqlite, traceId);

      if (summary === null) {
        return null;
      }

      return { ...summary, timeline: selectTimeline(sqlite, traceId) };
    },
    ingestEnvelope: (envelope: TelemetryEnvelope, receivedAtMs: number): TelemetryTraceSummary => {
      insertEnvelope(sqlite, envelope, receivedAtMs);
      return (
        selectTraceSummary(sqlite, envelope.context.traceId) ?? {
          environment: envelope.context.environment,
          errorCount: envelope.errors.length,
          itemCount:
            envelope.events.length +
            envelope.spans.length +
            envelope.errors.length +
            envelope.snapshots.length,
          operationName: envelope.context.operationName,
          platform: envelope.context.platform,
          receivedAtMs,
          routeOrScreen: envelope.context.routeOrScreen,
          sessionId: envelope.context.sessionId,
          startedAtMs: envelope.context.startedAtMs,
          traceId: envelope.context.traceId,
        }
      );
    },
    listTraces: () =>
      selectTraceSummaries(
        sqlite,
        "GROUP BY t.trace_id ORDER BY t.received_at_ms DESC LIMIT 100",
        [],
      ),
    path,
  };
}

function insertEnvelope(
  sqlite: SqliteDatabase,
  envelope: TelemetryEnvelope,
  receivedAtMs: number,
): void {
  const trace = envelope.context;
  const insertTrace = sqlite.prepare<TraceBind>(
    `INSERT INTO telemetry_traces (
      trace_id,
      session_id,
      operation_name,
      platform,
      environment,
      route_or_screen,
      started_at_ms,
      received_at_ms
    ) VALUES (
      @traceId,
      @sessionId,
      @operationName,
      @platform,
      @environment,
      @routeOrScreen,
      @startedAtMs,
      @receivedAtMs
    )
    ON CONFLICT(trace_id) DO UPDATE SET
      session_id = excluded.session_id,
      operation_name = excluded.operation_name,
      platform = excluded.platform,
      environment = excluded.environment,
      route_or_screen = excluded.route_or_screen,
      started_at_ms = excluded.started_at_ms,
      received_at_ms = excluded.received_at_ms`,
  );
  const insertItem = sqlite.prepare<ItemBind>(
    `INSERT INTO telemetry_items (
      trace_id,
      session_id,
      kind,
      name,
      status,
      route_or_screen,
      timestamp_ms,
      duration_ms,
      received_at_ms,
      item_json
    ) VALUES (
      @traceId,
      @sessionId,
      @kind,
      @name,
      @status,
      @routeOrScreen,
      @timestampMs,
      @durationMs,
      @receivedAtMs,
      @itemJson
    )`,
  );

  insertTrace.run({
    environment: trace.environment,
    operationName: trace.operationName,
    platform: trace.platform,
    receivedAtMs,
    routeOrScreen: trace.routeOrScreen,
    sessionId: trace.sessionId,
    startedAtMs: trace.startedAtMs,
    traceId: trace.traceId,
  });

  for (const event of envelope.events) {
    insertItem.run({
      durationMs: null,
      itemJson: JSON.stringify({ attributes: event.attributes } satisfies EventPayload),
      kind: "event",
      name: event.name,
      receivedAtMs,
      routeOrScreen: event.context.routeOrScreen,
      sessionId: trace.sessionId,
      status: event.status,
      timestampMs: event.timestampMs,
      traceId: trace.traceId,
    });
  }

  for (const span of envelope.spans) {
    insertItem.run({
      durationMs: span.endedAtMs === undefined ? null : span.endedAtMs - span.startedAtMs,
      itemJson: JSON.stringify({
        parentSpanId: span.parentSpanId,
        spanId: span.spanId,
      } satisfies SpanPayload),
      kind: "span",
      name: span.name,
      receivedAtMs,
      routeOrScreen: span.routeOrScreen,
      sessionId: trace.sessionId,
      status: span.status,
      timestampMs: span.startedAtMs,
      traceId: trace.traceId,
    });
  }

  for (const error of envelope.errors) {
    insertItem.run({
      durationMs: null,
      itemJson: JSON.stringify({
        code: error.code,
        safeMessage: error.safeMessage,
        spanId: error.spanId,
      } satisfies ErrorPayload),
      kind: "error",
      name: error.name,
      receivedAtMs,
      routeOrScreen: trace.routeOrScreen,
      sessionId: trace.sessionId,
      status: "error",
      timestampMs: error.timestampMs,
      traceId: trace.traceId,
    });
  }

  for (const snapshot of envelope.snapshots) {
    insertItem.run({
      durationMs: null,
      itemJson: JSON.stringify({ snapshot } satisfies SnapshotPayload),
      kind: "snapshot",
      name: snapshotTimelineName(snapshot),
      receivedAtMs,
      routeOrScreen: trace.routeOrScreen,
      sessionId: trace.sessionId,
      status: "ok",
      timestampMs: trace.startedAtMs,
      traceId: trace.traceId,
    });
  }
}

function selectTraceSummary(sqlite: SqliteDatabase, traceId: string): TelemetryTraceSummary | null {
  return (
    selectTraceSummaries(sqlite, "WHERE t.trace_id = ? GROUP BY t.trace_id LIMIT 1", [
      traceId,
    ])[0] ?? null
  );
}

function selectTraceSummaries(
  sqlite: SqliteDatabase,
  suffixSql: string,
  params: readonly string[],
): readonly TelemetryTraceSummary[] {
  const rows = sqlite
    .prepare<[...string[]], TraceRow>(`${traceSummarySql} ${suffixSql}`)
    .all(...params);

  return rows.map((row) => ({
    environment: row.environment,
    errorCount: row.error_count,
    itemCount: row.item_count,
    operationName: row.operation_name,
    platform: row.platform,
    receivedAtMs: row.received_at_ms,
    routeOrScreen: row.route_or_screen,
    sessionId: row.session_id,
    startedAtMs: row.started_at_ms,
    traceId: row.trace_id,
  }));
}

function selectTimeline(sqlite: SqliteDatabase, traceId: string): readonly TelemetryTimelineItem[] {
  const rows = sqlite
    .prepare<[string], TimelineRow>(
      `SELECT
        id,
        kind,
        name,
        status,
        route_or_screen,
        timestamp_ms,
        duration_ms,
        item_json
      FROM telemetry_items
      WHERE trace_id = ?
      ORDER BY timestamp_ms ASC, id ASC`,
    )
    .all(traceId);

  return rows.map(mapTimelineRow);
}

function mapTimelineRow(row: TimelineRow): TelemetryTimelineItem {
  if (row.kind === "event") {
    const payload = parseEventPayload(row.item_json);
    return {
      attributes: payload.attributes,
      kind: "event",
      name: row.name as TelemetryEventName,
      routeOrScreen: row.route_or_screen,
      status: row.status === "error" ? "error" : "ok",
      timestampMs: row.timestamp_ms,
    };
  }

  if (row.kind === "span") {
    const payload = parseSpanPayload(row.item_json);
    return {
      durationMs: row.duration_ms ?? undefined,
      kind: "span",
      name: row.name,
      parentSpanId: payload.parentSpanId,
      routeOrScreen: row.route_or_screen,
      spanId: payload.spanId,
      status: row.status === "error" ? "error" : "ok",
      timestampMs: row.timestamp_ms,
    };
  }

  if (row.kind === "error") {
    const payload = parseErrorPayload(row.item_json);
    return {
      code: payload.code,
      kind: "error",
      name: row.name,
      safeMessage: payload.safeMessage,
      spanId: payload.spanId,
      status: "error",
      timestampMs: row.timestamp_ms,
    };
  }

  const payload = parseSnapshotPayload(row.item_json);
  return {
    kind: "snapshot",
    name: row.name === "shipment.state" ? "shipment.state" : "project.state",
    snapshot: payload.snapshot,
    status: "ok",
    timestampMs: row.timestamp_ms,
  };
}

function snapshotTimelineName(snapshot: SafeStateSnapshot): "project.state" | "shipment.state" {
  return "shipmentId" in snapshot ? "shipment.state" : "project.state";
}

function parseEventPayload(value: string): EventPayload {
  const parsed: unknown = JSON.parse(value);
  return parsed as EventPayload;
}

function parseSpanPayload(value: string): SpanPayload {
  const parsed: unknown = JSON.parse(value);
  return parsed as SpanPayload;
}

function parseErrorPayload(value: string): ErrorPayload {
  const parsed: unknown = JSON.parse(value);
  return parsed as ErrorPayload;
}

function parseSnapshotPayload(value: string): SnapshotPayload {
  const parsed: unknown = JSON.parse(value);
  return parsed as SnapshotPayload;
}
