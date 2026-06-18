import {
  createHttpTelemetryAdapter,
  createNoopTelemetryAdapter,
  createTelemetryEvent,
  createSessionId,
  createTraceId,
  type SafeStateSnapshot,
  type TelemetryAdapter,
  type TelemetryContext,
  type TelemetryEvent,
  type TelemetryEnvelope,
  type TelemetryStatus,
} from "@starter/telemetry";
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from "react";
import { webBuildInfo } from "../config/build-info.js";
import { webConfig } from "../config/env.js";

export type WebTelemetryEventInput = Pick<TelemetryEvent, "attributes" | "name"> & {
  readonly operationName?: string | undefined;
  readonly routeOrScreen?: string | undefined;
  readonly snapshots?: readonly SafeStateSnapshot[] | undefined;
  readonly status?: TelemetryStatus | undefined;
};

export type WebTelemetryContextValue = {
  readonly baseContext: TelemetryContext;
  readonly recordEvent: (input: WebTelemetryEventInput) => TelemetryEvent;
};

export type WebTelemetryScheduler = (flush: () => void) => void;

export type WebTelemetrySender = (
  context: TelemetryContext,
  event: TelemetryEvent,
  snapshots: readonly SafeStateSnapshot[],
) => void;

export type DeferredTelemetrySenderOptions = {
  readonly adapter: TelemetryAdapter;
  readonly scheduler?: WebTelemetryScheduler | undefined;
};

const WebTelemetryContext = createContext<WebTelemetryContextValue | null>(null);

export function WebTelemetryProvider({ children }: { readonly children: ReactNode }): ReactNode {
  const baseContext = useMemo<TelemetryContext>(() => {
    return {
      appVersion: webBuildInfo.version,
      environment: webConfig.appEnv,
      gitSha: webBuildInfo.commit,
      operationName: "web.shell",
      platform: "web",
      routeOrScreen: "web.shell",
      sessionId: createSessionId(),
      startedAtMs: Date.now(),
      traceId: createTraceId(),
    };
  }, []);
  const adapter = useMemo<TelemetryAdapter>(() => {
    if (webConfig.telemetryCollectorUrl === undefined) {
      return createNoopTelemetryAdapter();
    }

    return createHttpTelemetryAdapter({ collectorUrl: webConfig.telemetryCollectorUrl });
  }, []);
  const sendTelemetry = useMemo<WebTelemetrySender>(() => {
    return createDeferredTelemetrySender({ adapter });
  }, [adapter]);
  const recordEvent = useCallback<WebTelemetryContextValue["recordEvent"]>(
    (input) => {
      const context: TelemetryContext = {
        ...baseContext,
        operationName: input.operationName ?? baseContext.operationName,
        routeOrScreen: input.routeOrScreen ?? baseContext.routeOrScreen,
      };
      const event = createTelemetryEvent({
        attributes: input.attributes,
        context,
        name: input.name,
        status: input.status,
        timestampMs: Date.now(),
      });

      sendTelemetry(context, event, input.snapshots ?? []);
      return event;
    },
    [baseContext, sendTelemetry],
  );
  const value = useMemo<WebTelemetryContextValue>(
    () => ({ baseContext, recordEvent }),
    [baseContext, recordEvent],
  );

  useEffect(() => {
    recordEvent({
      attributes: { source: "auth" },
      name: "auth.bootstrap.started",
      operationName: "auth.bootstrap",
      routeOrScreen: "web.shell",
    });
    recordEvent({
      attributes: { routeOrScreen: "web.shell" },
      name: "route.viewed",
      operationName: "web.shell",
      routeOrScreen: "web.shell",
    });
  }, [recordEvent]);

  return <WebTelemetryContext.Provider value={value}>{children}</WebTelemetryContext.Provider>;
}

export function useWebTelemetry(): WebTelemetryContextValue {
  const value = useContext(WebTelemetryContext);

  if (value === null) {
    throw new Error("useWebTelemetry must be used within WebTelemetryProvider");
  }

  return value;
}

export function createDeferredTelemetrySender(
  options: DeferredTelemetrySenderOptions,
): WebTelemetrySender {
  const scheduler = options.scheduler ?? scheduleTelemetryFlush;
  let pendingEnvelope: TelemetryEnvelope | null = null;
  let flushScheduled = false;

  const flush = (): void => {
    const envelope = pendingEnvelope;
    pendingEnvelope = null;
    flushScheduled = false;

    if (envelope === null) {
      return;
    }

    void options.adapter.send(envelope).catch(() => undefined);
  };

  return (context, event, snapshots): void => {
    const envelope: TelemetryEnvelope = {
      context,
      errors: [],
      events: [event],
      snapshots,
      spans: [],
    };

    pendingEnvelope =
      pendingEnvelope === null ? envelope : mergeTelemetryEnvelope(pendingEnvelope, envelope);

    if (!flushScheduled) {
      flushScheduled = true;
      scheduler(flush);
    }
  };
}

function mergeTelemetryEnvelope(
  current: TelemetryEnvelope,
  next: TelemetryEnvelope,
): TelemetryEnvelope {
  return {
    context: current.context,
    errors: [...current.errors, ...next.errors],
    events: [...current.events, ...next.events],
    snapshots: [...current.snapshots, ...next.snapshots],
    spans: [...current.spans, ...next.spans],
  };
}

function scheduleTelemetryFlush(flush: () => void): void {
  if (typeof window !== "undefined" && typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(
      () => {
        flush();
      },
      { timeout: 2_000 },
    );
    return;
  }

  setTimeout(flush, 0);
}
