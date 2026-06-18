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
  readonly geocodingProvider: WebGeocodingProviderConfig;
  readonly mapProvider: WebMapProviderConfig;
  readonly routeGeometryProvider: WebRouteGeometryProviderConfig;
  readonly telemetryCollectorUrl?: string | undefined;
  readonly usesDevelopmentClerkKey: boolean;
};

export type WebGeocodingProviderConfig =
  | { readonly kind: "none" }
  | { readonly baseUrl: string; readonly kind: "photon" };

export type WebMapProviderConfig =
  | { readonly kind: "deterministic" }
  | {
      readonly kind: "maplibre";
      readonly styleUrls: {
        readonly dark: string;
        readonly light: string;
      };
    };

export type WebRouteGeometryProviderConfig =
  | { readonly kind: "none" }
  | { readonly baseUrl: string; readonly kind: "osrm" };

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
  const geocodingUrl = stringValue(rawEnv["VITE_PUBLIC_GEOCODING_URL"]);
  const mapStyleUrl = stringValue(rawEnv["VITE_PUBLIC_MAP_STYLE_URL"]);
  const mapLightStyleUrl = stringValue(rawEnv["VITE_PUBLIC_MAP_LIGHT_STYLE_URL"]) ?? mapStyleUrl;
  const mapDarkStyleUrl = stringValue(rawEnv["VITE_PUBLIC_MAP_DARK_STYLE_URL"]) ?? mapStyleUrl;
  const routeGeometryUrl = stringValue(rawEnv["VITE_PUBLIC_ROUTE_GEOMETRY_URL"]);
  const rawTelemetryCollectorUrl = stringValue(rawEnv["VITE_PUBLIC_TELEMETRY_COLLECTOR_URL"]);
  const telemetryDisabled = rawTelemetryCollectorUrl === "disabled";
  const telemetryCollectorUrl =
    resolveTelemetryCollectorUrl(rawTelemetryCollectorUrl) ??
    (appEnv === "local" || appEnv === "test" ? defaultLocalTelemetryCollectorUrl : undefined);
  const usesDevelopmentClerkKey = clerkPublishableKey?.startsWith("pk_test_") === true;
  const featureFlags = resolveFeatureFlags(appEnv, {
    demoMode: stringValue(rawEnv["VITE_PUBLIC_DEMO_MODE"]),
  });

  if ((appEnv === "staging" || appEnv === "production") && clerkPublishableKey === undefined) {
    throw new Error("VITE_PUBLIC_CLERK_PUBLISHABLE_KEY is required outside local/test");
  }

  if (
    telemetryCollectorUrl === undefined &&
    !telemetryDisabled &&
    appEnv !== "local" &&
    appEnv !== "test"
  ) {
    throw new Error("VITE_PUBLIC_TELEMETRY_COLLECTOR_URL is required outside local/test");
  }

  return {
    appEnv,
    convexUrl,
    ...(clerkPublishableKey === undefined ? {} : { clerkPublishableKey }),
    featureFlags,
    geocodingProvider:
      geocodingUrl === undefined ? { kind: "none" } : { baseUrl: geocodingUrl, kind: "photon" },
    ...(appEnv === "local" || appEnv === "test" ? { localAuthUrl } : {}),
    mapProvider: resolveMapProvider(mapLightStyleUrl, mapDarkStyleUrl),
    routeGeometryProvider:
      routeGeometryUrl === undefined
        ? { kind: "none" }
        : { baseUrl: routeGeometryUrl, kind: "osrm" },
    ...(telemetryCollectorUrl === undefined ? {} : { telemetryCollectorUrl }),
    usesDevelopmentClerkKey,
  };
}

function resolveMapProvider(
  lightStyleUrl: string | undefined,
  darkStyleUrl: string | undefined,
): WebMapProviderConfig {
  const fallbackStyleUrl = lightStyleUrl ?? darkStyleUrl;

  if (fallbackStyleUrl === undefined) {
    return { kind: "deterministic" };
  }

  return {
    kind: "maplibre",
    styleUrls: {
      dark: darkStyleUrl ?? fallbackStyleUrl,
      light: lightStyleUrl ?? fallbackStyleUrl,
    },
  };
}

function stringValue(value: string | boolean | undefined): string | undefined {
  if (typeof value !== "string" || value.length === 0) {
    return undefined;
  }

  return value;
}

function resolveTelemetryCollectorUrl(value: string | undefined): string | undefined {
  if (value === undefined || value === "disabled") {
    return undefined;
  }

  return value;
}
