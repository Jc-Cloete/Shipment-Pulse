# Configuration

Status: Shipment Pulse typed config and local bootstrap baseline
Last reviewed: 2026-06-17

All configuration must be explicitly typed and validated. Raw env access is restricted to env boundary modules.

## Phase 2 Env Matrix

The canonical env matrix lives in `packages/env/src/env-matrix.ts`.

Rules:

- `APP_ENV` is the application environment source of truth.
- `NODE_ENV` must not drive app behavior.
- App code imports typed config objects instead of raw env values.
- Public env prefixes such as `VITE_*` and `EXPO_PUBLIC_*` are implementation details hidden behind env modules.

## Convex Auth Env

Convex backend env reads are isolated to `convex/env.ts`.

Local/test defaults:

- `APP_ENV=local` unless explicitly set.
- `LOCAL_AUTH_ISSUER` defaults to `http://127.0.0.1:4522`.
- `LOCAL_AUTH_JWKS_URL` defaults to `http://127.0.0.1:4522/.well-known/jwks.json`.

Real environments require Clerk JWT config:

- `CLERK_JWT_ISSUER_DOMAIN`
- `CLERK_JWT_APPLICATION_ID`

These values are separate from frontend Clerk publishable keys and server-side Clerk secret keys. Convex uses them only to verify JWTs.

`./scripts/start` owns local Convex bootstrap for development and tests. It selects an existing local deployment when present, initializes an anonymous local deployment when `.env.local` is missing, restarts owned Convex listeners on fresh runs before probing the fixed local ports, configures local auth env values against the responding backend, and seeds deterministic Shipment Pulse data after the local backend responds. Status tooling accepts both older Convex CLI keys (`CONVEX_URL`, `CONVEX_SITE_URL`) and current anonymous-local keys (`EXPO_PUBLIC_CONVEX_URL`, `EXPO_PUBLIC_CONVEX_SITE_URL`) when reading local state.

## Local Generated State

`./scripts/start` may create or update these ignored files:

- `.env.local`: Convex CLI deployment URL state, including local Convex client/site URLs.
- `.convex/`: Convex local deployment state.
- `.local/generated/local-services.json`: sanitized local service status.
- `.local/logs/`: local auth, telemetry collector, Convex dev, web app, and Expo dev-client logs.
- `.local/pids/`: process IDs for local background services.
- `.local/telemetry/`: local SQLite trace store.

Do not commit local generated state or real secrets. Generated state is for local automation and status reporting only.

## Boundary Rules

- Raw `process.env` access is allowed in `packages/env/`, `convex/env.ts`, `apps/mobile/src/config/mobile-env.ts`, and `tools/cli/src/lib/env.ts` only.
- Raw `import.meta.env` access is allowed in `apps/web/src/config/env.ts` only for the web app.
- `convex/auth.config.ts` must use `convex/env.ts` instead of reading env directly.
- Optional config must be explicitly represented in the env matrix and docs.
- Missing required config should fail during startup, verification, or provider configuration.

## Web Runtime Config

`apps/web/src/config/env.ts` maps Vite public env values into `WebPublicConfig`.

Local/test defaults:

- `APP_ENV` defaults to `local` through `VITE_APP_ENV`.
- `PUBLIC_CONVEX_URL` defaults to `http://127.0.0.1:3210` through `VITE_PUBLIC_CONVEX_URL`.
- deterministic local auth uses `http://127.0.0.1:4522`.
- LAN mode may override local/test auth through `VITE_PUBLIC_LOCAL_AUTH_URL`.
- local/test telemetry uses `http://127.0.0.1:4510` through `VITE_PUBLIC_TELEMETRY_COLLECTOR_URL`.
- shipment address autocomplete is disabled unless `VITE_PUBLIC_GEOCODING_URL` provides a
  Photon-compatible geocoding endpoint.
- route maps use the deterministic SVG renderer unless a public MapLibre style URL is configured.
  `VITE_PUBLIC_MAP_LIGHT_STYLE_URL` and `VITE_PUBLIC_MAP_DARK_STYLE_URL` provide theme-specific
  basemaps; `VITE_PUBLIC_MAP_STYLE_URL` remains a single-style fallback for both themes.
- road-following route geometry is disabled unless `VITE_PUBLIC_ROUTE_GEOMETRY_URL` provides an
  OSRM-compatible route endpoint.
- the local web app binds to `http://127.0.0.1:5173`, or `0.0.0.0:5173` only when `./scripts/start --lan` is used.

Staging and production require a Clerk publishable key through `VITE_PUBLIC_CLERK_PUBLISHABLE_KEY`.
Production deployments should use a live Clerk application key; development keys beginning with
`pk_test_` keep the app bootable but remain diagnostic debt and Clerk will warn in the browser. Real
environments also require an explicit telemetry setting through
`VITE_PUBLIC_TELEMETRY_COLLECTOR_URL`: set it to a collector or adapter URL to emit telemetry, or to
`disabled` to use the no-op telemetry adapter without browser network requests. Components and
routes must import typed config, not raw Vite env.

`PUBLIC_GEOCODING_URL`, `PUBLIC_MAP_STYLE_URL`, `PUBLIC_MAP_LIGHT_STYLE_URL`,
`PUBLIC_MAP_DARK_STYLE_URL`, and `PUBLIC_ROUTE_GEOMETRY_URL` are optional in every environment.
When present for web, they are exposed to the client bundle as `VITE_PUBLIC_*` values. Mobile reads
the same shared names, plus `EXPO_PUBLIC_MAP_*` and `EXPO_PUBLIC_ROUTE_GEOMETRY_URL`, through
`MobilePublicConfig`. These values enable address autocomplete, MapLibre basemap rendering, and
road-following route geometry inside shipment map components. Provider keys embedded in public
style, geocoding, or route URLs are client-visible and must be restricted in the provider console;
no private map or geocoding keys belong in committed env files. Route geometry is display-only and
does not perform dispatch optimization or carrier integration. When a route cannot be established,
maps show a clear route unavailable state instead of drawing checkpoint-derived fake geometry.

## Mobile Runtime Config

`apps/mobile/src/config/mobile-env.ts` maps Expo public env values into `MobilePublicConfig`. `apps/mobile/app.config.ts` is typed and loads that boundary for Expo config evaluation.

Local/test defaults:

- `APP_ENV` defaults to `local` through `EXPO_PUBLIC_APP_ENV` or `APP_ENV`.
- `PUBLIC_CONVEX_URL` defaults to `http://127.0.0.1:3210` through `EXPO_PUBLIC_CONVEX_URL`.
- deterministic local auth uses `http://127.0.0.1:4522`, or `EXPO_PUBLIC_LOCAL_AUTH_URL` when `./scripts/start --lan` supplies it.
- local/test telemetry uses `http://127.0.0.1:4510`, or `EXPO_PUBLIC_TELEMETRY_COLLECTOR_URL` when `./scripts/start --lan` supplies it.
- native route maps use MapLibre when `PUBLIC_MAP_STYLE_URL`,
  `PUBLIC_MAP_LIGHT_STYLE_URL`, or `PUBLIC_MAP_DARK_STYLE_URL` is available to Expo config; route
  geometry comes from Convex first and may fall back to `PUBLIC_ROUTE_GEOMETRY_URL` when configured.
- the Expo dev-client server binds to `http://localhost:8081`, or LAN mode through `expo start --dev-client --host lan --port 8081`.

Staging and production require a Clerk publishable key through
`EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`. Production builds should use a live Clerk application key;
development keys beginning with `pk_test_` keep the app bootable but remain diagnostic debt. Real
environments also require an explicit telemetry setting through
`EXPO_PUBLIC_TELEMETRY_COLLECTOR_URL`: set it to a collector or adapter URL to emit telemetry, or to
`disabled` to use the no-op telemetry adapter without network requests.

## Generated Env Examples

Env examples are generated from `packages/env/src/env-matrix.ts` through `packages/env/src/env-examples.ts`:

- `.env.example`
- `apps/web/.env.example`
- `apps/mobile/.env.example`
- `convex/.env.example`
- `docs/generated/env-contract.md`

The examples contain fake placeholders only. Verification fails if these files drift from the typed env matrix. Real provider values belong in ignored local env files or provider secret stores, never in committed examples.

Provisioning records presence/status only in `.local/generated/provisioning-state.json`; it does not store secret values.
