import type { AppEnv } from "./app-env.js";

export type EnvVisibility = "public" | "secret";
export type EnvSurface = "web" | "mobile" | "convex" | "ci" | "vercel" | "eas" | "scripts";
export type EnvProviderDestination =
  | "Ignored local env"
  | "Clerk dashboard"
  | "Convex dashboard"
  | "Vercel preview/production env"
  | "EAS project env"
  | "GitHub Actions secret"
  | "build metadata";
export type EnvValidationRule =
  | "app-env"
  | "boolean"
  | "url"
  | "optional-url"
  | "clerk-publishable-key-or-placeholder"
  | "clerk-secret-placeholder"
  | "clerk-application-id"
  | "vercel-id-placeholder"
  | "eas-project-id-placeholder"
  | "mobile-scheme"
  | "reverse-dns"
  | "git-sha"
  | "build-time";

export type EnvVariableDefinition = {
  readonly name: string;
  readonly description: string;
  readonly visibility: EnvVisibility;
  readonly requiredIn: readonly AppEnv[];
  readonly surfaces: readonly EnvSurface[];
  readonly optional: boolean;
  readonly example: string;
  readonly validationRule: EnvValidationRule;
  readonly providerDestination: EnvProviderDestination;
};

export const envMatrix = [
  defineEnv(
    "APP_ENV",
    "Explicit application environment. Do not use NODE_ENV for app behavior.",
    "public",
    ["local", "test", "staging", "production"],
    ["web", "mobile", "convex", "ci", "vercel", "eas", "scripts"],
    false,
    "local",
    "app-env",
    "Ignored local env",
  ),
  defineEnv(
    "PUBLIC_CONVEX_URL",
    "Public Convex client URL for the active environment.",
    "public",
    ["staging", "production"],
    ["web", "mobile", "vercel", "eas"],
    false,
    "https://replace-with-convex-deployment.example",
    "url",
    "Vercel preview/production env",
  ),
  defineEnv(
    "PUBLIC_CLERK_PUBLISHABLE_KEY",
    "Public Clerk publishable key for real auth environments. Production should use a live key.",
    "public",
    ["staging", "production"],
    ["web", "mobile", "vercel", "eas"],
    false,
    "replace-with-clerk-publishable-key",
    "clerk-publishable-key-or-placeholder",
    "Clerk dashboard",
  ),
  defineEnv(
    "PUBLIC_DEMO_MODE",
    "Enables the obvious demo role assignment surfaces for real signed-in users.",
    "public",
    [],
    ["web", "mobile", "convex", "vercel", "eas"],
    true,
    "true",
    "boolean",
    "Vercel preview/production env",
  ),
  defineEnv(
    "ALLOW_DEMO_SEED",
    "Allows production Convex demo seed data when production is intentionally acting as a demo.",
    "public",
    [],
    ["convex", "scripts"],
    true,
    "false",
    "boolean",
    "Convex dashboard",
  ),
  defineEnv(
    "CLERK_SECRET_KEY",
    "Server-side Clerk secret key; never expose to app bundles.",
    "secret",
    ["staging", "production"],
    ["ci", "vercel"],
    false,
    "replace-with-clerk-secret-key",
    "clerk-secret-placeholder",
    "GitHub Actions secret",
  ),
  defineEnv(
    "CLERK_JWT_ISSUER_DOMAIN",
    "Clerk issuer domain used by Convex auth verification.",
    "public",
    ["staging", "production"],
    ["convex", "ci"],
    false,
    "https://replace-with-clerk-issuer.example",
    "url",
    "Convex dashboard",
  ),
  defineEnv(
    "CLERK_JWT_APPLICATION_ID",
    "Clerk JWT template application ID for Convex auth.",
    "public",
    ["staging", "production"],
    ["convex", "ci"],
    false,
    "convex",
    "clerk-application-id",
    "Convex dashboard",
  ),
  defineEnv(
    "LOCAL_AUTH_ISSUER",
    "Deterministic local/test auth issuer URL.",
    "public",
    ["local", "test"],
    ["convex", "scripts"],
    true,
    "http://127.0.0.1:4522",
    "url",
    "Ignored local env",
  ),
  defineEnv(
    "LOCAL_AUTH_JWKS_URL",
    "Deterministic local/test JWKS URL for Convex auth.",
    "public",
    ["local", "test"],
    ["convex", "scripts"],
    true,
    "http://127.0.0.1:4522/.well-known/jwks.json",
    "url",
    "Ignored local env",
  ),
  defineEnv(
    "LOCAL_AUTH_URL",
    "Local/test auth service URL for app clients.",
    "public",
    ["local", "test"],
    ["web", "mobile", "scripts"],
    true,
    "http://127.0.0.1:4522",
    "url",
    "Ignored local env",
  ),
  defineEnv(
    "PUBLIC_TELEMETRY_COLLECTOR_URL",
    "Telemetry collector or adapter URL for local/test and real environments, or disabled for the no-op adapter.",
    "public",
    ["staging", "production"],
    ["web", "mobile", "vercel", "eas", "scripts"],
    true,
    "http://127.0.0.1:4510",
    "url",
    "Vercel preview/production env",
  ),
  defineEnv(
    "PUBLIC_GEOCODING_URL",
    "Optional public Photon-compatible geocoding endpoint used by web shipment address autocomplete.",
    "public",
    [],
    ["web", "vercel"],
    true,
    "https://photon.example.invalid/api",
    "optional-url",
    "Vercel preview/production env",
  ),
  defineEnv(
    "PUBLIC_MAP_STYLE_URL",
    "Optional fallback public MapLibre style URL used for both light and dark web/mobile map basemaps.",
    "public",
    [],
    ["web", "mobile", "vercel", "eas"],
    true,
    "https://maps.example.invalid/style.json",
    "optional-url",
    "Vercel preview/production env",
  ),
  defineEnv(
    "PUBLIC_MAP_LIGHT_STYLE_URL",
    "Optional public MapLibre style URL for light-mode web/mobile map basemaps.",
    "public",
    [],
    ["web", "mobile", "vercel", "eas"],
    true,
    "https://maps.example.invalid/light-style.json",
    "optional-url",
    "Vercel preview/production env",
  ),
  defineEnv(
    "PUBLIC_MAP_DARK_STYLE_URL",
    "Optional public MapLibre style URL for dark-mode web/mobile map basemaps.",
    "public",
    [],
    ["web", "mobile", "vercel", "eas"],
    true,
    "https://maps.example.invalid/dark-style.json",
    "optional-url",
    "Vercel preview/production env",
  ),
  defineEnv(
    "PUBLIC_ROUTE_GEOMETRY_URL",
    "Optional public OSRM-compatible route endpoint used to replace missing shipment geometry with road-following routes.",
    "public",
    [],
    ["web", "mobile", "vercel", "eas"],
    true,
    "https://router.example.invalid/route/v1/driving",
    "optional-url",
    "Vercel preview/production env",
  ),
  defineEnv(
    "VERCEL_PROJECT_ID",
    "Vercel project identifier stored only in ignored/provider state.",
    "public",
    ["staging", "production"],
    ["ci", "vercel"],
    true,
    "replace-with-vercel-project-id",
    "vercel-id-placeholder",
    "GitHub Actions secret",
  ),
  defineEnv(
    "VERCEL_ORG_ID",
    "Vercel org/team identifier stored only in ignored/provider state.",
    "public",
    ["staging", "production"],
    ["ci", "vercel"],
    true,
    "replace-with-vercel-org-id",
    "vercel-id-placeholder",
    "GitHub Actions secret",
  ),
  defineEnv(
    "EAS_PROJECT_ID",
    "Expo EAS project identifier for native builds.",
    "public",
    ["staging", "production"],
    ["mobile", "eas"],
    true,
    "replace-with-eas-project-id",
    "eas-project-id-placeholder",
    "EAS project env",
  ),
  defineEnv(
    "MOBILE_APP_SCHEME",
    "Mobile deep-link URL scheme.",
    "public",
    ["local", "test", "staging", "production"],
    ["mobile", "eas"],
    false,
    "shipmentpulse",
    "mobile-scheme",
    "Ignored local env",
  ),
  defineEnv(
    "MOBILE_IOS_BUNDLE_IDENTIFIER",
    "iOS bundle identifier.",
    "public",
    ["local", "test", "staging", "production"],
    ["mobile", "eas"],
    false,
    "com.shipmentpulse.mobile",
    "reverse-dns",
    "EAS project env",
  ),
  defineEnv(
    "MOBILE_ANDROID_PACKAGE",
    "Android package identifier.",
    "public",
    ["local", "test", "staging", "production"],
    ["mobile", "eas"],
    false,
    "com.shipmentpulse.mobile",
    "reverse-dns",
    "EAS project env",
  ),
  defineEnv(
    "GIT_SHA",
    "Build commit SHA for diagnostics.",
    "public",
    [],
    ["web", "mobile", "ci", "vercel", "eas"],
    true,
    "0000000000000000000000000000000000000000",
    "git-sha",
    "build metadata",
  ),
  defineEnv(
    "BUILD_TIME",
    "Build timestamp for diagnostics.",
    "public",
    [],
    ["web", "mobile", "ci", "vercel", "eas"],
    true,
    "2026-01-01T00:00:00.000Z",
    "build-time",
    "build metadata",
  ),
] as const satisfies readonly EnvVariableDefinition[];

export function envEntriesForSurface(surface: EnvSurface): readonly EnvVariableDefinition[] {
  return envMatrix.filter((entry) => entry.surfaces.includes(surface));
}

function defineEnv(
  name: string,
  description: string,
  visibility: EnvVisibility,
  requiredIn: readonly AppEnv[],
  surfaces: readonly EnvSurface[],
  optional: boolean,
  example: string,
  validationRule: EnvValidationRule,
  providerDestination: EnvProviderDestination,
): EnvVariableDefinition {
  return {
    description,
    example,
    name,
    optional,
    providerDestination,
    requiredIn,
    surfaces,
    validationRule,
    visibility,
  };
}
