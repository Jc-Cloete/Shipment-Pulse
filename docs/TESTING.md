# Testing

Status: Shipment Pulse checkpoint 9 admin operations board
Last reviewed: 2026-06-17

Testing is layered. The current baseline verifies repository tooling, shared packages, Convex backend behavior, local auth, typed telemetry contracts, the local telemetry collector, generated documentation checks, web component behavior, mobile component behavior, web browser smokes, and Expo prebuild determinism.

## Backend Unit And Integration Coverage

Convex tests use `convex-test` and deterministic identities. Current coverage includes:

- signed-out user behavior
- internal user bootstrap
- Clerk versus test provider identity mapping
- project ownership isolation
- active-only project listing
- archive-only project removal
- pagination shape
- transitional project API compatibility while route migration is in progress
- customer/admin/driver role access
- organization-owned customer shipment isolation
- public customer, admin, and driver shipment API workflows
- driver assignment, checkpoint completion, exception reporting, exception acknowledgement/resolution, ETA/status adjustment, internal notes, and proof-of-delivery submission
- idempotent local/test logistics seed data
- deterministic derived risk state, exception counts, and driver workload

Run focused backend tests with:

```bash
mise exec -- pnpm vitest run convex
mise exec -- pnpm vitest run convex/shipments.test.ts convex/model/shipments.test.ts convex/projects.test.ts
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

The shell verification gate includes docs structure, generated docs presence, schema summary drift, package boundaries, mobile config checks, web/mobile parity checks, forbidden generated/source file checks, raw env/browser-storage source policy, telemetry policy checks, dependency inventory, license policy, forbidden dependency policy, branch/environment policy, secret scanning, public-release checks when requested, format, lint, typecheck, unit/component tests, mobile prebuild check, web build, Playwright web smokes, axe checks, and Lighthouse.

Verification modes:

```bash
./scripts/verify --fast
./scripts/verify --changed
./scripts/verify --ci
./scripts/verify --public-release
./scripts/verify --json
```

`--fast` is hook-friendly and limited to docs/source/forbidden-file boundaries. `--changed` is the pre-push gate. `--ci` adds bounded runtime dependency audit to the full local gate. `--public-release` adds bounded gitleaks, reachable-history, and current-tree publish-safety scans.

Phase 8 provisioning/lifecycle smokes:

```bash
./scripts/customize --dry-run --json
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
- safe project snapshots using lengths instead of raw names
- typed shipment event builders for list/detail/create/update/assignment/checkpoint/exception/proof-of-delivery events
- safe shipment snapshots using shipment ID/reference, status, risk, exception count, and checkpoint counts
- HTTP adapter behavior
- collector ingestion into SQLite
- collector storage and readback for `project.state` and `shipment.state` timeline snapshots
- collector rejection of unsafe attributes, unknown event names, and arbitrary raw payload fields

Telemetry package typechecks should also run when snapshot unions or viewer timeline types change:

```bash
pnpm --filter @starter/telemetry typecheck
pnpm --filter @starter/telemetry-collector typecheck
```

## Web Component Coverage

The current web slice includes focused component tests for:

- project form valid, invalid, and pending-submit states
- project list loading, empty, error, populated, archive pending, and load-more pending states
- profile diagnostics safe-field rendering
- local/test user switcher visibility rules

Shipment Pulse web component coverage will add customer portal/detail and admin operations/console states: loading, empty, error, populated, delayed, exception, delivered with proof of delivery, exception resolution, and assignment workflows.

Checkpoint 8 adds focused customer shipment component tests:

- `CustomerShipmentPortal` covers loading, empty, error, populated, status/risk filters, highest-risk map preview, manual preview selection, customer-visible exception messages, and archive/cancel visibility only for safe pre-transit statuses.
- `CustomerShipmentDetail` covers loading, empty, error, delayed exception, customer-safe ETA/risk/timeline/map rendering, delivered proof-of-delivery rendering, archive/cancel gating, and internal-note exclusion.

Run the customer web component slice with:

```bash
mise exec -- pnpm --filter @starter/web test -- CustomerShipmentPortal CustomerShipmentDetail
```

Checkpoint 9 adds focused admin operations component tests:

- `AdminOperationsBoard` covers exception queue ordering by severity, SLA risk, and age; operations metrics; SLA risk charts; throughput summary; driver workload; control-tower map; assignment actions; and forbidden-state rendering.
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

Coverage includes:

- mobile UI button accessibility, disabled, and loading state
- text input label/error behavior
- environment badge visibility
- theme control mode changes
- project form validation and submit pending state
- project list loading, empty, error, populated, and archive behavior
- profile diagnostics safe-field rendering

Checkpoint 10 adds focused driver mobile component tests:

- `DriverShipmentList` covers today's assigned shipment list loading, empty, error, populated, and open-shipment states.
- `DriverShipmentDetail` covers loading, empty, error, current/next action rendering, checkpoint completion pending/success, issue report validation/submission, and proof-of-delivery recipient validation/submission.

Run the driver mobile component slice with:

```bash
mise exec -- pnpm --filter @starter/mobile test -- DriverShipmentList DriverShipmentDetail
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

The project scripts start the local loop in LAN mode, read the generated Expo dev-client URL from `.local/generated/local-services.json`, pin Maestro to the requested platform, set `MAESTRO_CLI_NO_ANALYTICS=1`, and run the platform driver smoke file.

The startup smoke threshold for mobile is five minutes to reach the first stable app UI from a clean development-client launch. Individual in-app assertions should use shorter waits, usually 30-60 seconds, once the app shell is visible.

Android development builds show Expo dev-client first-run sheets from a clean app state. The Android smoke flow owns those dismissals before asserting application UI so local runs and future CI jobs do not depend on prior emulator state.

Last local simulator verification for the legacy project smoke flows: 2026-06-14. `./scripts/maestro-mobile ios` passed on iPhone 17 Pro with iOS 26.1, and `./scripts/maestro-mobile android` passed on the `agent-starter-api36` emulator.

Checkpoint 10 expands the Shipment Pulse driver smoke files to open the driver tab, open a seeded shipment, complete a checkpoint, report a safe `traffic_delay` issue, and assert the updated detail state. They need fresh simulator verification after Convex local/dev deployment is configured and an installed development build is available.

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
- project create, detail edit, and archive
- local user B isolation and empty state
- profile diagnostics visibility
- axe checks on public, project, detail, and profile routes

Checkpoint 8 adds `apps/web/e2e/shipments.spec.ts` for the customer shipment create/detail smoke. It signs in through the deterministic local customer path, opens `/app/shipments`, creates a shipment, follows the detail route, and asserts the route map, customer-visible timeline, ETA, risk, and safe archive/cancel action.

Checkpoint 9 extends `apps/web/e2e/shipments.spec.ts` with an admin operations smoke. It creates a customer shipment, switches to the deterministic admin user, opens `/app/admin/operations`, assigns the created shipment to Maya Driver, opens the seeded exception console, acknowledges and resolves an exception, and checks the queue/action feedback.

Run the customer smoke with:

```bash
mise exec -- pnpm --filter @starter/web e2e -- --grep "customer shipment"
```

Current local caveat: this smoke requires a configured Convex local/dev deployment. On this machine during Checkpoint 8, the command reached `./scripts/start --fresh` but stopped at Convex startup with `Cannot create a deployment in anonymous mode. Run npx convex login and configure a project first.`

The same Convex startup caveat applied to the Checkpoint 9 admin smoke after implementation.

Shipment Pulse Playwright coverage will continue replacing the project flow with customer shipment create/detail and admin exception resolution. The final demo journey should cover customer create, admin assign, driver exception, admin resolve, driver proof of delivery, customer delivered state, and local trace viewer evidence.

## Web Lighthouse

Lighthouse runs through:

```bash
pnpm --filter @starter/web lighthouse
```

The app-level script starts local backend services, serves the built web app preview at `http://127.0.0.1:4173`, and writes Lighthouse output under ignored local state. Baseline category assertions require `1.0` for performance, accessibility, best practices, and SEO in deterministic desktop/no-throttling collection mode.
