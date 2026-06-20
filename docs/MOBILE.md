# Mobile

Status: Shipment Pulse mobile Clerk auth and demo access
Last reviewed: 2026-06-19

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

The `portfolio` EAS build profile is for public demo downloads. It uses the EAS `production`
environment, internal distribution, and an Android APK artifact so reviewers can install the driver
companion without going through an app store. Its iOS artifact is a simulator build so the companion
can be run on macOS without Apple device provisioning; physical iPhone distribution requires
TestFlight, App Store, or an ad hoc device list.

Xcode and Android Studio/SDK are required for native builds. Bootstrap should detect and report those tools; this repository does not install them.

EAS local builds are not the same as local EAS Workflow execution. `eas build --local` runs a native build locally after Expo authentication, while `eas workflow:run` packages/uploads the project for an EAS-hosted workflow run. Local mobile smoke testing uses the Maestro CLI directly against an installed development build.

`./scripts/provision` includes EAS checks and guided project linking for non-local targets. Apple and Google account credentials remain explicit guided confirmations before cloud release builds.

## Configuration

`apps/mobile/app.config.ts` is typed and delegates public runtime config to `apps/mobile/src/config/mobile-env.ts`.
Standalone native builds embed the validated public mobile config in Expo Constants `extra.mobileConfig`;
runtime code reads that embedded config before falling back to raw env so release APKs do not fall
back to local defaults after Metro/Gradle bundling.
Staging and production native builds also block unneeded Android permissions merged by development
and map libraries, including transitive device-location permissions, while local/test builds keep
the dev-client manifest intact for local simulator work.

Local/test defaults:

- `APP_ENV` defaults to `local` through `EXPO_PUBLIC_APP_ENV` or `APP_ENV`.
- `PUBLIC_CONVEX_URL` defaults to `http://127.0.0.1:3210` through `EXPO_PUBLIC_CONVEX_URL`.
- deterministic local auth defaults to `http://127.0.0.1:4522`, or the LAN URL supplied by `./scripts/start --lan`.
- local/test telemetry defaults to `http://127.0.0.1:4510`, or the LAN URL supplied by `./scripts/start --lan`.
- scheme: `shipmentpulse`
- iOS bundle identifier: `com.shipmentpulse.mobile`
- Android package: `com.shipmentpulse.mobile`

Staging and production require `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` and `EXPO_PUBLIC_TELEMETRY_COLLECTOR_URL`. `EXPO_PUBLIC_DEMO_MODE` / `PUBLIC_DEMO_MODE` can override the default demo-role access flag when a target should show or hide demo onboarding.

## Auth And Storage

Local/test auth uses deterministic users and the local JWT issuer. Staging/production use `ClerkProvider` from `@clerk/expo` and render Clerk's native `AuthView` from `@clerk/expo/native`; the sign-in route uses Clerk's combined sign-in/sign-up mode so new Google accounts can complete onboarding without leaving the native flow. `apps/mobile/app.config.ts` registers the `@clerk/expo`, `expo-secure-store`, and iOS modular-header config plugins for native builds.
The app provider tree owns the native safe-area boundary, status bar style, and safe-area background. Clerk auth routes render as full-flex surfaces inside that boundary so the hosted auth screen fills the usable viewport without fixed-height gaps, exposed black bars, or system UI overlap.
The native startup surface is configured in `apps/mobile/app.config.ts` with the same dark shell background used by the app, branded app icons, Android adaptive icon assets, and a light/dark native splash image. Native launch screens are static platform assets; the shared in-app `LoadingState` carries the animated route mark after React Native mounts. JavaScript auth/bootstrap changes hot-reload in the development client, but native splash/icon/status/navigation-bar changes require rebuilding and reinstalling the development client.

Demo mode exposes the protected `/(app)/demo` tab. The tab selects exactly customer, dispatcher/admin, driver, or all demo memberships for the currently signed-in Clerk account through `users.assignDemoRoles`; shipment APIs still enforce the normal Convex membership checks. In demo mode the protected mobile shell also calls `users.prepareMobileDriverDemo` after Convex auth is ready, preserving any existing demo roles, ensuring the driver role exists, and preparing assigned driver work for that signed-in account from seeded shipments or a fallback mobile route.
The protected mobile shell first checks the signed-in account's lightweight Convex user/demo-access state. It skips the heavier driver-demo preparation mutation when the account already has driver access, so refreshes and normal app opens do not block on repeated workspace preparation.

Authenticated mobile routes are wrapped by `MobileProtectedRouteBoundary` inside `ProtectedShell`. Known Convex auth and membership errors render a native `Access denied` state with `Go back` and `Open driver work` actions instead of a raw route error. Unrelated route failures render a generic `Route unavailable` state.

Secure storage is wrapped in `apps/mobile/src/storage/secure-storage.ts`. App code must not import `expo-secure-store` directly. General preferences use `preferences-storage.ts`; SecureStore is only for small sensitive session/auth-adjacent values.

## UI Boundary

Apps import common controls from `@starter/ui-mobile` and must not import `lucide-react-native` directly.

`@starter/ui-mobile` implements:

- buttons and icon buttons
- text inputs, text areas, selects, checkboxes, form action rows, and form field wrappers
- hero headers, metadata strips, and action cards for driver workflow summaries
- workflow lists for driver stops, checkpoints, and queued step states
- route map frames, markers, legends, and controls for native driver route maps
- layout containers and stacks
- loading, empty, and error states
- environment badge
- theme segmented control for the Settings tab
- wrapped Lucide icons

Controls consume shared tokens from `@starter/tokens` and contracts from `@starter/ui-contracts`.

## Shipment Pulse Driver Companion

Mobile is scoped to drivers and field operators only. The v0 target is:

- today's assigned shipments
- shipment stop/detail
- checkpoint completion
- issue/exception reporting
- proof-of-delivery capture with demo-safe recipient and confirmation fields
- immediate Convex live reflection in customer/admin web views
- loading, empty, error, pending, and retry states for every driver mutation
- profile diagnostics with safe account/build/environment fields only
- typed operational telemetry for route views, checkpoint completion, issue reporting, and proof-of-delivery submission

Customer shipment tracking is intentionally out of scope for mobile v0. Checkpoint 10 replaces the driver placeholders with live Convex-backed driver routes:

- The native home screen now opens as a driver command surface. It shows live driver assignment
  metrics from `shipments.driverToday`, links directly into Driver work, and keeps customer/admin
  mobile workflows out of scope.
- `/(app)/driver` calls `mobileApi.shipments.driverToday`, renders today's assigned stops, and opens driver detail routes.
- The Driver tab renders today's assignments as operational native cards with shift metrics,
  next-stop context, ETA, risk/status signals, and explicit open actions. It intentionally avoids
  table-style rows on phone-sized viewports.
- `/(app)/driver/[shipmentId]` calls `mobileApi.shipments.driverGet` and exposes checkpoint completion, issue reporting, and proof-of-delivery actions through `mobileApi.shipments.completeCheckpoint`, `mobileApi.shipments.reportException`, and `mobileApi.shipments.submitProofOfDelivery`.
- Driver detail mutation feedback is scoped to the active shipment route. Success feedback auto-dismisses after the immediate acknowledgement window, and late mutation completions from a previous shipment do not render on the next shipment route.
- Driver shipment detail consumes persisted Convex route geometry, distance, duration, provider,
  route status, and checkpoint coordinates. The native route surface uses
  `@maplibre/maplibre-react-native` with the same public MapLibre style URLs as web, renders
  authoritative persisted or OSRM-fetched route GeoJSON as road-following layers, and exposes zoom,
  center-route, label-toggle controls, and accessible checkpoint state. Sparse `seed`/`mobile-demo`
  geometry is treated as checkpoint metadata and triggers the configured OSRM route fetch instead of
  being drawn as final route geometry. It does not draw checkpoint-derived route lines when route
  geometry is absent or route fetching fails; it shows route unavailable over the known markers
  instead. The shipment-detail map uses a compact native viewport and temporarily disables the
  parent page scroll while the map is being touched so MapLibre pan gestures do not fight the
  surrounding route page.
- The driver issue form defaults to `traffic_delay` / `medium` and validates safe note text before submitting.
- The proof-of-delivery form captures a recipient name and signature-on-file confirmation only. v0 does not request camera, location, microphone, or photo-library permissions.
- Mobile local/test auth defaults to `test-driver`, keeping the driver app focused on field workflows. Customer tracking remains web-only for v0.
- The driver detail surface composes shared primitives for the shipment hero, next action,
  route preview/legend/controls, stop/checkpoint workflow list, issue report, and proof-of-delivery
  workflows.

The mobile app exposes the driver companion, Settings tab with theme selection and sign-out, profile diagnostics, home screen, demo access tab when enabled, and local/test component gallery under the protected app shell.

Shared native UI now includes driver-friendly segmented controls, compact pagination, capacity
bars, timeline/stop-progress rows, workflow stop/checkpoint lists, route-map shell
primitives, hero/action summary primitives, and form primitives for issue/POD-style workflows.
Dense analytical charts remain web-only until a real native driver workflow needs them; mobile
should keep route progress and stop status as native view primitives for now.

## Native Output

Generated `apps/mobile/ios` and `apps/mobile/android` folders must not be committed.

The iOS prebuild config inserts `use_modular_headers!` into the generated Podfile so Clerk's Google/AppCheck Swift dependency chain can install cleanly through CocoaPods.

The Expo config registers `@maplibre/maplibre-react-native` for native map support. Adding or
changing that dependency requires a rebuilt development client; Metro can hot-reload route and
style code after the rebuilt client is installed.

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

The scripts start `./scripts/start --lan`, inject the generated Expo dev-client URL, pin Maestro to the requested platform, and disable Maestro CLI analytics for these local runs. Android clears app state and opens the dev-client deep link through `adb am start` before Maestro takes over because Maestro's Android `openLink` handling does not reliably deliver the generated `exp+shipment-pulse://` custom scheme.

The Android smoke flow handles Expo dev-client first-run sheets before entering the app. The iOS smoke flow keeps existing simulator state because it reliably opens the dev-client URL directly in the installed app.

Shipment Pulse driver smoke files now open the driver tab, open a seeded assigned shipment, complete a checkpoint, report a safe `traffic_delay` issue, and assert the updated detail state. They still require fresh simulator verification against an installed development build after Convex local/dev deployment is configured.
