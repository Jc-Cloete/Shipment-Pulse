# Frontend

Status: Shipment Pulse checkpoint 11 route migration
Last reviewed: 2026-06-19

The web app uses Vite, React, TanStack Router, Clerk, Convex, and in-house UI primitives. The mobile app uses Expo development builds, Expo Router, Clerk Expo, Convex, React Native, and in-house mobile UI primitives.

## Phase 2 Design Foundation

- `@starter/tokens` owns semantic light/dark themes.
- `@starter/ui-contracts` owns shared component variants and field contracts.
- Web and mobile implementations must consume these contracts instead of inventing local variants.
- The mockup-derived operational foundation now includes shared tones, panel variants, status
  states, motion tokens, and control sizing for both desktop web and native mobile.

## Web UI Boundary

`@starter/ui-web` owns common React web controls:

- buttons and icon buttons
- text inputs, text areas, selects, checkboxes, form action rows, and form field wrappers
- panels, section headers, badges, status dots, metric cards, metric strips, and record lists
- hero headers, metadata strips, and action cards for shipment/workflow summaries
- brand lockups, avatars, command hints, top bars, and side navigation
- segmented controls, data tables, pagination, capacity bars, timeline/waterfall lists, and
  workflow lists for stops/checkpoints
- route map frames, markers, legends, and controls; product routes still own native/web map
  renderers and shipment route data
- chart panels and Recharts-backed chart wrappers through `@starter/ui-web/charts`
- layout containers and stacks
- loading, empty, and error states
- environment badge
- theme segmented control
- wrapped Lucide icons

Apps import common controls from `@starter/ui-web`. Apps must not import `lucide-react` directly.

The package uses shared semantic tokens from `@starter/tokens` and contracts from `@starter/ui-contracts`. Keep visual defaults quiet, dense, and app-focused; Shipment Pulse is a working product surface, not a landing page.

## Mobile UI Boundary

`@starter/ui-mobile` owns the React Native implementation of the same common controls:

- buttons and icon buttons
- text inputs, text areas, selects, checkboxes, form action rows, and form field wrappers
- panels, section headers, badges, status dots, metric cards, metric strips, and record lists
- hero headers, metadata strips, and action cards for mobile shipment/workflow summaries
- brand lockups, avatars, command hints, mobile app headers, and bottom tab bars
- segmented controls, compact pagination, capacity bars, mobile timeline/stop-progress lists, and
  workflow lists for driver stops/checkpoints
- route map frames, markers, legends, and controls for driver route strips
- layout containers and stacks
- loading, empty, and error states
- environment badge
- theme segmented control
- wrapped Lucide icons

Apps import common controls from `@starter/ui-mobile`. Apps must not import `lucide-react-native` directly.

`@starter/ui-mobile` exposes a mobile theme provider that receives the resolved app theme from the
Expo app provider. Driver workflow primitives should use the active semantic theme instead of
reading only the light token object, so the native theme control remains truthful on the demo path.

## Web Provider Boundary

`apps/web/src/app/AppProviders.tsx` owns web provider composition:

- typed web config
- theme provider
- web telemetry context
- single real Clerk provider for staging/production
- local/test deterministic auth
- TanStack Router

Convex stays out of the root public shell. `apps/web/src/auth/WebAuthProvider.tsx` is lazy-loaded
once by `AppProviders` in real Clerk environments so the public header, sign-in/sign-up routes, and
protected app routes share one Clerk tree. The public header uses Clerk session state only to hide
protected links from signed-out users and replace sign-in prompts with sign-out actions for
signed-in users; route visibility remains UX, not authorization. `apps/web/src/app/AppConvexProvider.tsx`
is loaded inside the protected app layout so public routes do not open backend subscriptions.

Provider invariant: `LocalAuthProvider` exists only for `local` and `test` app environments.
Generic route shells, profile routes, and product routes that can render in staging or production must
not call `useLocalAuth`. If a route needs local identity UI, split that path into a `Local*`
component behind the local/test environment gate and a Clerk-backed component for real
environments. `ProtectedShell` proves Convex auth/bootstrap readiness; it does not imply the local
auth provider exists.

`apps/web/src/route-tree.tsx` must lazy-load sign-in, sign-up, protected app, product,
profile, telemetry, and component-gallery route modules. The public shell may statically import
root and home route code only.

The public `/` route redirects to `/sign-in` so unauthenticated demo visitors start at the account
entry point instead of a marketing page. In real Clerk environments, `/sign-in` is written as the
demo start surface: it supports Clerk sign-in or sign-up and redirects completed auth to
`/app/admin/operations`. When Clerk already has a signed-in session, `/sign-in` and `/sign-up`
show continue/sign-out actions instead of rendering another sign-in or account-creation prompt.
TanStack Router must also keep `/sign-in/$` and `/sign-up/$` wildcard routes mounted to the same
Clerk surfaces so OAuth callback paths such as `/sign-in/sso-callback` are handled by Clerk instead
of the global not-found boundary.

Protected `/app/...` routes render through `ProtectedShell`, which waits for Convex auth readiness and the `users.ensureCurrentUser` bootstrap mutation before rendering product content.

Protected app routes now render inside a product shell composed from shared `@starter/ui-web`
`TopBar`, `SideNav`, avatar, environment, theme, and command-hint primitives. The public root header
is intentionally hidden for `/app/...` routes so product pages have a single, role-aware Shipment
Pulse chrome. The shell owns a functional global command search: `Cmd+K`/`Ctrl+K` focuses the
combobox, route results are always available, and shipment/exception/driver results are added only
from queries permitted by the current demo role. Search results navigate through TanStack Router;
no search affordance is decorative.

When demo mode is enabled for a real Clerk environment, the protected app shell checks
`users.currentDemoAccess` before rendering route content. A signed-in account with no demo roles is
granted customer, dispatcher/admin, and driver demo roles through `users.assignDemoRoles`, then the
requested route renders. The `/app/demo-access` route uses the same mutation to replace the current
demo membership set with the selected role or all demo roles. Local/test environments keep the
deterministic user switcher instead of the automatic Clerk demo grant.

The protected app route tree also owns the route error boundary in `apps/web/src/routes/app/AccessDeniedRouteFallback.tsx`. Known Convex auth and membership failures render an `Access denied` state with a `Go back` action and an `/app/shipments` fallback link instead of TanStack Router's raw error page. Unrecognized route failures remain generic so product bugs are still visible during development.

## Public Case Study Surface

`/docs` is a public, no-sign-in route for the Shipment Pulse portfolio case study. It renders through
the public shell, stays outside the protected `/app` route tree, and does not depend on Clerk,
Convex, local/test auth, or seeded data to load.

The first pass is one strong index page with room for later child docs. It should read as a
storyboard rather than a proof inventory: one shipment journey across customer visibility,
operations triage, driver updates, backend authority, and repeatable verification. It also explains
the starter-system boundary, what was built in the Shipment Pulse product window, why the demo is
not static mockup data, and what evidence a reviewer can inspect next. Links into `/app/shipments`,
`/app/admin/operations`, and `/sign-in` are real navigation targets, but protected app routes still
require auth/demo access before product data renders.

The docs hero uses optimized real product screenshots from `apps/web/public/docs/screenshots/`.
Those assets are captured from the seeded customer portal in light mode and the operations board in
dark mode at a 1440x900 desktop viewport, so they should be refreshed when the showcased product
surfaces materially change. Before refreshing them locally, make sure `apps/web/.env.local` includes
the public MapLibre style URLs and route geometry endpoint used by the deployed app.

## Shipment Pulse Product Surface

Shipment Pulse is planned around exactly four portfolio-facing web routes:

- `/app/shipments`: customer shipment portal for active shipments, creation, risk filtering, metrics, and map preview.
- `/app/shipments/$shipmentId`: customer-safe shipment detail with route map, ETA, timeline, exception state, and proof-of-delivery summary.
- `/app/admin/operations`: admin control-tower board with exception queue, SLA risk, throughput, driver workload, and live operations map.
- `/app/admin/shipments/$shipmentId`: admin shipment console with internal audit context, assignment, notes, exception resolution, ETA, and customer-visible status controls.

The driver-only mobile baseline will live under `apps/mobile/src/features/driver/` and Expo Router driver screens. Customer mobile tracking is out of scope for v0.

Checkpoint 7 added the shared shipment visual foundation under `apps/web/src/features/shipments/`: deterministic SVG route maps, CSS metric/chart panels, separated customer/internal timelines, and a validated shipment form.

Checkpoint 8 replaces the customer route fixtures with live customer route containers:

- `/app/shipments` calls `webApi.shipments.customerList`, renders `CustomerShipmentPortal`, supports status/risk filters, paginates the customer shipment table, selects the highest-risk or manually previewed route map, creates shipments through `webApi.shipments.create`, and exposes archive/cancel only for `draft` and `booked` shipments.
- The customer portal composes shared web primitives for its create panel, segmented status filter,
  risk select, shipment table, pagination, row badges, selected-row state, and route preview
  metadata while route code owns shipment filtering, action payloads, and customer-safe projection.
  Route previews must come from the checkpoint previews returned by `shipments.customerList`; route
  code must not synthesize map geometry from origin/destination names.
- The create shipment form uses native `datetime-local` controls for delivery windows and converts
  those local input values to ISO datetimes before calling the shipment create mutation.
  Route handlers must reject failed create submissions after setting safe form errors so
  `resetOnSuccessfulSubmit` only clears fields after confirmed persistence.
- `/app/shipments/$shipmentId` calls `webApi.shipments.customerGet`, renders `CustomerShipmentDetail`, shows customer-safe route, ETA, risk, proof-of-delivery, and customer-visible timeline data, and archives/cancels through `webApi.shipments.archiveOrCancel`.
- The customer detail route composes shared web primitives for its shipment hero, summary metadata,
  route map panel, delivery window, exception card, POD summary, and customer-visible timeline
  while product code owns visibility filtering and mutation payloads. Seed-backed checkpoint
  geometry is not passed to detail maps as road-following geometry; detail maps use the same
  configured route provider path as list previews unless Convex returns provider-backed route
  geometry.
- Customer telemetry emits `shipment.list.viewed`, `shipment.detail.viewed`, `shipment.created`, and `shipment.updated` with safe attributes and shipment snapshots only. Raw origin/destination/contact values are never sent as telemetry attributes.

Checkpoint 9 replaces the admin route fixtures with live admin operations route containers:

- `/app/admin/operations` calls `webApi.shipments.adminOperations`, renders `AdminOperationsBoard`, derives active/risk/delivered/on-time metrics, renders exception queue ordering by severity/risk/age, shows driver workload and recent shipment updates, exposes deterministic control-tower maps, and assigns shipments through `webApi.shipments.assignDriver`.
- The admin operations board composes shared web primitives for assignment, exception queue,
  workload capacity, row badges, recently updated shipment records, control-tower map framing,
  stacked throughput bars, and the throughput trend sparkline while feature code owns sorting,
  metric derivation, and mutation payloads. Control-tower route previews must use checkpoint previews
  returned by `shipments.adminOperations`, not locally generated placeholder coordinates.
- `/app/admin/shipments/$shipmentId` calls `webApi.shipments.adminGet`, renders `AdminShipmentConsole`, shows route map, audit waterfall, risk breakdown, assignment, internal notes, ETA/status controls, and exception acknowledgement/resolution panels.
- Admin telemetry emits detail viewed, assignment changed, exception acknowledged/resolved, and shipment updated events with safe identifiers/counts/lengths. Internal note text is sent only to Convex mutations, not telemetry attributes.
- The admin shipment console composes shared web primitives for its shipment hero, metadata, audit
  waterfall, risk breakdown, assignment, ETA/status, internal note, and exception-resolution
  workflows while product code owns mutation payloads and route projection data.
  Internal note drafts remain in the textarea until the route reports a confirmed note save; failed
  mutations must not clear typed operational context.

The driver mobile routes are live Convex-backed workflows after checkpoint 10. Checkpoint 11 removed the previous demo routes, components, API wrappers, and mobile tab entries, so the active product navigation is customer shipments, admin operations, driver work, profile diagnostics, and local/test tooling.

Checkpoint 12 promotes the mockup-derived web pages into the active app shell baseline:

- Protected app routes render under one product chrome with functional command search,
  role-aware navigation, help/notification toggles, local user switching, and light/dark theme
  controls. Convex-backed shell data must be read only inside `AppConvexProvider` and
  `ProtectedShell`.
- Customer, operations, and admin detail pages must keep late-loaded Convex data synchronized with
  visible form controls. Assignment, ETA/status, create shipment, archive/cancel, note, and
  exception actions are real route mutations rather than decorative controls.
- Shared data tables use bounded scroll regions with sticky headers so large local/e2e datasets do
  not expand product pages indefinitely. Status/risk badges remain single-line chips.
- Chart primitives measure their own frame before rendering Recharts charts. This keeps first
  render quiet in the browser, preserves responsive resizing, and avoids hand-rolled chart logic.

Checkpoint 13 tightens the mockup-driven mobile web baseline:

- The protected web app shell uses explicit grid rows so the top bar and navigation rail do not
  stretch over short pages. On phone widths, the top bar keeps search, notifications, help, and
  active-user context visible while desktop-only environment/theme indicators are removed from the
  cramped action row.
- The side navigation becomes a horizontal rail on phone widths. Active items scroll into view when
  routes change, labels remain single-line, and the app content begins below the shell, local tools,
  and nav instead of sitting underneath them.
- Hero headers stack title, badges, actions, and metadata on phone widths so route actions such as
  `Back to shipments` and `Back to operations` remain readable controls rather than squeezed side
  columns.
- Segmented controls keep labels and count chips single-line with touch-sized mobile targets.

## Visual Direction

Shipment Pulse visual modules should feel operational and deterministic:

- Route maps with seeded coordinates, route line, depot/customer/checkpoint markers, active driver marker, and status badges.
- SLA/risk summaries for delayed, at-risk, on-time, and exception counts.
- Exception queues with severity, age, route lane, assigned driver, and next action.
- Timeline/waterfall components that distinguish customer-visible events from internal operational events.
- Lightweight chart wrappers for exception mix, on-time rate, active shipment status, SLA risk, and
  telemetry timelines.

Route maps remain product-owned visualizations. Shared UI owns the frame, marker, legend, and
control primitives; product routes own route geometry, provider selection, MapLibre layer
configuration, and shipment-specific marker data. Web shipment maps compose shared `RouteMapFrame`,
`MapLegend`, and `MapControls` around either the deterministic SVG route renderer or an optional
MapLibre basemap renderer enabled by `PUBLIC_MAP_STYLE_URL`, `PUBLIC_MAP_LIGHT_STYLE_URL`, or
`PUBLIC_MAP_DARK_STYLE_URL`. Mobile driver detail uses the native MapLibre renderer when those
style URLs are configured. All map renderers expose route checkpoints as an accessible list
fallback.

Exception and operational-event map signals must be point overlays, not route-line gradients or
averaged route progress. Route lines show the path; checkpoint, driver, and exception markers carry
the precise operational state, with matching accessible list entries for non-visual review.

The MapLibre path uses GeoJSON route, checkpoint, exception, and driver overlays. It selects a
theme-specific style URL when configured so dark mode does not render a bright basemap. Route
geometry can come from persisted Convex route geometry or `PUBLIC_ROUTE_GEOMETRY_URL`, an
OSRM-compatible route endpoint that returns full GeoJSON line strings for display. Shipment
creation can use `PUBLIC_GEOCODING_URL`, a Photon-compatible geocoding endpoint, to require
selected origin and destination places before a customer shipment is submitted. Maps do not fall
back to checkpoint-derived route lines when route geometry is absent or a provider fails; they show
a route unavailable state while still listing the known checkpoints. Mobile treats sparse
`seed`/`mobile-demo` geometry as checkpoint metadata and fetches full OSRM geometry when the public
route provider is configured, so seeded demo shipments do not display straight checkpoint segments as
final routes. Dispatch optimization and carrier routing remain out of current scope.

`@starter/ui-web/charts` uses `recharts` for the first web chart wrappers and is exported as a
separate subpath so chart imports can stay isolated to lazy product/tooling routes. Customer/admin
shipment metrics and the admin throughput panel use those wrappers for status distribution,
exception mix, on-time rate, SLA risk, throughput bars, and trend sparklines. Continue treating
heavier charting, native charting, geocoding, and route optimization providers as explicit design
decisions.
Chart wrappers own tooltip theming and local stacking order so light/dark overlays, legends, and
center labels remain consistent across product routes and the component gallery.

## Telemetry And Trace Viewer

`@starter/telemetry` owns typed trace/session context, event names, spans, safe snapshots,
redaction, and adapters. Web and mobile providers send envelopes to the telemetry collector through
the shared HTTP adapter when a collector URL is configured, and use the shared no-op adapter when a
real environment explicitly sets telemetry to `disabled`.

Shipment Pulse flows emit operational telemetry for route views, shipment list/detail views, shipment creation/update, driver assignment changes, checkpoint completion, exception reporting/acknowledgement/resolution, and proof-of-delivery submission. The customer and admin web slices currently emit list/detail/create/update, assignment, and exception acknowledgement/resolution events. The web provider queues startup telemetry behind the browser scheduler and coalesces same-turn events so instrumentation does not sit on the initial render critical path. The payload model is intentionally low-volume and high-context.

The local trace viewer is hosted inside the web app at `/app/telemetry`. It reads the collector query
APIs and displays trace/session timelines and a compact waterfall when a collector URL is present.
When telemetry is disabled, the route renders an unavailable state without fetching. It is local
tooling, not a production route target.

## Web Storage

Direct browser storage access is allowed only in `apps/web/src/storage/web-storage.ts`. The wrapper is limited to non-sensitive UI preferences such as theme preference and dismissed local hints. Clerk owns browser auth/session storage.

## Local Web Loop

`./scripts/start` launches the telemetry collector on `http://127.0.0.1:4510`, the web app on `http://127.0.0.1:5173`, the trace viewer at `http://127.0.0.1:5173/app/telemetry`, and the Expo dev-client server on `http://localhost:8081` after local-auth, Convex, and deterministic seed data are ready.

`./scripts/start --lan` binds web, Expo, local-auth, and telemetry collector to the local network, passes LAN client URLs into web/mobile dev servers, and records LAN URLs in status output.

`./scripts/start --fresh` restarts owned web and Expo dev-client services before probing them. Web e2e uses this path so Playwright does not reuse stale dev-server state after dependency relinks.

## Current Frontend Gates

Lighthouse must stay at 100 for performance, accessibility, best practices, and SEO. The root web shell must not eagerly import Clerk, Convex, or non-public route modules. The local trace viewer and component gallery must remain local/test-only routes, and app code must consume shared UI wrappers rather than importing Lucide directly.
