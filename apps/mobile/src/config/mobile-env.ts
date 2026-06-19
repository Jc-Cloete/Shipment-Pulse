import type { AppEnv } from "@starter/env";

const defaultLocalConvexUrl = "http://127.0.0.1:3210";
const defaultLocalAuthUrl = "http://127.0.0.1:4522";
const defaultLocalTelemetryCollectorUrl = "http://127.0.0.1:4510";

export type MobileBuildInfo = {
  readonly builtAt: string;
  readonly commit: string;
  readonly version: string;
};

export type MobilePublicConfig = {
  readonly androidPackage: string;
  readonly appEnv: AppEnv;
  readonly appName: string;
  readonly build: MobileBuildInfo;
  readonly clerkPublishableKey?: string | undefined;
  readonly convexUrl: string;
  readonly easProjectId?: string | undefined;
  readonly featureFlags: MobileFeatureFlagSet;
  readonly iosBundleIdentifier: string;
  readonly localAuthUrl?: string | undefined;
  readonly mapProvider: MobileMapProviderConfig;
  readonly routeGeometryProvider: MobileRouteGeometryProviderConfig;
  readonly scheme: string;
  readonly slug: string;
  readonly telemetryCollectorUrl?: string | undefined;
  readonly usesDevelopmentClerkKey: boolean;
};

export type MobileMapProviderConfig =
  | { readonly kind: "deterministic" }
  | {
      readonly kind: "maplibre";
      readonly styleUrls: {
        readonly dark: string;
        readonly light: string;
      };
    };

export type MobileRouteGeometryProviderConfig =
  | { readonly kind: "none" }
  | { readonly baseUrl: string; readonly kind: "osrm" };

export type MobileFeatureFlagSet = {
  readonly componentGallery: boolean;
  readonly demoMode: boolean;
  readonly localTraceViewerLink: boolean;
};

export const mobileConfig = readMobilePublicConfig();

export function readMobilePublicConfig(): MobilePublicConfig {
  return (
    readMobilePublicConfigFromExpoExtra(readExpoConstantsExtra()) ??
    readMobilePublicConfigFromRawEnv(process.env)
  );
}

export function readMobilePublicConfigFromExpoExtra(
  extra: unknown,
): MobilePublicConfig | undefined {
  const extraRecord = recordFromUnknown(extra);
  const embeddedConfig = recordFromUnknown(extraRecord?.["mobileConfig"]);

  if (embeddedConfig === undefined) {
    return undefined;
  }

  return readMobilePublicConfigFromEmbeddedConfig(embeddedConfig);
}

export function readMobilePublicConfigFromEmbeddedConfig(
  embeddedConfig: Record<string, unknown>,
): MobilePublicConfig {
  const appEnv = parseAppEnv(requiredEmbeddedString(embeddedConfig, "appEnv"));
  const androidPackage = requiredEmbeddedString(embeddedConfig, "androidPackage");
  const appName = requiredEmbeddedString(embeddedConfig, "appName");
  const build = requiredRecord(embeddedConfig, "build");
  const clerkPublishableKey = optionalEmbeddedString(embeddedConfig, "clerkPublishableKey");
  const convexUrl = requiredEmbeddedString(embeddedConfig, "convexUrl");
  const easProjectId = optionalEmbeddedString(embeddedConfig, "easProjectId");
  const featureFlags = requiredRecord(embeddedConfig, "featureFlags");
  const iosBundleIdentifier = requiredEmbeddedString(embeddedConfig, "iosBundleIdentifier");
  const localAuthUrl = optionalEmbeddedString(embeddedConfig, "localAuthUrl");
  const mapProvider = optionalRecord(embeddedConfig, "mapProvider");
  const routeGeometryProvider = optionalRecord(embeddedConfig, "routeGeometryProvider");
  const scheme = requiredEmbeddedString(embeddedConfig, "scheme");
  const slug = requiredEmbeddedString(embeddedConfig, "slug");
  const telemetryCollectorUrl = optionalEmbeddedString(embeddedConfig, "telemetryCollectorUrl");

  if ((appEnv === "staging" || appEnv === "production") && clerkPublishableKey === undefined) {
    throw new Error("extra.mobileConfig.clerkPublishableKey is required outside local/test");
  }

  validateSlug(slug);
  validateScheme(scheme);
  validateBundleIdentifier(iosBundleIdentifier, "iOS bundle identifier");
  validateBundleIdentifier(androidPackage, "Android package");

  return {
    androidPackage,
    appEnv,
    appName,
    build: {
      builtAt: requiredEmbeddedString(build, "builtAt"),
      commit: requiredEmbeddedString(build, "commit"),
      version: requiredEmbeddedString(build, "version"),
    },
    ...(clerkPublishableKey === undefined ? {} : { clerkPublishableKey }),
    convexUrl,
    ...(easProjectId === undefined ? {} : { easProjectId }),
    featureFlags: {
      componentGallery: requiredEmbeddedBoolean(featureFlags, "componentGallery"),
      demoMode: requiredEmbeddedBoolean(featureFlags, "demoMode"),
      localTraceViewerLink: requiredEmbeddedBoolean(featureFlags, "localTraceViewerLink"),
    },
    iosBundleIdentifier,
    ...(localAuthUrl === undefined ? {} : { localAuthUrl }),
    mapProvider: parseEmbeddedMapProvider(mapProvider),
    routeGeometryProvider: parseEmbeddedRouteGeometryProvider(routeGeometryProvider),
    scheme,
    slug,
    ...(telemetryCollectorUrl === undefined ? {} : { telemetryCollectorUrl }),
    usesDevelopmentClerkKey:
      optionalEmbeddedBoolean(embeddedConfig, "usesDevelopmentClerkKey") ??
      clerkPublishableKey?.startsWith("pk_test_") === true,
  };
}

function readExpoConstantsExtra(): unknown {
  try {
    // Expo config evaluation runs this file in Node, where expo-constants cannot be statically imported.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const constantsModule = require("expo-constants") as {
      readonly default?: {
        readonly expoConfig?: { readonly extra?: unknown } | null;
      };
      readonly expoConfig?: { readonly extra?: unknown } | null;
    };
    const constants = constantsModule.default ?? constantsModule;

    return constants.expoConfig?.extra;
  } catch {
    return undefined;
  }
}

export function readMobilePublicConfigFromRawEnv(
  rawEnv: Record<string, string | undefined>,
): MobilePublicConfig {
  const appEnv = parseAppEnv(firstString(rawEnv, ["EXPO_PUBLIC_APP_ENV", "APP_ENV"]) ?? "local");
  const appName = requiredString("EXPO_PUBLIC_APP_NAME", "Shipment Pulse");
  const slug = requiredString("EXPO_PUBLIC_APP_SLUG", "shipment-pulse");
  const scheme = requiredString("EXPO_PUBLIC_APP_SCHEME", "shipmentpulse");
  const iosBundleIdentifier = requiredString(
    "EXPO_PUBLIC_IOS_BUNDLE_IDENTIFIER",
    "com.shipmentpulse.mobile",
  );
  const androidPackage = requiredString("EXPO_PUBLIC_ANDROID_PACKAGE", "com.shipmentpulse.mobile");
  const convexUrl =
    firstString(rawEnv, ["EXPO_PUBLIC_CONVEX_URL", "PUBLIC_CONVEX_URL"]) ?? defaultLocalConvexUrl;
  const clerkPublishableKey = firstString(rawEnv, [
    "EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY",
    "PUBLIC_CLERK_PUBLISHABLE_KEY",
  ]);
  const localAuthUrl =
    firstString(rawEnv, ["EXPO_PUBLIC_LOCAL_AUTH_URL", "LOCAL_AUTH_URL"]) ??
    (appEnv === "local" || appEnv === "test" ? defaultLocalAuthUrl : undefined);
  const rawTelemetryCollectorUrl = firstString(rawEnv, [
    "EXPO_PUBLIC_TELEMETRY_COLLECTOR_URL",
    "PUBLIC_TELEMETRY_COLLECTOR_URL",
  ]);
  const mapStyleUrl = firstString(rawEnv, [
    "EXPO_PUBLIC_MAP_STYLE_URL",
    "PUBLIC_MAP_STYLE_URL",
    "VITE_PUBLIC_MAP_STYLE_URL",
  ]);
  const mapLightStyleUrl =
    firstString(rawEnv, [
      "EXPO_PUBLIC_MAP_LIGHT_STYLE_URL",
      "PUBLIC_MAP_LIGHT_STYLE_URL",
      "VITE_PUBLIC_MAP_LIGHT_STYLE_URL",
    ]) ?? mapStyleUrl;
  const mapDarkStyleUrl =
    firstString(rawEnv, [
      "EXPO_PUBLIC_MAP_DARK_STYLE_URL",
      "PUBLIC_MAP_DARK_STYLE_URL",
      "VITE_PUBLIC_MAP_DARK_STYLE_URL",
    ]) ?? mapStyleUrl;
  const routeGeometryUrl = firstString(rawEnv, [
    "EXPO_PUBLIC_ROUTE_GEOMETRY_URL",
    "PUBLIC_ROUTE_GEOMETRY_URL",
    "VITE_PUBLIC_ROUTE_GEOMETRY_URL",
  ]);
  const telemetryDisabled = rawTelemetryCollectorUrl === "disabled";
  const telemetryCollectorUrl =
    resolveTelemetryCollectorUrl(rawTelemetryCollectorUrl) ??
    (appEnv === "local" || appEnv === "test" ? defaultLocalTelemetryCollectorUrl : undefined);
  const usesDevelopmentClerkKey = clerkPublishableKey?.startsWith("pk_test_") === true;
  const easProjectId = firstString(rawEnv, ["EXPO_PUBLIC_EAS_PROJECT_ID", "EAS_PROJECT_ID"]);
  const featureFlags = resolveMobileFeatureFlags(
    appEnv,
    firstString(rawEnv, ["EXPO_PUBLIC_DEMO_MODE", "PUBLIC_DEMO_MODE"]),
  );

  if ((appEnv === "staging" || appEnv === "production") && clerkPublishableKey === undefined) {
    throw new Error("EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY is required outside local/test");
  }

  if (
    telemetryCollectorUrl === undefined &&
    !telemetryDisabled &&
    appEnv !== "local" &&
    appEnv !== "test"
  ) {
    throw new Error("EXPO_PUBLIC_TELEMETRY_COLLECTOR_URL is required outside local/test");
  }

  validateSlug(slug);
  validateScheme(scheme);
  validateBundleIdentifier(iosBundleIdentifier, "iOS bundle identifier");
  validateBundleIdentifier(androidPackage, "Android package");

  return {
    androidPackage,
    appEnv,
    appName,
    build: {
      builtAt: firstString(rawEnv, ["EXPO_PUBLIC_BUILD_TIME", "BUILD_TIME"]) ?? "local",
      commit: firstString(rawEnv, ["EXPO_PUBLIC_GIT_SHA", "GIT_SHA"]) ?? "local",
      version: firstString(rawEnv, ["EXPO_PUBLIC_APP_VERSION", "APP_VERSION"]) ?? "0.0.0",
    },
    ...(clerkPublishableKey === undefined ? {} : { clerkPublishableKey }),
    convexUrl,
    ...(easProjectId === undefined ? {} : { easProjectId }),
    featureFlags,
    iosBundleIdentifier,
    ...(localAuthUrl === undefined ? {} : { localAuthUrl }),
    mapProvider: resolveMapProvider(mapLightStyleUrl, mapDarkStyleUrl),
    routeGeometryProvider:
      routeGeometryUrl === undefined
        ? { kind: "none" }
        : { baseUrl: routeGeometryUrl, kind: "osrm" },
    scheme,
    slug,
    ...(telemetryCollectorUrl === undefined ? {} : { telemetryCollectorUrl }),
    usesDevelopmentClerkKey,
  };
}

function firstString(
  rawEnv: Record<string, string | undefined>,
  names: readonly string[],
): string | undefined {
  for (const name of names) {
    const value = rawEnv[name];

    if (value !== undefined && value.length > 0) {
      return value;
    }
  }

  return undefined;
}

function parseAppEnv(value: string): AppEnv {
  if (value === "local" || value === "test" || value === "staging" || value === "production") {
    return value;
  }

  throw new Error(`Invalid APP_ENV: ${value}`);
}

function resolveMobileFeatureFlags(
  appEnv: AppEnv,
  demoModeOverride: string | undefined,
): MobileFeatureFlagSet {
  const localToolingEnabled = appEnv === "local" || appEnv === "test";
  const demoModeDefault = appEnv !== "production";

  return {
    componentGallery: localToolingEnabled,
    demoMode: resolveBooleanOverride(demoModeOverride, demoModeDefault),
    localTraceViewerLink: localToolingEnabled,
  };
}

function resolveBooleanOverride(value: string | undefined, defaultValue: boolean): boolean {
  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return defaultValue;
}

function resolveTelemetryCollectorUrl(value: string | undefined): string | undefined {
  if (value === undefined || value === "disabled") {
    return undefined;
  }

  return value;
}

function resolveMapProvider(
  lightStyleUrl: string | undefined,
  darkStyleUrl: string | undefined,
): MobileMapProviderConfig {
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

function recordFromUnknown(value: unknown): Record<string, unknown> | undefined {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return undefined;
  }

  return value as Record<string, unknown>;
}

function requiredRecord(record: Record<string, unknown>, name: string): Record<string, unknown> {
  const value = recordFromUnknown(record[name]);

  if (value === undefined) {
    throw new Error(`extra.mobileConfig.${name} is required`);
  }

  return value;
}

function optionalRecord(
  record: Record<string, unknown>,
  name: string,
): Record<string, unknown> | undefined {
  return recordFromUnknown(record[name]);
}

function parseEmbeddedMapProvider(
  provider: Record<string, unknown> | undefined,
): MobileMapProviderConfig {
  if (provider === undefined) {
    return { kind: "deterministic" };
  }

  const kind = requiredEmbeddedString(provider, "kind");

  if (kind === "deterministic") {
    return { kind };
  }

  if (kind !== "maplibre") {
    throw new Error(`extra.mobileConfig.mapProvider.kind is invalid: ${kind}`);
  }

  const styleUrls = requiredRecord(provider, "styleUrls");

  return {
    kind,
    styleUrls: {
      dark: requiredEmbeddedString(styleUrls, "dark"),
      light: requiredEmbeddedString(styleUrls, "light"),
    },
  };
}

function parseEmbeddedRouteGeometryProvider(
  provider: Record<string, unknown> | undefined,
): MobileRouteGeometryProviderConfig {
  if (provider === undefined) {
    return { kind: "none" };
  }

  const kind = requiredEmbeddedString(provider, "kind");

  if (kind === "none") {
    return { kind };
  }

  if (kind !== "osrm") {
    throw new Error(`extra.mobileConfig.routeGeometryProvider.kind is invalid: ${kind}`);
  }

  return { baseUrl: requiredEmbeddedString(provider, "baseUrl"), kind };
}

function optionalEmbeddedString(record: Record<string, unknown>, name: string): string | undefined {
  const value = record[name];

  if (typeof value !== "string" || value.length === 0) {
    return undefined;
  }

  return value;
}

function requiredEmbeddedString(record: Record<string, unknown>, name: string): string {
  const value = optionalEmbeddedString(record, name);

  if (value === undefined) {
    throw new Error(`extra.mobileConfig.${name} is required`);
  }

  return value;
}

function optionalEmbeddedBoolean(
  record: Record<string, unknown>,
  name: string,
): boolean | undefined {
  const value = record[name];

  if (typeof value !== "boolean") {
    return undefined;
  }

  return value;
}

function requiredEmbeddedBoolean(record: Record<string, unknown>, name: string): boolean {
  const value = optionalEmbeddedBoolean(record, name);

  if (value === undefined) {
    throw new Error(`extra.mobileConfig.${name} is required`);
  }

  return value;
}

function requiredString(name: string, value: string): string {
  if (value.length === 0) {
    throw new Error(`${name} must not be empty`);
  }

  return value;
}

function validateSlug(slug: string): void {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error("EXPO_PUBLIC_APP_SLUG must use lowercase letters, numbers, and hyphens");
  }
}

function validateScheme(scheme: string): void {
  if (!/^[a-z][a-z0-9+.-]*$/.test(scheme)) {
    throw new Error("EXPO_PUBLIC_APP_SCHEME must be a valid URL scheme");
  }
}

function validateBundleIdentifier(value: string, label: string): void {
  if (!/^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$/.test(value)) {
    throw new Error(`${label} must be a reverse-DNS identifier`);
  }
}
