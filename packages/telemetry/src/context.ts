import type { SessionId, TraceId } from "./trace-ids.js";

export const telemetryEnvironments = ["local", "test", "staging", "production"] as const;
export const telemetryPlatforms = ["web", "mobile", "convex", "tooling"] as const;

export type TelemetryEnvironment = (typeof telemetryEnvironments)[number];
export type TelemetryPlatform = (typeof telemetryPlatforms)[number];

export type TelemetryContext = {
  readonly appVersion: string;
  readonly environment: TelemetryEnvironment;
  readonly gitSha: string;
  readonly internalUserId?: string | undefined;
  readonly operationName: string;
  readonly platform: TelemetryPlatform;
  readonly routeOrScreen: string;
  readonly sessionId: SessionId;
  readonly startedAtMs: number;
  readonly traceId: TraceId;
};
