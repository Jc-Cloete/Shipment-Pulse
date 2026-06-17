import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  createSessionId,
  createShipmentStateSnapshot,
  createTelemetryEvent,
  createTraceId,
  type SessionId,
  type TelemetryContext,
  type TelemetryEnvelope,
  type TraceId,
} from "@starter/telemetry";
import { afterEach, describe, expect, it } from "vitest";
import { createTelemetryCollectorApp, type TelemetryCollectorApp } from "./app.js";
import { openTelemetryDatabase, type TelemetryDatabase } from "./database.js";

type JsonPrimitive = string | number | boolean | null;
type JsonValue = JsonPrimitive | JsonObject | readonly JsonValue[];
type JsonObject = { readonly [key: string]: JsonValue };

const cleanupTasks: (() => void)[] = [];

afterEach(() => {
  while (cleanupTasks.length > 0) {
    const cleanup = cleanupTasks.pop();
    cleanup?.();
  }
});

describe("telemetry collector app", () => {
  it("stores a valid envelope and returns trace and session timelines", async () => {
    const { app } = createTestApp();
    const envelope = createEnvelope();

    const ingestResponse = await postJson(app, "/v1/telemetry", envelope);

    expect(ingestResponse.status).toBe(202);

    const traceResponse = await app.request(`/v1/traces/${envelope.context.traceId}`);
    const traceBody = await readJsonObject(traceResponse);
    const timeline = requireJsonArray(traceBody, "timeline");
    const eventItem = findTimelineItem(timeline, "event", "route.viewed");
    const spanItem = findTimelineItem(timeline, "span", "projects.load");
    const snapshotItem = findTimelineItem(timeline, "snapshot", "project.state");

    expect(traceResponse.status).toBe(200);
    expect(traceBody["traceId"]).toBe(envelope.context.traceId);
    expect(eventItem["timestampMs"]).toBe(1_000);
    expect(requireJsonObject(eventItem["attributes"])["routeOrScreen"]).toBe("/projects");
    expect(spanItem["durationMs"]).toBe(40);
    expect(requireJsonObject(snapshotItem["snapshot"])["nameLength"]).toBe(11);

    const sessionResponse = await app.request(`/v1/sessions/${envelope.context.sessionId}`);
    const sessionBody = await readJsonObject(sessionResponse);
    const traces = requireJsonArray(sessionBody, "traces");
    const traceSummary = requireJsonObject(traces[0]);

    expect(sessionResponse.status).toBe(200);
    expect(sessionBody["sessionId"]).toBe(envelope.context.sessionId);
    expect(traceSummary["traceId"]).toBe(envelope.context.traceId);
  });

  it("stores shipment snapshots as shipment timeline state", async () => {
    const { app } = createTestApp();
    const envelope = createEnvelope();
    const shipmentSnapshot = createShipmentStateSnapshot({
      checkpointCount: 3,
      exceptionCount: 1,
      referenceCode: "SP-1003",
      riskLevel: "high",
      routeCheckpointCount: 4,
      shipmentId: "shipment_123",
      status: "exception",
    });

    const ingestResponse = await postJson(app, "/v1/telemetry", {
      ...envelope,
      snapshots: [shipmentSnapshot],
    });
    const traceResponse = await app.request(`/v1/traces/${envelope.context.traceId}`);
    const traceBody = await readJsonObject(traceResponse);
    const timeline = requireJsonArray(traceBody, "timeline");
    const snapshotItem = findTimelineItem(timeline, "snapshot", "shipment.state");

    expect(ingestResponse.status).toBe(202);
    expect(requireJsonObject(snapshotItem["snapshot"])["shipmentId"]).toBe("shipment_123");
  });

  it("appends multiple envelopes for the same trace", async () => {
    const { app } = createTestApp();
    const envelope = createEnvelope();
    const followUpEnvelope: TelemetryEnvelope = {
      ...envelope,
      events: [
        createTelemetryEvent({
          attributes: {},
          context: envelope.context,
          name: "auth.bootstrap.completed",
          timestampMs: 1_050,
        }),
      ],
      snapshots: [],
      spans: [],
    };

    await postJson(app, "/v1/telemetry", envelope);
    await postJson(app, "/v1/telemetry", followUpEnvelope);

    const traceResponse = await app.request(`/v1/traces/${envelope.context.traceId}`);
    const traceBody = await readJsonObject(traceResponse);
    const timeline = requireJsonArray(traceBody, "timeline");

    expect(findTimelineItem(timeline, "event", "route.viewed")["timestampMs"]).toBe(1_000);
    expect(findTimelineItem(timeline, "event", "auth.bootstrap.completed")["timestampMs"]).toBe(
      1_050,
    );
    expect(traceBody["itemCount"]).toBe(4);
  });

  it("rejects unsafe attributes before storing anything", async () => {
    const { app } = createTestApp();
    const envelope = createEnvelopeJson();

    const unsafeEnvelope: JsonObject = {
      ...envelope,
      events: [
        {
          attributes: { token: "secret" },
          context: requireJsonObject(envelope["context"]),
          name: "route.viewed",
          status: "ok",
          timestampMs: 1_000,
        },
      ],
    };

    const ingestResponse = await postJson(app, "/v1/telemetry", unsafeEnvelope);
    const tracesResponse = await app.request("/v1/traces");
    const tracesBody = await readJsonObject(tracesResponse);

    expect(ingestResponse.status).toBe(400);
    expect((await readJsonObject(ingestResponse))["error"]).toBe("invalid_telemetry");
    expect(requireJsonArray(tracesBody, "traces")).toHaveLength(0);
  });

  it("rejects unknown event names and arbitrary raw payload fields", async () => {
    const { app } = createTestApp();
    const context = createContextJson(createTraceId(), createSessionId());
    const invalidEventEnvelope: JsonObject = {
      context,
      errors: [],
      events: [
        {
          attributes: {},
          context,
          name: "raw.payload",
          status: "ok",
          timestampMs: 1_000,
        },
      ],
      snapshots: [],
      spans: [],
    };
    const rawPayloadEnvelope: JsonObject = {
      ...createEnvelopeJson(),
      rawPayload: { secret: "should-not-exist" },
    };

    const invalidEventResponse = await postJson(app, "/v1/telemetry", invalidEventEnvelope);
    const rawPayloadResponse = await postJson(app, "/v1/telemetry", rawPayloadEnvelope);

    expect(invalidEventResponse.status).toBe(400);
    expect(rawPayloadResponse.status).toBe(400);
  });
});

function createTestApp(): {
  readonly app: TelemetryCollectorApp;
  readonly database: TelemetryDatabase;
} {
  const directory = mkdtempSync(join(tmpdir(), "starter-telemetry-"));
  const database = openTelemetryDatabase(join(directory, "traces.sqlite"));

  cleanupTasks.push(() => {
    database.close();
    rmSync(directory, { force: true, recursive: true });
  });

  return {
    app: createTelemetryCollectorApp({ database, nowMs: () => 2_000 }),
    database,
  };
}

function createEnvelope(): TelemetryEnvelope {
  const traceId = createTraceId();
  const sessionId = createSessionId();
  const context = createContext(traceId, sessionId);

  return {
    context,
    errors: [],
    events: [
      createTelemetryEvent({
        attributes: { routeOrScreen: "/projects" },
        context,
        name: "route.viewed",
        timestampMs: 1_000,
      }),
    ],
    snapshots: [{ archived: false, nameLength: 11, projectId: "project_demo" }],
    spans: [
      {
        endedAtMs: 1_040,
        name: "projects.load",
        routeOrScreen: "/projects",
        spanId: "span_projects_load",
        startedAtMs: 1_000,
        status: "ok",
        traceId,
      },
    ],
  };
}

function createEnvelopeJson(): JsonObject {
  const envelope = createEnvelope();

  return {
    context: contextToJson(envelope.context),
    errors: [],
    events: envelope.events.map((event) => ({
      attributes: event.attributes,
      context: contextToJson(event.context),
      name: event.name,
      status: event.status,
      timestampMs: event.timestampMs,
    })),
    snapshots: envelope.snapshots.map((snapshot) => snapshotToJson(snapshot)),
    spans: envelope.spans.map(
      (span): JsonObject => ({
        ...(span.endedAtMs === undefined ? {} : { endedAtMs: span.endedAtMs }),
        name: span.name,
        routeOrScreen: span.routeOrScreen,
        spanId: span.spanId,
        startedAtMs: span.startedAtMs,
        status: span.status,
        traceId: span.traceId,
      }),
    ),
  };
}

function snapshotToJson(snapshot: TelemetryEnvelope["snapshots"][number]): JsonObject {
  if ("projectId" in snapshot) {
    return {
      ...(snapshot.descriptionLength === undefined
        ? {}
        : { descriptionLength: snapshot.descriptionLength }),
      archived: snapshot.archived,
      nameLength: snapshot.nameLength,
      projectId: snapshot.projectId,
    };
  }

  return {
    checkpointCount: snapshot.checkpointCount,
    exceptionCount: snapshot.exceptionCount,
    referenceCode: snapshot.referenceCode,
    riskLevel: snapshot.riskLevel,
    routeCheckpointCount: snapshot.routeCheckpointCount,
    shipmentId: snapshot.shipmentId,
    status: snapshot.status,
  };
}

function createContext(traceId: TraceId, sessionId: SessionId): TelemetryContext {
  return {
    appVersion: "0.0.0-test",
    environment: "test",
    gitSha: "test",
    operationName: "projects.index",
    platform: "web",
    routeOrScreen: "/projects",
    sessionId,
    startedAtMs: 1_000,
    traceId,
  };
}

function createContextJson(traceId: TraceId, sessionId: SessionId): JsonObject {
  return contextToJson(createContext(traceId, sessionId));
}

function contextToJson(context: TelemetryContext): JsonObject {
  return {
    appVersion: context.appVersion,
    environment: context.environment,
    gitSha: context.gitSha,
    operationName: context.operationName,
    platform: context.platform,
    routeOrScreen: context.routeOrScreen,
    sessionId: context.sessionId,
    startedAtMs: context.startedAtMs,
    traceId: context.traceId,
  };
}

async function postJson(
  app: TelemetryCollectorApp,
  path: string,
  body: JsonObject | TelemetryEnvelope,
): Promise<Response> {
  return await app.request(path, {
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
    method: "POST",
  });
}

async function readJsonObject(response: Response): Promise<JsonObject> {
  const value: unknown = await response.json();
  return requireJsonObject(value);
}

function findTimelineItem(timeline: readonly JsonValue[], kind: string, name: string): JsonObject {
  for (const item of timeline) {
    const object = requireJsonObject(item);

    if (object["kind"] === kind && object["name"] === name) {
      return object;
    }
  }

  throw new Error(`Missing timeline item ${kind}:${name}`);
}

function requireJsonArray(object: JsonObject, key: string): readonly JsonValue[] {
  const value = object[key];

  if (!isJsonArray(value)) {
    throw new Error(`${key} must be a JSON array`);
  }

  return value;
}

function requireJsonObject(value: unknown): JsonObject {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as JsonObject;
  }

  throw new Error("Expected JSON object");
}

function isJsonArray(value: JsonValue | undefined): value is readonly JsonValue[] {
  return Array.isArray(value);
}
