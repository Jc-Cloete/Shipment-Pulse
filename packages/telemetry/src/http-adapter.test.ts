import { describe, expect, it } from "vitest";
import { createTelemetryEvent } from "./events.js";
import { createHttpTelemetryAdapter } from "./http-adapter.js";
import type { TelemetryContext } from "./context.js";
import type { TelemetryEnvelope } from "./spans.js";

type RecordedRequest = {
  readonly body: string;
  readonly url: string;
};

describe("createHttpTelemetryAdapter", () => {
  it("posts telemetry envelopes to the collector ingest endpoint", async () => {
    const requests: RecordedRequest[] = [];
    const adapter = createHttpTelemetryAdapter({
      collectorUrl: "http://127.0.0.1:4510",
      fetchImpl: (input, init) => {
        requests.push({
          body: typeof init?.body === "string" ? init.body : "",
          url: fetchInputToUrl(input),
        });
        return Promise.resolve(new Response(null, { status: 202 }));
      },
    });
    const envelope = createEnvelope();

    await adapter.send(envelope);

    expect(requests).toEqual([
      {
        body: JSON.stringify(envelope),
        url: "http://127.0.0.1:4510/v1/telemetry",
      },
    ]);
  });

  it("rejects failed collector responses", async () => {
    const adapter = createHttpTelemetryAdapter({
      collectorUrl: "http://127.0.0.1:4510/",
      fetchImpl: () => Promise.resolve(new Response(null, { status: 400 })),
    });

    await expect(adapter.send(createEnvelope())).rejects.toThrow(
      "Telemetry collector rejected envelope with status 400",
    );
  });
});

function createEnvelope(): TelemetryEnvelope {
  const context: TelemetryContext = {
    appVersion: "0.0.0-test",
    environment: "test",
    gitSha: "test",
    operationName: "adapter.test",
    platform: "web",
    routeOrScreen: "/test",
    sessionId: "session_test",
    startedAtMs: 1_000,
    traceId: "trace_test",
  };

  return {
    context,
    errors: [],
    events: [
      createTelemetryEvent({
        attributes: { routeOrScreen: "/test" },
        context,
        name: "route.viewed",
        timestampMs: 1_000,
      }),
    ],
    snapshots: [],
    spans: [],
  };
}

function fetchInputToUrl(input: Parameters<typeof fetch>[0]): string {
  if (typeof input === "string") {
    return input;
  }

  if (input instanceof URL) {
    return input.toString();
  }

  return input.url;
}
