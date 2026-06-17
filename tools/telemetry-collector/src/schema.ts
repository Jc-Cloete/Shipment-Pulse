import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const telemetryTraces = sqliteTable(
  "telemetry_traces",
  {
    environment: text("environment").notNull(),
    operationName: text("operation_name").notNull(),
    platform: text("platform").notNull(),
    receivedAtMs: integer("received_at_ms").notNull(),
    routeOrScreen: text("route_or_screen").notNull(),
    sessionId: text("session_id").notNull(),
    startedAtMs: integer("started_at_ms").notNull(),
    traceId: text("trace_id").primaryKey(),
  },
  (table) => [index("telemetry_traces_session_id_idx").on(table.sessionId)],
);

export const telemetryItems = sqliteTable(
  "telemetry_items",
  {
    durationMs: integer("duration_ms"),
    id: integer("id").primaryKey({ autoIncrement: true }),
    itemJson: text("item_json").notNull(),
    kind: text("kind").notNull(),
    name: text("name").notNull(),
    receivedAtMs: integer("received_at_ms").notNull(),
    routeOrScreen: text("route_or_screen").notNull(),
    sessionId: text("session_id").notNull(),
    status: text("status").notNull(),
    timestampMs: integer("timestamp_ms").notNull(),
    traceId: text("trace_id").notNull(),
  },
  (table) => [
    index("telemetry_items_session_id_idx").on(table.sessionId),
    index("telemetry_items_trace_id_idx").on(table.traceId),
  ],
);

export const createTelemetryTablesSql = [
  `CREATE TABLE IF NOT EXISTS telemetry_traces (
    trace_id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    operation_name TEXT NOT NULL,
    platform TEXT NOT NULL,
    environment TEXT NOT NULL,
    route_or_screen TEXT NOT NULL,
    started_at_ms INTEGER NOT NULL,
    received_at_ms INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS telemetry_traces_session_id_idx
    ON telemetry_traces(session_id)`,
  `CREATE TABLE IF NOT EXISTS telemetry_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    trace_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    name TEXT NOT NULL,
    status TEXT NOT NULL,
    route_or_screen TEXT NOT NULL,
    timestamp_ms INTEGER NOT NULL,
    duration_ms INTEGER,
    received_at_ms INTEGER NOT NULL,
    item_json TEXT NOT NULL,
    FOREIGN KEY(trace_id) REFERENCES telemetry_traces(trace_id) ON DELETE CASCADE
  )`,
  `CREATE INDEX IF NOT EXISTS telemetry_items_trace_id_idx
    ON telemetry_items(trace_id)`,
  `CREATE INDEX IF NOT EXISTS telemetry_items_session_id_idx
    ON telemetry_items(session_id)`,
] as const;
