# Mobile Demo Readiness Design

Status: Approved for written spec on 2026-06-18
Date: 2026-06-18
Repo: `/Users/jccloete/.codex/worktrees/94bc/Shipment-Pulse`
Sources:

- `docs/product-specs/shipment-pulse.md`
- `docs/MOBILE.md`
- `docs/FRONTEND.md`
- `docs/TESTING.md`
- `apps/mobile/src/features/driver/`
- `apps/mobile/app/(app)/`
- `packages/ui-mobile/src/primitives.tsx`
- `apps/mobile/maestro/`

## Goal

Bring the native mobile app up to demo-ready Shipment Pulse standards, with Android as the primary
target and iOS simulator verification as the parity check.

The first pass should make the driver workflow feel like the mobile half of the same Convex-backed
logistics demo now visible on web: assigned shipments, route/stop context, checkpoint completion,
issue reporting, proof of delivery, and live backend reflection.

## Priority Order

1. Android demo readiness for the driver workflow.
2. Visual parity and polish across the native app shell.
3. Repeatable Android and iOS simulator verification.

This order is intentional. The mobile app should first prove the operational field workflow, then
make the surrounding shell credible, then lock the workflow into a repeatable visual/test loop.

## Non-Goals

- Customer shipment tracking on mobile.
- Admin control-tower workflows on mobile.
- Push notifications.
- Camera, microphone, location, or photo-library permissions.
- Native charting or full map-provider integration.
- Offline sync beyond clear pending/loading/retry states for the current Convex-backed workflow.

## Current Context

The mobile app already has the right core boundaries:

- Expo development builds and Expo Router.
- Local/test deterministic auth and Clerk-backed real environments.
- Convex live queries and mutations through `mobileApi`.
- Driver routes under `/(app)/driver` and `/(app)/driver/[shipmentId]`.
- Shared native primitives in `@starter/ui-mobile`.
- Maestro smoke flows for Android and iOS.

The main gaps are visible product quality and repeatable simulator proof:

- `DriverShipmentDetail` already uses shared mobile primitives, route-strip markers, workflow
  lists, issue reporting, and proof-of-delivery forms.
- `DriverShipmentList` is still plain text and pressables, so the entry point does not match the
  detail screen or the web operational polish.
- The app home route is generic copy rather than a driver dashboard or launch surface.
- The protected shell exposes theme controls, but many shared native primitives still render from
  the light theme token object, so dark mode can look inconsistent.
- Docs say fresh simulator verification is still needed against an installed development build.
- Android tooling is available through the `agent-starter-api36` AVD, and iOS simulators are
  available locally.

## Proposed Architecture

Keep the mobile app driver-first and thin over Convex.

Route modules should continue to own:

- query and mutation calls
- telemetry emission
- route navigation
- conversion from Convex documents into mobile view models
- pending action state and safe error messages

Feature components should own:

- visual hierarchy
- accessible labels and test IDs
- UI state rendering
- form validation and submit payload shape

`@starter/ui-mobile` should own reusable native UI:

- cards, panels, badges, metrics, records, route frames, workflow lists, fields, buttons, and shell
  primitives
- token-driven visual styling
- light/dark theme behavior needed by product screens

Do not move Convex or telemetry behavior into shared UI primitives.

## Driver Workflow Design

### Home

Replace the generic app home copy with a driver-ready command surface.

Show:

- Shipment Pulse brand/header.
- A concise driver shift summary from available driver data where possible.
- A primary action to open Driver work.
- Operational proof points: assigned shipments, checkpoint updates, issue reports, proof of
  delivery.
- Safe empty/loading/error states when driver data is not ready.

The home route can query `driverToday` if that keeps the surface live. If that creates duplicated
logic, extract a focused shared mapping helper from the driver route instead of duplicating
conversion code.

### Driver Today List

Promote `DriverShipmentList` from raw text to a real native operational list.

Show:

- Header: "Today's driver work" with assignment count and live/pending context.
- Metric strip: assigned, in transit, at risk/exception, delivered.
- Shipment cards using shared primitives, with reference, lane, next stop, ETA, status, risk, and a
  clear open action.
- At-risk and exception shipments should be visually scannable without using dense charts.
- Empty state should explain that no driver shipments are assigned today.
- Error state should include a retry action when the route can refetch.

The list should remain easy to operate on phone-sized Android screens: stable touch targets, no
tiny table layouts, no horizontal overflow, no decorative cards inside cards.

### Driver Shipment Detail

Keep the existing detail workflow but tighten the demo path.

Required behavior:

- Preserve hero, status/risk badges, metadata, route strip, stop workflow list, next action, issue
  form, and proof-of-delivery form.
- Make action success and error messages visually distinct. Success should not reuse a neutral badge
  if the result needs attention.
- Disable checkpoint completion when all checkpoints are complete and direct the driver to proof of
  delivery.
- Keep issue defaults as `traffic_delay` and `medium`.
- Keep proof of delivery demo-safe: recipient name and signature-on-file confirmation only.
- Ensure the screen remains usable after each mutation when Convex live data updates underneath it.

### Profile And Diagnostics

Profile remains a diagnostics/support surface, not a product workflow.

Show only safe information:

- active auth mode and user role context
- app environment
- Convex URL type or sanitized host
- telemetry collector state
- build/runtime labels that do not leak machine-specific state

## Native Shell And Theme Design

The app should feel like a single native product, not a collection of screens under default Expo
chrome.

Shell improvements:

- Use a native app header or tightened Expo header options so the Shipment Pulse identity, active
  route, environment badge, and theme control are intentional.
- Keep the bottom tabs focused: Home, Driver, Profile, and Demo only when demo mode is enabled.
- Avoid decorative controls that do not do anything.

Theme improvements:

- Keep `Screen` mode handling, but add a theme context or provider inside `@starter/ui-mobile` so
  primitives use the resolved semantic theme instead of always reading `lightMobileTheme`.
- Migrate only the primitives used by the driver workflow and shell in the first pass if full package
  migration is too large.
- Add tests that prove dark mode changes visible primitive styles for representative components.

## Data Flow

Driver Today:

1. Route calls `mobileApi.shipments.driverToday`.
2. Route maps `ShipmentDoc` into `DriverShipmentSummary`.
3. Route emits `route.viewed` and `shipment.list.viewed` telemetry with safe snapshots.
4. List renders loading, empty, error, or ready states.
5. Pressing a shipment navigates to `/(app)/driver/[shipmentId]`.

Driver Detail:

1. Route reads `shipmentId` from Expo Router params.
2. Route calls `mobileApi.shipments.driverGet`.
3. Route maps `ShipmentDetail` into `DriverShipmentDetailView`.
4. Driver actions call Convex mutations:
   - `completeCheckpoint`
   - `reportException`
   - `submitProofOfDelivery`
5. Route emits safe telemetry events.
6. Convex live query updates refresh visible state.

Authorization remains in Convex membership checks. Mobile route visibility and access-denied
fallbacks are usability boundaries only.

## Error Handling And States

Every mobile product screen in scope must render:

- loading state
- empty state
- known access-denied fallback through `MobileProtectedRouteBoundary`
- generic error state for unexpected failures
- pending mutation state
- success or safe error message after mutation
- retry action where the route can trigger one without reloading the whole app

Known Convex auth and membership failures should continue using `AccessDeniedFallback`. Product
bugs should remain visible as generic route errors during development.

## Verification Design

Automated checks:

- Add or update Jest tests before production code changes.
- Keep `DriverShipmentList` and `DriverShipmentDetail` tests focused on visible behavior,
  accessibility labels, pending states, and mutation callbacks.
- Add tests for shell/home/theme behavior when those surfaces change.
- Run `pnpm --filter @starter/mobile test`.
- Run `pnpm --filter @starter/mobile typecheck` if touched code is mobile-only.
- Run `./scripts/verify` before completion.

Simulator checks:

- Android is the primary visual verification target.
- Use the available `agent-starter-api36` AVD.
- Use `./scripts/start --lan` through the existing Maestro wrapper where possible.
- Run `pnpm test:e2e:mobile:android` after an Android development build is installed.
- Run `pnpm test:e2e:mobile:ios` on an available iPhone simulator after an iOS development build is
  installed.
- Capture any local build/simulator blockers in `docs/MOBILE.md` or `docs/TESTING.md` instead of
  leaving them as tribal knowledge.

Manual visual review checklist:

- Android home, driver list, driver detail, issue form, POD form, profile, and access-denied states.
- iOS driver list and detail parity.
- Light and dark theme on the driver path.
- No clipped labels, overlapping buttons, or unreadable badges on phone-sized viewports.
- Driver mutation results visibly update the mobile screen and can be seen by the Convex-backed web
  views when those views are open.

## Documentation Updates

Update docs in the same commit as behavior changes:

- `docs/MOBILE.md`: current mobile UX, simulator commands, known requirements, and driver workflow.
- `docs/TESTING.md`: mobile Jest, Maestro, Android/iOS simulator evidence, and any dev-build setup.
- `docs/QUALITY.md`: mobile visual QA expectations and theme/state coverage.
- `docs/FRONTEND.md`: shared mobile primitive/theme boundary if it changes.

## Implementation Notes

- Use strict TypeScript and named exports.
- Do not introduce JavaScript or JSX source files.
- Do not import `lucide-react-native` in app code. Use `@starter/ui-mobile` icons.
- Do not access raw env values outside the existing mobile env boundary.
- Keep generated native `ios/` and `android/` folders out of git.
- Keep mobile scoped to drivers and field operators.

