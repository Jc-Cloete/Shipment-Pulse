import {
  createSessionId,
  createTelemetryEvent,
  createTraceId,
  type TelemetryAdapter,
  type TelemetryContext,
  type TelemetryEnvelope,
} from "@starter/telemetry";
import { describe, expect, it } from "vitest";
import { createDeferredTelemetrySender, type WebTelemetryScheduler } from "./web-telemetry.js";

describe("createDeferredTelemetrySender", () => {
  it("defers adapter sends until the scheduled flush runs", async () => {
    const sentEnvelopes: TelemetryEnvelope[] = [];
    const scheduledFlushes: Array<() => void> = [];
    const sender = createDeferredTelemetrySender({
      adapter: telemetryAdapter(sentEnvelopes),
      scheduler: scheduledFlushes.push.bind(scheduledFlushes),
    });
    const context = telemetryContext("web.shell");
    const event = createTelemetryEvent({
      attributes: { routeOrScreen: "web.shell" },
      context,
      name: "route.viewed",
    });

    sender(context, event, []);

    expect(sentEnvelopes).toEqual([]);
    expect(scheduledFlushes).toHaveLength(1);

    scheduledFlushes[0]?.();
    await Promise.resolve();

    expect(sentEnvelopes).toHaveLength(1);
    expect(sentEnvelopes[0]?.events).toEqual([event]);
  });

  it("coalesces same-turn events into one telemetry envelope", async () => {
    const sentEnvelopes: TelemetryEnvelope[] = [];
    const scheduledFlushes: Array<() => void> = [];
    const scheduler: WebTelemetryScheduler = (flush) => {
      scheduledFlushes.push(flush);
    };
    const sender = createDeferredTelemetrySender({
      adapter: telemetryAdapter(sentEnvelopes),
      scheduler,
    });
    const context = telemetryContext("web.shell");
    const routeViewed = createTelemetryEvent({
      attributes: { routeOrScreen: "web.shell" },
      context,
      name: "route.viewed",
    });
    const authStarted = createTelemetryEvent({
      attributes: { source: "auth" },
      context: telemetryContext("auth.bootstrap"),
      name: "auth.bootstrap.started",
    });

    sender(context, authStarted, []);
    sender(context, routeViewed, []);

    expect(scheduledFlushes).toHaveLength(1);

    scheduledFlushes[0]?.();
    await Promise.resolve();

    expect(sentEnvelopes).toHaveLength(1);
    expect(sentEnvelopes[0]?.events).toEqual([authStarted, routeViewed]);
  });
});

function telemetryAdapter(sentEnvelopes: TelemetryEnvelope[]): TelemetryAdapter {
  return {
    name: "test",
    send: (envelope) => {
      sentEnvelopes.push(envelope);
      return Promise.resolve();
    },
  };
}

function telemetryContext(routeOrScreen: string): TelemetryContext {
  return {
    appVersion: "0.0.0-test",
    environment: "test",
    gitSha: "test",
    operationName: routeOrScreen,
    platform: "web",
    routeOrScreen,
    sessionId: createSessionId(),
    startedAtMs: 1,
    traceId: createTraceId(),
  };
}
