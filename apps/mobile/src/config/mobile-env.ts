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
  readonly scheme: string;
  readonly slug: string;
  readonly telemetryCollectorUrl?: string | undefined;
};

export type MobileFeatureFlagSet = {
  readonly componentGallery: boolean;
  readonly demoMode: boolean;
  readonly localTraceViewerLink: boolean;
};

export const mobileConfig = readMobilePublicConfig();

export function readMobilePublicConfig(): MobilePublicConfig {
  return readMobilePublicConfigFromRawEnv(process.env);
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
  const telemetryDisabled = rawTelemetryCollectorUrl === "disabled";
  const telemetryCollectorUrl =
    resolveTelemetryCollectorUrl(rawTelemetryCollectorUrl) ??
    (appEnv === "local" || appEnv === "test" ? defaultLocalTelemetryCollectorUrl : undefined);
  const easProjectId = firstString(rawEnv, ["EXPO_PUBLIC_EAS_PROJECT_ID", "EAS_PROJECT_ID"]);
  const featureFlags = resolveMobileFeatureFlags(
    appEnv,
    firstString(rawEnv, ["EXPO_PUBLIC_DEMO_MODE", "PUBLIC_DEMO_MODE"]),
  );

  if ((appEnv === "staging" || appEnv === "production") && clerkPublishableKey === undefined) {
    throw new Error("EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY is required outside local/test");
  }

  if (appEnv === "production" && clerkPublishableKey?.startsWith("pk_test_") === true) {
    throw new Error("EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY must use a live Clerk key in production");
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
    scheme,
    slug,
    ...(telemetryCollectorUrl === undefined ? {} : { telemetryCollectorUrl }),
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
