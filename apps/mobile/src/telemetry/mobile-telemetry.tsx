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
  type TelemetryStatus,
} from "@starter/telemetry";
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from "react";
import { mobileConfig } from "../config/mobile-env";

export type MobileTelemetryEventInput = Pick<TelemetryEvent, "attributes" | "name"> & {
  readonly operationName?: string | undefined;
  readonly routeOrScreen: string;
  readonly snapshots?: readonly SafeStateSnapshot[] | undefined;
  readonly status?: TelemetryStatus | undefined;
};

export type MobileTelemetry = {
  readonly createEvent: (input: MobileTelemetryEventInput) => TelemetryEvent;
  readonly recordEvent: (input: MobileTelemetryEventInput) => TelemetryEvent;
};

const MobileTelemetryContext = createContext<MobileTelemetry | null>(null);

export function MobileTelemetryProvider({ children }: { readonly children: ReactNode }): ReactNode {
  const baseContext = useMemo<TelemetryContext>(() => {
    return {
      appVersion: mobileConfig.build.version,
      environment: mobileConfig.appEnv,
      gitSha: mobileConfig.build.commit,
      operationName: "mobile.boot",
      platform: "mobile",
      routeOrScreen: "boot",
      sessionId: createSessionId(),
      startedAtMs: Date.now(),
      traceId: createTraceId(),
    };
  }, []);
  const adapter = useMemo<TelemetryAdapter>(() => {
    if (mobileConfig.telemetryCollectorUrl === undefined) {
      return createNoopTelemetryAdapter();
    }

    return createHttpTelemetryAdapter({ collectorUrl: mobileConfig.telemetryCollectorUrl });
  }, []);
  const recordEvent = useCallback<MobileTelemetry["recordEvent"]>(
    (input) => {
      const context: TelemetryContext = {
        ...baseContext,
        operationName: input.operationName ?? baseContext.operationName,
        routeOrScreen: input.routeOrScreen,
      };
      const event = createTelemetryEvent({
        attributes: input.attributes,
        context,
        name: input.name,
        status: input.status ?? "ok",
        timestampMs: Date.now(),
      });

      sendEvent(adapter, context, event, input.snapshots ?? []);
      return event;
    },
    [adapter, baseContext],
  );
  const value = useMemo<MobileTelemetry>(
    () => ({ createEvent: recordEvent, recordEvent }),
    [recordEvent],
  );

  useEffect(() => {
    recordEvent({
      attributes: { source: "auth" },
      name: "auth.bootstrap.started",
      operationName: "auth.bootstrap",
      routeOrScreen: "boot",
    });
    recordEvent({
      attributes: { routeOrScreen: "boot" },
      name: "route.viewed",
      operationName: "mobile.boot",
      routeOrScreen: "boot",
    });
  }, [recordEvent]);

  return (
    <MobileTelemetryContext.Provider value={value}>{children}</MobileTelemetryContext.Provider>
  );
}

export function useMobileTelemetry(): MobileTelemetry {
  const value = useContext(MobileTelemetryContext);

  if (value === null) {
    throw new Error("useMobileTelemetry must be used within MobileTelemetryProvider");
  }

  return value;
}

function sendEvent(
  adapter: TelemetryAdapter,
  context: TelemetryContext,
  event: TelemetryEvent,
  snapshots: readonly SafeStateSnapshot[],
): void {
  void adapter
    .send({
      context,
      errors: [],
      events: [event],
      snapshots,
      spans: [],
    })
    .catch(() => undefined);
}
