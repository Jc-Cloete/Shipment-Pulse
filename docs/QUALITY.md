# Quality

Status: Shipment Pulse checkpoint 12 final verification state
Last reviewed: 2026-06-18

Quality is enforced through strict TypeScript, linting, tests, boundary checks, docs checks, and verification scripts.

## Phase 2 Boundaries

- `@starter/test` is test-only and must not be imported by production code.
- `@starter/dev-only` is local/test-only and must be blocked from staging and production paths.
- Future boundary checks must enforce these rules mechanically.

## Phase 4 Web Baseline

- Playwright smokes run against desktop and mobile Chromium viewports.
- Axe checks run on representative public, customer shipment, admin operations, admin console, and profile routes.
- Lighthouse category scores for the deterministic local built preview must remain `1.0` for performance, accessibility, best practices, and SEO.
- Lighthouse and Playwright reports are generated only under ignored local artifact directories.
- The root web shell must keep Clerk, Convex, and non-public route modules behind lazy route boundaries.
- Shipment visual components are covered by focused component tests for deterministic maps, metrics/charts, customer/internal timelines, and shipment form validation.
- Vite chunk-size warnings are tracked as a performance signal. Precise route-level byte budgets may be added later if Shipment Pulse grows beyond the current demo baseline.

## Phase 5 Mobile Baseline

- `@starter/ui-mobile` mirrors the common control set from `@starter/ui-web`.
- `apps/mobile` uses Expo development builds, not Expo Go.
- Expo config is typed through `app.config.ts` and `mobile-env.ts`.
- `tools/cli` verifies the mobile route manifest, shared controls, driver workflow test IDs, shipment/admin/driver shared test IDs, state components, shell controls, telemetry declarations, SecureStore wrapper, Lucide wrapper, driver Maestro smoke flows, and absence of committed native folders.
- Jest Expo and React Native Testing Library cover mobile component behavior, including the Shipment Pulse driver list/detail, checkpoint completion, issue reporting, and proof-of-delivery forms.
- Mobile visual QA must cover Android first: home dashboard, Driver work list, shipment detail,
  issue reporting, proof of delivery, profile diagnostics, access-denied recovery, loading, empty,
  error, pending, success, and safe error states. The same driver path should be spot-checked on
  iOS simulator for layout and smoke parity.
- Expo prebuild runs in ignored generated output and verifies `ios/` and `android/` generation without committing those folders.

## Phase 6 Telemetry Baseline

- `@starter/telemetry` owns trace IDs, session IDs, contexts, events, spans, safe snapshots, redaction, adapters, and viewer response types.
- `tools/telemetry-collector` ingests typed telemetry through local HTTP, validates envelopes, rejects unsafe attributes/raw payload fields, and stores sanitized items in SQLite under `.local/telemetry/`.
- The trace viewer is integrated into the web app at `/app/telemetry` to keep the baseline simple. A separate viewer app can be introduced later if the viewer needs independent deployment or heavier tooling.
- Web and mobile Shipment Pulse flows will emit operational telemetry for route views, auth bootstrap start, shipment list/detail views, creation/update, driver assignment, checkpoint completion, exception reporting/acknowledgement/resolution, proof-of-delivery submission, and safe shipment snapshots.
- `tools/cli/src/checks/telemetry-policy.ts` blocks direct vendor telemetry SDK imports, positional raw telemetry calls, `console.log` in app/backend source, unsafe builder fixtures, and missing explicit collector config outside local/test.
- Telemetry is operational debugging infrastructure, not product analytics. Keep volume low and context high.

## Phase 7 Hardened Gates

- `lefthook` runs staged gitleaks protection, lint-staged formatting/linting, and `verify --fast` before commits.
- Pre-push runs `verify --changed`; CI remains the full authority.
- `./scripts/verify` supports default, `--fast`, `--changed`, `--full`, `--ci`, `--public-release`, and JSON output with mode/timing metadata.
- Default verification includes dependency inventory drift, license policy, forbidden direct dependencies, branch/environment policy, web performance policy, mobile scorecard policy, a gitleaks git scan, format, lint, typecheck, and unit/component tests.
- `--full`, CI, and public-release modes add mobile prebuild, web build, Playwright, and Lighthouse. CI/public-release modes also add bounded runtime dependency audit; public-release mode adds bounded gitleaks, reachable-history, and current-tree publish-safety scans.
- The local trace viewer and component gallery are registered only in local/test route trees and must not be reachable in staging/production.
- Web performance policy blocks eager Clerk/Convex root-shell imports and static imports of shipment/admin/profile/local non-public route modules from the route tree.
- Source policy blocks `useLocalAuth` outside the local auth boundary and explicitly `Local*`
  local/test components so staging/production shells cannot accidentally depend on local auth
  providers.
- Mobile scorecard checks cover typed Expo config, Hermes, zero sensitive permissions, deterministic prebuild, iOS/Android driver Maestro flow wiring, SecureStore wrapper isolation, Lucide wrapper use, and absence of warning allowlists.

## Phase 8 Provisioning Baseline

- Env examples and `docs/generated/env-contract.md` are generated from `packages/env/src/env-matrix.ts`.
- `./scripts/provision --dry-run --json` must produce target-specific provider actions without secret values.
- `./scripts/seed`, `./scripts/reset-local`, and `./scripts/stop` remain local/test guarded.
- Real provisioning state stays under ignored `.local/generated/`; only `docs/generated/provisioning-state.example.md` is committed.

## Current Known Debt

- Precise web byte budgets remain a future specialization. The current enforced Shipment Pulse baseline includes Lighthouse 100, lazy web loading-boundary checks, and forbidden dependency checks.
- Shipment Pulse customer/admin web routes and driver mobile routes are live Convex-backed surfaces. Checkpoint 11 removed the previous demo slice and updated route, parity, telemetry, generated schema, visual component, mobile scorecard, and smoke-flow docs to match the logistics product surface.
- Checkpoint 12 adds browser and Maestro smoke coverage for the full shipment demo journey. The local startup harness now bootstraps anonymous Convex local state, `./scripts/verify --full` passes, full web Playwright passes 6 tests across desktop/mobile Chromium, and Lighthouse passes through the full gate. Mobile Maestro smokes pass startup but remain a local device gap until a simulator, emulator, or device is connected with an installed Expo development build.
