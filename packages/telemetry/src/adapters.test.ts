import { describe, expect, it } from "vitest";
import {
  createNoopTelemetryAdapter,
  type TelemetryAdapter,
  type TelemetryEnvelope,
} from "./index.js";

const envelope: TelemetryEnvelope = {
  context: {
    appVersion: "0.0.0",
    environment: "local",
    gitSha: "local",
    operationName: "shipments.create",
    platform: "web",
    routeOrScreen: "app.shipments.index",
    sessionId: "session_00000000-0000-4000-8000-000000000000",
    startedAtMs: 1,
    traceId: "trace_00000000-0000-4000-8000-000000000000",
  },
  errors: [],
  events: [],
  snapshots: [],
  spans: [],
};

describe("telemetry adapters", () => {
  it("supports no-op and HTTP adapter implementations through the same typed interface", async () => {
    const sent: TelemetryEnvelope[] = [];
    const httpAdapter: TelemetryAdapter = {
      name: "http",
      send: (input) => {
        sent.push(input);
        return Promise.resolve();
      },
    };

    await createNoopTelemetryAdapter().send(envelope);
    await httpAdapter.send(envelope);

    expect(sent).toEqual([envelope]);
  });
});
