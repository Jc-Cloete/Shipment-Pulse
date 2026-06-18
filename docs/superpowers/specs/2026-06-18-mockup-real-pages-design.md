# Mockup Real Pages Design

Status: Proposed
Date: 2026-06-18
Repo: `/Users/jccloete/code/Shipment-Pulse`
Sources:

- `docs/mockups/iteration1/customer-shipment-portal.png`
- `docs/mockups/iteration1/admin-operations-board.png`
- `docs/mockups/iteration1/admin-shipment-console.png`
- `docs/mockups/iteration1/driver-active-shipment.png`
- `docs/mockups/iteration1/component-index.md`
- `docs/product-specs/shipment-pulse.md`
- Current web and mobile route implementations

## Goal

Implement the first four mockups as real, functional product pages over the current customer,
admin, and driver routes. The result should keep the current Convex-backed workflows and telemetry
while upgrading the page structure, shell, density, and interaction quality to match the mockups.

Every visible affordance must either perform a real action, navigate to a real route, update local
state meaningfully, or be clearly disabled with an accessible reason. No decorative fake search,
fake filters, fake dropdowns, or fake action buttons.

## Scope

### In Scope

- Desktop web product shell for protected routes.
- Global command search in the protected web shell.
- Customer shipment portal at `/app/shipments`.
- Customer-safe shipment detail at `/app/shipments/$shipmentId` where needed to support portal
  navigation and preview actions.
- Admin operations board at `/app/admin/operations`.
- Admin shipment console at `/app/admin/shipments/$shipmentId`.
- Driver active shipment feature in `apps/mobile/src/features/driver/DriverShipmentDetail.tsx`.
- Component primitive adjustments required by these pages.
- Focused tests for new behavior and regression coverage.
- Frontend and mockup docs updates when behavior or boundaries change.

### Out Of Scope For This Pass

- New backend schema design beyond fields already returned by the current Convex queries.
- Production geocoding, carrier optimization, or dispatch optimization.
- Native customer tracking.
- Full route-complete mockup generation for all remaining routes.
- New charting library decisions; current Recharts wrappers remain the web chart baseline.
- New auth provider behavior.

## Product Shell

The protected web app should no longer render product pages inside a generic workspace header.
It should render a Shipment Pulse shell composed from shared `@starter/ui-web` primitives:

- Top bar with brand, optional command search, notifications, help, environment badge, theme
  control, and current local role/avatar.
- Left side navigation with active route state, role-appropriate items, badges, and a functional
  collapse toggle.
- Main content region with wide dashboard gutters and responsive stacking.
- Local/test tools remain available, but they should feel like shell controls rather than page
  content.

### Global Command Search

The command search is part of the real shell, so it needs a complete baseline behavior:

- Keyboard shortcut: `Cmd+K` on macOS and `Ctrl+K` elsewhere opens/focuses search.
- Search sources: visible product routes, live customer shipments when on customer surfaces, live
  admin shipments/exceptions when on admin surfaces, and local/test tools when enabled.
- Result actions:
  - Navigate to `/app/shipments`.
  - Navigate to `/app/admin/operations`.
  - Navigate to `/app/shipments/$shipmentId` for customer-visible shipment results.
  - Navigate to `/app/admin/shipments/$shipmentId` for admin shipment/exception results.
  - Navigate to `/app/profile`, `/app/telemetry`, and `/app/dev/components` when enabled.
- Empty state: explain that no matching route, shipment, driver, or exception was found.
- Disabled state: if the current data source is loading, route results still work and data-backed
  results show a loading affordance.
- Accessibility: combobox/listbox semantics, keyboard arrow navigation, `Escape` closes, `Enter`
  opens selected result, and focus returns to the search trigger.

## Page Design Targets

### 1. Customer Shipment Portal

Route: `/app/shipments`

Target layout:

- Mockup-style customer nav context.
- Page header with title and a functional `Create shipment` affordance.
- KPI strip using `MetricStrip` and `MetricCard`.
- Status segmented filter and risk filter.
- Shipment table with selected row rail, status badges, risk labels, preview action, and safe
  archive/cancel action.
- Selected route preview panel with real map controls and customer-safe metadata.
- Status distribution chart panel for the currently visible shipment set.

Functional requirements:

- Create shipment remains wired to `webApi.shipments.create`.
- Filter controls update the table, map preview, chart, and pagination.
- Preview selects a shipment without navigating.
- Shipment references navigate to customer detail.
- Archive/cancel is visible only for safe pre-transit shipments and remains wired to
  `webApi.shipments.archiveOrCancel`.
- Empty filtered state is distinct from no shipments.

### 2. Admin Operations Board

Route: `/app/admin/operations`

Target layout:

- Admin shell context with command search.
- Page controls for live state, filters, time range, and refresh.
- Six-card KPI strip matching the operations mockup density.
- Large live control-tower map as the left-side centerpiece.
- Open exceptions queue with row actions.
- SLA risk, recently updated, throughput, driver workload, and assignment panels.

Functional requirements:

- Assignment remains wired to `webApi.shipments.assignDriver`.
- Exception rows navigate to admin shipment console.
- `Resolve` and `Acknowledge` row actions must either perform real mutations from the board or
  navigate directly to the console section where the workflow is available.
- Map status filters change the map and supporting metrics where possible from available data.
- Refresh is a real local action that updates a visible refreshed timestamp. Convex live data
  remains the data source.
- Time range is functional for throughput presentation from available seeded data. If data cannot
  support the range, the control must be disabled with clear copy.

### 3. Admin Shipment Console

Route: `/app/admin/shipments/$shipmentId`

Target layout:

- Mockup hero with reference, risk/severity badges, lane, metadata, and actions.
- Route and checkpoints map as the primary left panel.
- Audit waterfall under the map with customer-visible/internal filters.
- Right-side workflow stack: risk breakdown, assignment, ETA/customer status, internal note,
  resolve exception, proof of delivery.

Functional requirements:

- Back action navigates to `/app/admin/operations`.
- Assignment remains wired to `webApi.shipments.assignDriver`.
- ETA/status remains wired to `webApi.shipments.adjustEtaAndCustomerStatus`.
- Internal note remains wired to `webApi.shipments.addInternalNote`.
- Acknowledge and resolve remain wired to the existing exception mutations.
- Customer-visible update checkbox gates whether the customer update field participates in the
  resolve payload.
- Audit filters actually filter the timeline rows.
- Invalid ETA and missing resolution note states are validated before mutation attempts.

### 4. Customer Shipment Detail

Route: `/app/shipments/$shipmentId`

This route is not one of the four PNGs but is part of the product spec and is required by the
customer portal.

Target layout:

- Customer-safe variant of the shipment hero.
- Route map, ETA/delivery window, exception summary, proof-of-delivery summary, and
  customer-visible timeline.

Functional requirements:

- No internal notes, internal audit events, driver-only details, or raw telemetry are exposed.
- Archive/cancel remains pre-transit only.
- Customer-safe timeline filters internal events out in product code and in tests.

### 5. Driver Active Shipment

Feature: `apps/mobile/src/features/driver/DriverShipmentDetail.tsx`

Target layout:

- Mobile header/sync treatment from the mockup where the route shell can support it.
- Shipment summary hero, mobile route strip, next action card, stop list, issue report, and proof
  of delivery forms.

Functional requirements:

- Complete checkpoint remains wired to the route container callback.
- Issue report validation and submission remain real.
- POD validation and submission remain real.
- Pending states must disable duplicate submission and expose busy state.
- Mobile touch targets remain at least 44 px.

## Shared Component Adjustments

Use existing primitives first:

- `TopBar`, `SideNav`, `BrandLockup`, `Avatar`, `CommandHint`, `IconButton`
- `MetricStrip`, `MetricCard`
- `Panel`, `SectionHeader`, `ActionCard`, `MetadataStrip`
- `SegmentedControl`, `SelectField`, `TextInput`, `TextArea`, `CheckboxField`, `FormActions`
- `DataTable`, `Pagination`, `RecordList`, `Timeline`, `WorkflowList`
- `RouteMapFrame`, `MapControls`, `MapLegend`, `MapMarker`
- `ChartPanel`, `DoughnutChart`, `StackedBarChart`, `Sparkline`

Add or adjust primitives only when the same need appears across pages. Page-local CSS is acceptable
for product composition grids, but not for reusable control behavior.

## Accessibility Requirements

- Each page has one clear page title and named regions for tables, maps, charts, and workflows.
- Tables keep captions and keyboard-reachable horizontal scroll regions.
- Icon-only buttons keep explicit accessible labels.
- Search uses combobox semantics and keyboard interaction.
- Timeline/waterfall rows must not overlap at narrow container widths.
- Chart labels, legends, and tooltips must remain above chart geometry in both color modes.
- Badges and chips do not wrap internally; dense regions scroll or reflow instead.
- Color is never the only status indicator.

## Verification Strategy

For each page checkpoint:

- Write or update a focused test before changing production code.
- Confirm the test fails for the missing behavior.
- Implement the smallest page slice that passes.
- Run the focused test.
- Inspect in the browser at desktop and mobile widths before moving to the next page.

Final verification:

- `pnpm --filter @starter/ui-web test`
- `pnpm --filter @starter/web test`
- `pnpm --filter @starter/mobile test`
- `./scripts/verify`
- Browser visual pass on `/app/shipments`, `/app/admin/operations`,
  `/app/admin/shipments/$shipmentId`, `/app/shipments/$shipmentId`, and
  `/app/dev/components`.
