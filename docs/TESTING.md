# Testing

Status: Shipment Pulse checkpoint 12 final journey coverage
Last reviewed: 2026-06-18

Testing is layered. The current baseline verifies repository tooling, shared packages, Convex backend behavior, local auth, typed telemetry contracts, the local telemetry collector, generated documentation checks, web component behavior, mobile component behavior, web browser smokes, mobile smoke-flow definitions, and Expo prebuild determinism.

## Backend Unit And Integration Coverage

Convex tests use `convex-test` and deterministic identities. Current coverage includes:

- signed-out user behavior
- internal user bootstrap
- Clerk versus test provider identity mapping
- customer/admin/driver role access
- organization-owned customer shipment isolation
- public customer, admin, and driver shipment API workflows
- driver assignment, checkpoint completion, exception reporting, exception acknowledgement/resolution, ETA/status adjustment, internal notes, and proof-of-delivery submission
- idempotent local/test logistics seed data
- deterministic derived risk state, exception counts, and driver workload

Run focused backend tests with:

```bash
mise exec -- pnpm vitest run convex
mise exec -- pnpm vitest run convex/shipments.test.ts convex/model/shipments.test.ts
```

## Local Development Smoke

Manual smoke for the current local loop:

```bash
./scripts/start
./scripts/status --json
convex run internal/seed:seedLocalData
```

Expected result:

- local auth reports `http://127.0.0.1:4522`
- telemetry collector reports `http://127.0.0.1:4510`
- Convex local URL is recorded
- seed state is recorded after `./scripts/start`
- web reports `http://127.0.0.1:5173`
- trace viewer reports `http://127.0.0.1:5173/app/telemetry`
- mobile reports `http://localhost:8081`
- LAN mode reports inactive by default and records web, trace viewer, mobile, local-auth, telemetry collector, and Convex client URLs after `./scripts/start --lan`
- `./scripts/start --fresh` restarts owned local-auth, web, and Expo dev-client services before probing them; use it when tests must not reuse stale app-server state after dependency relinks.

## Verification Gate

Run before commits:

```bash
./scripts/verify
```

The default shell verification gate is the lean local gate. It includes docs structure, generated docs presence, schema summary drift, package boundaries, mobile config checks, web/mobile parity checks, forbidden generated/source file checks, raw env/browser-storage source policy, telemetry policy checks, dependency inventory, license policy, forbidden dependency policy, branch/environment policy, secret scanning, format, lint, typecheck, and unit/component tests. Use `--full` for the long mobile prebuild, web build, Playwright web smokes, axe checks, and Lighthouse pass.

Verification modes:

```bash
./scripts/verify --fast
./scripts/verify --changed
./scripts/verify --full
./scripts/verify --ci
./scripts/verify --public-release
./scripts/verify --json
```

`--fast` is hook-friendly and limited to docs/source/forbidden-file boundaries. The default gate and `--changed` run format, lint, typecheck, and unit/component tests after static policy checks. `--full` adds mobile prebuild, web build, Playwright, and Lighthouse. `--ci` adds bounded runtime dependency audit to the full gate. `--public-release` adds bounded gitleaks, reachable-history, and current-tree publish-safety scans.

Checkpoint 12 verification state: `./scripts/verify --full` passes. Local Convex startup bootstraps anonymous local deployment state through `./scripts/start`, restarts owned Convex listeners on fresh e2e runs before probing fixed local ports, and supports the current `EXPO_PUBLIC_CONVEX_URL` keys written by the Convex CLI. The full web Playwright suite passes across desktop and mobile Chromium, and Lighthouse passes with `1.0` category assertions through the full gate.

Checkpoint 13 adds mobile web layout guards to the Shipment Pulse Playwright suite. The mobile
project verifies that the protected app shell wraps content instead of covering it, short pages do
not stretch the top bar or navigation rail, active mobile nav items scroll into view, segmented
filters stay single-line, and shipment detail hero actions remain readable.

The web Playwright suite starts the local web app with deterministic e2e Photon/OSRM-compatible
provider URLs. The tests fulfill those provider requests through Playwright routes so shipment
creation exercises selected geocoded places and route geometry without depending on external
geocoding or routing services.

Phase 8 provisioning/lifecycle smokes:

```bash
./scripts/provision --target local --dry-run --json
./scripts/provision --target cloud-dev --dry-run --json
./scripts/provision --target staging --dry-run --json
./scripts/provision --target production --dry-run --json
./scripts/seed --help
./scripts/reset-local --help
./scripts/stop --help
```

These checks must remain secret-safe and local/test guarded. They do not require real provider accounts in dry-run mode.

## Local/Test Role Fixtures

Focused local-auth tests cover the deterministic Shipment Pulse role identities:

- `test-customer` / `customer@example.test`
- `test-admin` / `dispatcher@example.test`
- `test-driver` / `driver@example.test`

Run them with:

```bash
mise exec -- pnpm --filter @starter/test test
mise exec -- pnpm --filter @starter/local-auth test
mise exec -- pnpm --filter @starter/web test -- LocalUserSwitcher
mise exec -- pnpm --filter @starter/mobile test -- LocalUserSwitcher
```

These fixtures prove local role switching and token issuance only. Backend authorization coverage belongs in Convex tests.

## Real Auth Boundary Coverage

Deterministic local web tests run under `LocalAuthProvider`, so they cannot prove Clerk provider
wiring for staging or production. The fast source-policy gate blocks `useLocalAuth` in generic
route/app-shell code and should get a failing regression test before any future exception is added.

After changing web auth, app-shell, profile, or protected-route provider code, run at least one
deployed staging or production smoke with a real Clerk session. The smoke must sign in through
Clerk, open `/app/shipments`, open `/app/profile`, and verify the page renders authenticated content
instead of an unauthenticated fallback or a `useLocalAuth must be used within LocalAuthProvider`
runtime error. Static route checks and deterministic local Playwright passes are not sufficient for
that class of change.

## Telemetry Coverage

Telemetry-focused tests run through:

```bash
pnpm --filter @starter/telemetry test
pnpm --filter @starter/telemetry-collector test
```

Current coverage includes:

- trace/session ID shape
- typed event builders
- blocked telemetry attribute names
- typed shipment event builders for list/detail/create/update/assignment/checkpoint/exception/proof-of-delivery events
- safe shipment snapshots using shipment ID/reference, status, risk, exception count, and checkpoint counts
- HTTP adapter behavior
- collector ingestion into SQLite
- collector storage and readback for `shipment.state` timeline snapshots
- collector rejection of unsafe attributes, unknown event names, and arbitrary raw payload fields

Telemetry package typechecks should also run when snapshot unions or viewer timeline types change:

```bash
pnpm --filter @starter/telemetry typecheck
pnpm --filter @starter/telemetry-collector typecheck
```

## Web Component Coverage

The current web slice includes focused component tests for:

- profile diagnostics safe-field rendering
- local/test user switcher visibility rules

Shipment Pulse web component coverage includes customer portal/detail and admin operations/console states: loading, empty, error, populated, delayed, exception, delivered with proof of delivery, exception resolution, and assignment workflows.

The public docs case-study route is covered by `DocsRoute`. Its focused test asserts that `/docs`
renders without protected app state, explains the personal rapid-development template boundary, shows
workflow proof sections, uses the optimized light/dark product screenshot assets, and links to the
protected customer/admin/demo entry points.

Checkpoint 8 adds focused customer shipment component tests:

- `CustomerShipmentPortal` covers loading, empty, error, populated segmented status filtering,
  risk filtering, customer table pagination, highest-risk/manual route preview selection,
  customer-visible exception messages, and archive/cancel visibility only for safe pre-transit
  statuses.
- `CustomerShipmentDetail` covers loading, empty, error, delayed exception, customer-safe ETA/risk/timeline/map rendering, delivered proof-of-delivery rendering, archive/cancel gating, and internal-note exclusion.

Run the customer web component slice with:

```bash
mise exec -- pnpm --filter @starter/web test -- CustomerShipmentPortal CustomerShipmentDetail
```

Checkpoint 9 adds focused admin operations component tests:

- `AdminOperationsBoard` covers exception queue ordering by severity, SLA risk, and age; operations metrics; SLA risk charts; throughput summary; driver workload; recently updated shipment records; control-tower map; assignment actions; and forbidden-state rendering.
- `AdminShipmentConsole` covers route map, audit waterfall, risk breakdown, assignment pending/success states, customer/internal timeline rows, internal note submission, acknowledgement, and exception resolution with optional customer-visible update.

Run the admin web component slice with:

```bash
mise exec -- pnpm --filter @starter/web test -- AdminOperationsBoard AdminShipmentConsole
```

## Mobile Component Coverage

Mobile component tests run through Jest Expo and React Native Testing Library:

```bash
pnpm --filter @starter/mobile test
pnpm --filter @starter/ui-mobile test
```

Mobile focused verification:

```bash
mise exec -- pnpm --filter @starter/mobile exec jest --config package.json --runInBand
mise exec -- pnpm --filter @starter/mobile typecheck
mise exec -- pnpm --filter @starter/ui-mobile exec jest --runInBand src/primitives.test.tsx
pnpm test:e2e:mobile:android
pnpm test:e2e:mobile:ios
```

Android is the primary demo target. The local AVD used during development is
`agent-starter-api36`. iOS simulator smoke testing should use an available iPhone simulator after
the development build is installed.

Coverage includes:

- mobile UI button accessibility, disabled, and loading state
- text input label/error behavior
- environment badge visibility
- theme control mode changes
- profile diagnostics safe-field rendering

Checkpoint 10 adds focused driver mobile component tests:

- `DriverHomeDashboard` covers the live driver command surface and its open-driver-work action.
- `DriverShipmentList` covers today's assigned shipment list loading, empty, retryable error,
  operational metrics, shipment cards, and open-shipment states.
- `DriverShipmentDetail` covers loading, empty, error, current/next action rendering, checkpoint
  completion pending/success, structured action error messages, issue report
  validation/submission, and proof-of-delivery recipient validation/submission.

Run the driver mobile component slice with:

```bash
mise exec -- pnpm --filter @starter/mobile exec jest --config package.json --runInBand DriverHomeDashboard DriverShipmentList DriverShipmentDetail
```

## Mobile Prebuild And Smokes

Run the deterministic prebuild check with:

```bash
pnpm --filter @starter/mobile prebuild:check
```

The check runs Expo prebuild in `.local/generated/mobile-prebuild-check/` and must not leave committed native folders.

Maestro CLI is required baseline tooling. Smoke flows remain manual/local until mobile CI is hardened because they require an installed development build on a simulator, emulator, or device:

```bash
pnpm test:e2e:mobile:ios
pnpm test:e2e:mobile:android
```

The project scripts start the local loop in LAN mode, read the generated Expo dev-client URL from `.local/generated/local-services.json`, pin Maestro to the requested platform, set `MAESTRO_CLI_NO_ANALYTICS=1`, and run the platform driver smoke file. Android clears app state and opens the Expo dev-client URL through `adb am start` before Maestro begins because Maestro's Android custom-scheme `openLink` path is not reliable for the generated `exp+shipment-pulse://` URL.

The startup smoke threshold for mobile is five minutes to reach the first stable app UI from a clean development-client launch. Individual in-app assertions should use shorter waits, usually 30-60 seconds, once the app shell is visible.

Android development builds show Expo dev-client first-run sheets from a clean app state. The Android smoke flow owns those dismissals before asserting application UI so local runs and future CI jobs do not depend on prior emulator state.

Checkpoint 12 expands the Shipment Pulse driver smoke files to open the driver tab, open a seeded shipment, complete a checkpoint, report a safe `traffic_delay` issue, submit proof of delivery for `Casey Receiver`, and assert the updated detail state.

Current local verification: `mise exec -- pnpm test:e2e:mobile:android` passes against the `agent-starter-api36` Android emulator with an installed development build. `mise exec -- pnpm test:e2e:mobile:ios` passes against the iPhone 17 iOS 26.1 simulator with an installed development build.

## Web E2E And Accessibility

Web E2E lives in `apps/web/e2e/` and runs through:

```bash
pnpm --filter @starter/web e2e
```

The app-level script starts the deterministic local backend loop with `./scripts/start --fresh` before running Playwright. This restarts owned local-auth, web, and Expo dev-client services so browser tests do not reuse stale auth, Vite, or Metro state after dependency relinks.

Current coverage includes:

- desktop Chromium
- mobile Chromium
- public root shell
- local/test sign-in
- profile diagnostics visibility
- axe checks on public, customer shipment, admin operations, admin console, and profile routes

Checkpoint 8 adds `apps/web/e2e/shipments.spec.ts` for the customer shipment create/detail smoke. It signs in through the deterministic local customer path, opens `/app/shipments`, creates a shipment, follows the detail route, and asserts the route map, customer-visible timeline, ETA, risk, and safe archive/cancel action.

Checkpoint 9 extends `apps/web/e2e/shipments.spec.ts` with an admin operations smoke. It creates a customer shipment, switches to the deterministic admin user, opens `/app/admin/operations`, assigns the created shipment to Maya Driver, reports a per-test driver exception, opens that shipment's admin console, acknowledges and resolves the exception, and checks the queue/action feedback.

Checkpoint 12 adds a full Shipment Pulse journey smoke. It creates a customer shipment, switches to the admin role to assign Maya Driver, uses an authenticated deterministic driver Convex client to complete the next checkpoint and report a `traffic_delay` exception, resolves the exception in the admin console, submits proof of delivery, verifies the customer delivered/POD state, and opens the local trace viewer to assert `shipment.state` evidence for the delivered shipment.

The component-gallery smoke in `apps/web/e2e/components.spec.ts` covers the local/test component baseline. It checks that composed timeline panels keep readable content widths, chart hover overlays follow the active light/dark theme, and chart labels/legends layer above rendered chart geometry on desktop and mobile browser projects.

Run the customer smoke with:

```bash
mise exec -- pnpm --filter @starter/web e2e --grep "customer shipment"
```

These smokes run through the app-level package script, which calls `./scripts/start --fresh` before Playwright. Use `--grep` directly after the package script name so the argument reaches Playwright rather than becoming a test file filter after an extra `--`.

Shipment Pulse Playwright coverage now targets customer shipment create/detail, admin exception resolution, and the full customer-admin-driver-delivery trace journey. The Checkpoint 12 targeted command was:

```bash
mise exec -- pnpm --filter @starter/web e2e --grep "full shipment pulse journey"
```

Current local result: the full web E2E suite passes 6 tests across desktop and mobile Chromium. It covers the customer create/detail smoke, the isolated admin assignment/exception-resolution smoke, and the full customer-admin-driver-delivery trace journey. The full journey creates a shipment, assigns Maya Driver, completes a checkpoint through an authenticated driver client, reports and resolves a safe traffic-delay exception, submits proof of delivery, verifies customer delivered state, and opens the trace viewer to find the delivered `shipment.state` snapshot for the same shipment ID.

## Web Lighthouse

Lighthouse runs through:

```bash
pnpm --filter @starter/web lighthouse
```

The app-level script starts local backend services, serves the built web app preview at `http://127.0.0.1:4173`, and writes Lighthouse output under ignored local state. Baseline category assertions require `1.0` for performance, accessibility, best practices, and SEO in deterministic desktop/no-throttling collection mode.

Current local result: Lighthouse passes through `mise exec -- pnpm --filter @starter/web lighthouse` and through the full `./scripts/verify` gate. Reports are written under ignored `.local/lighthouse`.
