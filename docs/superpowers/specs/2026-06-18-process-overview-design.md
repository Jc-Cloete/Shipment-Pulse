# Process Overview Design

Status: Approved for written spec on 2026-06-18
Date: 2026-06-18
Repo: `/Users/jccloete/code/Shipment-Pulse`
Sources:

- `docs/product-specs/shipment-pulse.md`
- `ARCHITECTURE.md`
- `docs/FRONTEND.md`
- `docs/MOBILE.md`
- Browser brainstorming companion session at `http://localhost:64844/`

## Goal

Add a one-page portfolio reviewer overview that explains Shipment Pulse through one live shipment
journey. The page should let someone understand the product in under a minute, then jump into the
real customer, admin, driver, backend, and telemetry surfaces for deeper inspection.

This is not a marketing landing page. It is an in-app product overview that proves the demo is a
working logistics control tower: customer shipment visibility, admin exception handling, driver
field updates, Convex-backed role enforcement, shared domain contracts, deterministic maps, and
safe telemetry.

## Audience

Primary audience: a portfolio or hiring reviewer who wants the gist of what was built before
reading the repository docs.

Secondary audience: the demo operator, who can use the page as the first stop in a live walkthrough.

## Route And Navigation

Add a protected web route:

- Route: `/app/overview`
- Name: `Process overview`
- Shell location: primary product navigation, above `Shipments` and `Operations`
- Default demo start target: when this route lands, real Clerk demo-mode post-auth redirects should
  send reviewers to `/app/overview` instead of `/app/admin/operations`.

The route must render through the existing protected app shell and `ProtectedShell` boundary. It
must not call local/test auth hooks directly. Real access remains enforced by Convex membership
checks, not by route visibility.

## Core Concept

The page uses one shipment as the narrative spine:

1. A customer tracks the shipment and understands risk.
2. Dispatch/admin triages the shipment and assigns operational work.
3. A driver updates the shipment from the mobile companion.
4. The system proves the workflow is real through Convex data, shared contracts, role boundaries,
   maps, and telemetry.

The visual design should read as a compact operational storyboard: one scenario header, four
surface moments, a technical proof strip, and reviewer actions.

## Scenario Selection

The overview should prefer live seeded data over hardcoded demo copy.

Selection order:

1. Highest-risk active shipment from `webApi.shipments.adminOperations`, when the current user has
   admin access.
2. Highest-risk customer-visible shipment from `webApi.shipments.customerList`, when customer access
   is available.
3. A clear empty state that points to seeding or shipment creation when no visible shipment exists.

The page may use static explanatory labels for proof modules, but it must not invent shipment
references, coordinates, routes, exceptions, or driver state when live data is unavailable.

## Page Structure

### 1. Overview Header

Purpose: establish the product story immediately.

Content:

- Title: `Shipment Pulse Process Overview`
- Short value statement: a live logistics workflow across customer, dispatch, driver, backend, and
  trace surfaces.
- Proof metrics:
  - `4` primary shipment web routes
  - `1` driver mobile flow
  - `Live` Convex sync
  - `Safe` role boundaries
- Selected shipment scenario card with reference, lane, status/risk badge, ETA or delivery window,
  and compact route preview.

The scenario card should reuse existing route-map primitives and route projection data. If route
geometry is unavailable, it should show the existing route-unavailable state rather than drawing a
synthetic line.

### 2. Four Surface Moments

Render four horizontally scannable steps on desktop and a stacked sequence on mobile widths.

#### Customer Tracks The Shipment

Links:

- `/app/shipments`
- `/app/shipments/$shipmentId` when a selected shipment exists

Show:

- Active shipment visibility
- Risk and status summary
- ETA or delivery window
- Customer-safe timeline/proof-of-delivery note
- What changes when driver/admin updates arrive

#### Dispatch Triage Happens

Links:

- `/app/admin/operations`
- `/app/admin/shipments/$shipmentId` when the current user has admin access

Show:

- Exception queue
- SLA/risk signal
- Driver workload or assignment state
- Recent operational updates
- Internal actions that are hidden from customer surfaces

When the user does not have admin membership, render this step as a locked proof point with a clear
role-boundary message instead of leaking internal details.

#### Driver Updates Field State

Links:

- Mobile driver route label: `/(app)/driver`
- Driver detail label: `/(app)/driver/[shipmentId]`
- Optional mobile setup link to `docs/MOBILE.md` from the supporting docs affordance, not as a fake
  browser navigation to native screens.

Show:

- Assigned shipment/stop state
- Next checkpoint
- Issue reporting
- Demo-safe proof-of-delivery capture
- Live reflection into customer/admin web surfaces

Because this is a web overview page, it should not pretend to embed the native app. It should render
a truthful mobile companion summary from the same shipment data and link reviewers to the mobile
workflow instructions.

#### The System Proves It Is Real

Links:

- `/app/telemetry` in local/test environments
- `docs/product-specs/shipment-pulse.md`
- `ARCHITECTURE.md`

Show:

- Convex membership enforcement
- Shared domain statuses and exception kinds
- Shipment events, checkpoints, exceptions, and proof-of-delivery tables
- Safe telemetry snapshots
- Access-denied fallback behavior as UX-only recovery, not authorization

### 3. Technical Proof Strip

Render five compact proof modules:

- Auth roles: customer, admin, driver demo memberships.
- Convex model: shipments, checkpoints, events, exceptions, proof of delivery.
- Shared contracts: strict status, exception, and UI contracts across web/mobile.
- Maps and routes: deterministic local maps, optional MapLibre/OSRM/Photon providers, no fabricated
  route lines.
- Telemetry: safe shipment snapshots and route-level traces.

Each proof module should include one concise sentence and, where useful, a link to the relevant doc
or app route.

### 4. Reviewer Actions

The bottom of the page should make the next actions obvious:

- Open customer portal.
- Open admin operations.
- Open selected shipment detail or console when available.
- View product spec.
- View architecture.
- View mobile setup.
- View telemetry when available.

Actions must be real links or disabled with a reason. No decorative buttons.

## States And Error Handling

Required states:

- Loading customer/admin data.
- Admin data unavailable because the user lacks membership.
- Customer data unavailable because the user lacks membership.
- No shipments visible.
- Selected shipment has unavailable route geometry.
- Telemetry route unavailable outside local/test environments.
- Route-level access denied from Convex membership failures.
- Generic route error for unexpected failures.

Known Convex auth and membership errors should use the existing access-denied recovery pattern. The
overview may explain role boundaries, but it must not soften backend authorization failures into
successful-looking content.

## UI Composition

Use existing shared web primitives first:

- `HeroHeader`, `MetricStrip`, `MetricCard`
- `Panel`, `SectionHeader`, `Badge`, `StatusDot`, `MetadataStrip`
- `ActionCard`, `RecordList`, `Timeline`, `WorkflowList`
- `RouteMapFrame`, `MapControls`, `MapLegend`
- `TopBar`, `SideNav`, app-shell navigation primitives
- Chart wrappers only if the final implementation needs a compact status/risk chart

Add page-local composition only for the storyboard grid and proof strip. Promote a primitive to
`@starter/ui-web` only if another product page needs the same control behavior.

## Accessibility And Responsive Behavior

- The page has one `h1`.
- The four surface moments are ordered as a real process sequence in the DOM.
- Route maps keep accessible checkpoint lists.
- Icon-only actions have explicit labels.
- Locked or unavailable proof points include text reasons, not only disabled styling.
- Status and risk are conveyed with text plus color.
- Desktop layout uses a compact storyboard grid; phone widths stack the scenario, steps, proof
  modules, and actions without overlapping or clipped text.
- Long route labels and shipment references truncate only where the full value is available in
  adjacent text or accessible labels.

## Testing

Add focused tests during implementation for:

- `/app/overview` route registration and protected-shell rendering.
- Scenario selection from admin data when admin access is available.
- Fallback to customer-visible shipment data when admin access is unavailable.
- Empty state when no visible shipments exist.
- Locked admin proof point when the user lacks admin membership.
- Route-unavailable state when selected shipment lacks route geometry.
- Reviewer action links target real routes/docs and disabled actions expose reasons.
- No local/test auth hooks are imported by the route or product component.

## Documentation Updates

Implementation should update:

- `docs/FRONTEND.md` with the route, navigation placement, data source, and role-boundary behavior.
- `docs/product-specs/shipment-pulse.md` if the overview becomes part of the portfolio-facing
  baseline.
- `docs/TESTING.md` if new route tests or overview-specific test helpers are added.

## Out Of Scope

- New backend schema.
- New native mobile screens.
- Public marketing homepage.
- Embedding a running native app inside web.
- New map, geocoding, route optimization, or charting provider decisions.
- Decorative screenshots that drift from the live app state.
