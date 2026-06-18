# Mockup Real Pages Implementation Plan

Status: Proposed
Date: 2026-06-18
Design spec: `docs/superpowers/specs/2026-06-18-mockup-real-pages-design.md`

## Operating Constraints

- Keep existing Convex-backed workflows functional.
- Do not add fake visible controls. Every visible action must navigate, mutate, update local state,
  or be explicitly disabled.
- Use shared UI primitives before page-local components.
- Follow strict TypeScript and named exports.
- Keep `.gitignore` changes out of this work unless explicitly requested.
- Go page-by-page and verify each page before moving on.

## Step 1: Product Shell And Search

Files:

- `apps/web/src/routes/app/layout.tsx`
- `apps/web/src/routes/route-styles.module.css`
- New focused shell/search component files under `apps/web/src/routes/app/` if needed.
- `apps/web/src/routes/app/*test*.tsx` for shell/search behavior.
- `docs/FRONTEND.md`

Tests first:

- Renders a protected Shipment Pulse shell with top bar, side nav, active nav state, theme/env
  controls, and local user switcher.
- Collapse toggle changes side-nav state and keeps accessible labels.
- `Cmd+K`/`Ctrl+K` focuses or opens global search.
- Search returns route results and navigates on selection.
- Search supports keyboard navigation, `Escape`, empty state, and loading data-backed results.

Implementation:

- Replace the generic workspace header with a shell composition using `TopBar` and `SideNav`.
- Add a global search component with route results first.
- Add optional shipment/exception results only when data is safely available from current route or
  a lightweight app-shell query can be introduced without breaking protected-shell boundaries.
- Keep local/test tooling links visible only in local/test.

Verification:

- Focused tests pass.
- Browser check `/app/dev/components`, `/app/shipments`, and `/app/admin/operations` in light and
  dark modes.

## Step 2: Customer Shipment Portal

Files:

- `apps/web/src/features/shipments/CustomerShipmentPortal.tsx`
- `apps/web/src/features/shipments/CustomerShipmentPortal.test.tsx`
- `apps/web/src/features/shipments/ShipmentMetrics.tsx`
- `apps/web/src/features/shipments/shipment-components.module.css`
- `apps/web/src/routes/app/shipments/index.tsx` if route-level data or telemetry changes are needed.

Tests first:

- KPI cards render active, in-transit, at-risk, and delivered counts from visible customer data.
- Filters update table, preview, chart, and pagination together.
- Preview is a real local selection action.
- Shipment links navigate to customer detail.
- Archive/cancel remains pre-transit only.
- Filtered-empty state is shown when filters exclude all rows.

Implementation:

- Move the create form into a mockup-aligned create workflow that remains fully wired.
- Recompose the page into KPI strip, filters/table, preview map, and status chart.
- Keep selected row rail and stable dense-table layout.
- Preserve the existing create/archive telemetry.

Verification:

- Focused customer portal test passes.
- Browser check `/app/shipments` at desktop and narrow widths in light and dark modes.

## Step 3: Admin Operations Board

Files:

- `apps/web/src/features/admin-operations/AdminOperationsBoard.tsx`
- `apps/web/src/features/admin-operations/AdminOperationsBoard.test.tsx`
- `apps/web/src/features/admin-operations/ExceptionQueue.tsx`
- `apps/web/src/features/admin-operations/DriverWorkloadBoard.tsx`
- `apps/web/src/features/admin-operations/admin-operations.module.css`
- `apps/web/src/routes/app/admin/operations.tsx` if route-level mutation wiring changes.

Tests first:

- KPI strip and dashboard panels render in the mockup order.
- Map filter changes selected map status state and keeps the route map region functional.
- Refresh updates a visible refreshed timestamp.
- Exception row actions are real: they either call available mutation handlers or navigate to the
  admin console with a clear target.
- Assignment calls `onAssignShipment` with selected driver and shipment.
- Driver workload capacity bars retain accessible values.

Implementation:

- Recompose operations into top controls, KPI strip, control-tower map, exception queue, SLA risk,
  recent updates, throughput, workload, and assignment.
- Add local refresh/time-range state where backend data is not time-bucketed yet.
- Prefer navigation for resolve/acknowledge if doing the full mutation workflow on the board would
  duplicate admin console complexity.

Verification:

- Focused operations tests pass.
- Browser check `/app/admin/operations` at desktop and narrow widths in light and dark modes.

## Step 4: Admin Shipment Console

Files:

- `apps/web/src/features/admin-operations/AdminShipmentConsole.tsx`
- `apps/web/src/features/admin-operations/AdminShipmentConsole.test.tsx`
- `apps/web/src/features/admin-operations/admin-operations.module.css`
- `apps/web/src/routes/app/admin/shipments/detail.tsx` if route payload validation changes.

Tests first:

- Hero, route map, audit waterfall, risk, assignment, ETA/status, internal note, resolve exception,
  and POD panels render in the mockup hierarchy.
- Audit segmented filters hide/show customer-visible and internal events.
- Acknowledge, assign, note, ETA/status, and resolve payloads remain wired.
- Missing resolution note blocks resolve.
- Customer-visible update field only participates when the checkbox is checked.

Implementation:

- Recompose console into the two-column mockup layout.
- Add functional audit filters.
- Add lightweight validation before mutation attempts.
- Keep existing route telemetry and mutation telemetry.

Verification:

- Focused admin console tests pass.
- Browser check one admin shipment detail in light and dark modes.

## Step 5: Customer Shipment Detail

Files:

- `apps/web/src/features/shipments/CustomerShipmentDetail.tsx`
- `apps/web/src/features/shipments/CustomerShipmentDetail.test.tsx`
- `apps/web/src/features/shipments/shipment-components.module.css`

Tests first:

- Customer detail exposes route, delivery window, risk, customer-visible exception, POD summary,
  and customer-visible timeline.
- Internal events and notes do not render.
- Archive/cancel remains pre-transit only.

Implementation:

- Align detail page with the same mockup-derived hero/map/timeline visual language.
- Keep it customer-safe and lower-density than the admin console.

Verification:

- Focused customer detail tests pass.
- Browser check from a customer shipment row and direct route.

## Step 6: Driver Active Shipment

Files:

- `apps/mobile/src/features/driver/DriverShipmentDetail.tsx`
- `apps/mobile/src/features/driver/DriverShipmentDetail.test.tsx`
- `apps/mobile/src/features/driver/IssueReportForm.tsx`
- `apps/mobile/src/features/driver/ProofOfDeliveryForm.tsx`
- `packages/ui-mobile/src/primitives.tsx` and tests only if shared mobile primitives need changes.

Tests first:

- Shipment summary, route strip, next action, stop list, issue report, and POD are present.
- Complete checkpoint calls the callback and exposes pending state.
- Issue report and POD validation remain real.
- Pending submissions disable duplicate actions.

Implementation:

- Align mobile detail composition with the driver mockup while preserving route shell constraints.
- Add only shared mobile primitive changes that are reused by forms, route strip, or bottom nav.

Verification:

- Mobile feature tests pass.
- Component gallery/mobile rendering check if feasible in this environment.

## Step 7: Component Gallery And Docs

Files:

- `apps/web/src/dev/ComponentGallery.tsx`
- `apps/web/src/dev/ComponentGallery.module.css`
- `apps/mobile/src/dev/ComponentGallery.tsx`
- `docs/FRONTEND.md`
- `docs/mockups/iteration1/component-index.md` if component behavior changes materially.

Tests first:

- Web component gallery still renders shell, map, charts, timelines, workflow states, and product
  compositions without duplicate landmarks or accessibility regressions.

Implementation:

- Update the showcase only after each real page slice has stabilized.
- Keep gallery examples functional or clearly disabled.

Verification:

- Component gallery visual pass in light and dark mode.

## Step 8: Full Verification And Commit

Commands:

- `pnpm --filter @starter/ui-web test`
- `pnpm --filter @starter/web test`
- `pnpm --filter @starter/mobile test`
- `./scripts/verify`

Browser checks:

- `/app/shipments`
- `/app/shipments/$shipmentId`
- `/app/admin/operations`
- `/app/admin/shipments/$shipmentId`
- `/app/dev/components`

Completion:

- Review `git status --short`.
- Stage only files touched for this work.
- Commit focused changes after verification succeeds.
