# Mobile

Status: Phase 7 mobile baseline
Last reviewed: 2026-06-15

The mobile app lives in `apps/mobile` and uses Expo development builds, Expo Router, Clerk Expo, Convex, React Native, and `@starter/ui-mobile`. Expo Go is out of scope.

## Local Loop

Run:

```bash
./scripts/start
```

This starts the Expo dev-client server on `http://localhost:8081` after local-auth, the telemetry collector, Convex, seed data, and the web app are ready.

Use `./scripts/start --fresh` when dependency relinks or config changes may have left stale local-auth, Vite, or Metro state running in tmux.

For local-network testing:

```bash
./scripts/start --lan
./scripts/status
```

LAN mode records web, trace viewer, Expo, local-auth, telemetry collector, and Convex client URLs in `.local/generated/local-services.json`. Treat LAN mode as trusted-network-only exposure.

## Development Builds

Use development builds, not Expo Go:

```bash
pnpm --filter @starter/mobile ios
pnpm --filter @starter/mobile android
```

EAS local build profiles are present for development, staging, and production:

```bash
eas build --local --platform ios --profile development
eas build --local --platform android --profile development
```

Xcode and Android Studio/SDK are required for native builds. Bootstrap should detect and report those tools; this repository does not install them.

EAS local builds are not the same as local EAS Workflow execution. `eas build --local` runs a native build locally after Expo authentication, while `eas workflow:run` packages/uploads the project for an EAS-hosted workflow run. Local mobile smoke testing uses the Maestro CLI directly against an installed development build.

`./scripts/provision` includes EAS checks and guided project linking for non-local targets. Apple and Google account credentials remain explicit guided confirmations before cloud release builds.

## Configuration

`apps/mobile/app.config.ts` is typed and delegates public runtime config to `apps/mobile/src/config/mobile-env.ts`.

Local/test defaults:

- `APP_ENV` defaults to `local` through `EXPO_PUBLIC_APP_ENV` or `APP_ENV`.
- `PUBLIC_CONVEX_URL` defaults to `http://127.0.0.1:3210` through `EXPO_PUBLIC_CONVEX_URL`.
- deterministic local auth defaults to `http://127.0.0.1:4522`, or the LAN URL supplied by `./scripts/start --lan`.
- local/test telemetry defaults to `http://127.0.0.1:4510`, or the LAN URL supplied by `./scripts/start --lan`.
- scheme: `agentstarter`
- iOS bundle identifier: `com.agentstarter.mobile`
- Android package: `com.agentstarter.mobile`

Staging and production require `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` and `EXPO_PUBLIC_TELEMETRY_COLLECTOR_URL`.

## Auth And Storage

Local/test auth uses deterministic users and the local JWT issuer. Staging/production use `ClerkProvider` from `@clerk/clerk-expo`.

Secure storage is wrapped in `apps/mobile/src/storage/secure-storage.ts`. App code must not import `expo-secure-store` directly. General preferences use `preferences-storage.ts`; SecureStore is only for small sensitive session/auth-adjacent values.

## UI Boundary

Apps import common controls from `@starter/ui-mobile` and must not import `lucide-react-native` directly.

`@starter/ui-mobile` implements:

- buttons and icon buttons
- text inputs and form field wrappers
- layout containers and stacks
- loading, empty, and error states
- environment badge
- theme segmented control
- wrapped Lucide icons

Controls consume shared tokens from `@starter/tokens` and contracts from `@starter/ui-contracts`.

## Product Slice

The mobile projects slice mirrors the web seed slice:

- project list with Convex live query data
- create project
- project detail and edit
- archive only, no hard delete
- loading, empty, error, pending, and retry surfaces
- profile diagnostics with safe account/build/environment fields only
- typed operational telemetry for route views, project list load, create/update/archive attempts, successes, failures, and safe project snapshots

## Native Output

Generated `apps/mobile/ios` and `apps/mobile/android` folders must not be committed.

The deterministic prebuild check copies `apps/mobile` into `.local/generated/mobile-prebuild-check/`, links root dependencies, runs Expo prebuild there, verifies `ios/` and `android/`, then removes the copy unless `--keep-output` is passed:

```bash
pnpm --filter @starter/mobile prebuild:check
```

## Maestro Smokes

Maestro CLI is required baseline tooling. The smoke flows live in `apps/mobile/maestro/` and run against an installed development build:

```bash
pnpm test:e2e:mobile:ios
pnpm test:e2e:mobile:android
```

The scripts start `./scripts/start --lan`, inject the generated Expo dev-client URL, pin Maestro to the requested platform, and disable Maestro CLI analytics for these local runs.

The Android smoke flow clears app state and handles Expo dev-client first-run sheets before entering the app. The iOS smoke flow keeps existing simulator state because it reliably opens the dev-client URL directly in the installed app.

Last local simulator verification: 2026-06-14. Both iOS and Android Maestro flows passed against installed Expo development builds.
