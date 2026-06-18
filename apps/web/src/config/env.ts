import { resolveFeatureFlags, type FeatureFlagSet } from "@starter/feature-flags";
import { appEnvSchema, type AppEnv } from "@starter/env";

const defaultLocalConvexUrl = "http://127.0.0.1:3210";
const defaultLocalAuthUrl = "http://127.0.0.1:4522";
const defaultLocalTelemetryCollectorUrl = "http://127.0.0.1:4510";

export type WebPublicConfig = {
  readonly appEnv: AppEnv;
  readonly convexUrl: string;
  readonly clerkPublishableKey?: string;
  readonly localAuthUrl?: string;
  readonly featureFlags: FeatureFlagSet;
  readonly mapProvider: WebMapProviderConfig;
  readonly telemetryCollectorUrl: string;
};

export type WebMapProviderConfig =
  | { readonly kind: "deterministic" }
  | { readonly kind: "maplibre"; readonly styleUrl: string };

export const webConfig = readWebPublicConfig();

export function readWebPublicConfig(): WebPublicConfig {
  return readWebPublicConfigFromImportMeta(import.meta.env);
}

export function readWebPublicConfigFromImportMeta(
  rawEnv: Record<string, string | boolean | undefined>,
): WebPublicConfig {
  const appEnv = appEnvSchema.parse(stringValue(rawEnv["VITE_APP_ENV"]) ?? "local");
  const convexUrl = stringValue(rawEnv["VITE_PUBLIC_CONVEX_URL"]) ?? defaultLocalConvexUrl;
  const clerkPublishableKey = stringValue(rawEnv["VITE_PUBLIC_CLERK_PUBLISHABLE_KEY"]);
  const localAuthUrl = stringValue(rawEnv["VITE_PUBLIC_LOCAL_AUTH_URL"]) ?? defaultLocalAuthUrl;
  const mapStyleUrl = stringValue(rawEnv["VITE_PUBLIC_MAP_STYLE_URL"]);
  const telemetryCollectorUrl =
    stringValue(rawEnv["VITE_PUBLIC_TELEMETRY_COLLECTOR_URL"]) ??
    (appEnv === "local" || appEnv === "test" ? defaultLocalTelemetryCollectorUrl : undefined);
  const featureFlags = resolveFeatureFlags(appEnv, {
    demoMode: stringValue(rawEnv["VITE_PUBLIC_DEMO_MODE"]),
  });

  if ((appEnv === "staging" || appEnv === "production") && clerkPublishableKey === undefined) {
    throw new Error("VITE_PUBLIC_CLERK_PUBLISHABLE_KEY is required outside local/test");
  }

  if (telemetryCollectorUrl === undefined) {
    throw new Error("VITE_PUBLIC_TELEMETRY_COLLECTOR_URL is required outside local/test");
  }

  return {
    appEnv,
    convexUrl,
    ...(clerkPublishableKey === undefined ? {} : { clerkPublishableKey }),
    featureFlags,
    ...(appEnv === "local" || appEnv === "test" ? { localAuthUrl } : {}),
    mapProvider:
      mapStyleUrl === undefined
        ? { kind: "deterministic" }
        : { kind: "maplibre", styleUrl: mapStyleUrl },
    telemetryCollectorUrl,
  };
}

function stringValue(value: string | boolean | undefined): string | undefined {
  if (typeof value !== "string" || value.length === 0) {
    return undefined;
  }

  return value;
}
