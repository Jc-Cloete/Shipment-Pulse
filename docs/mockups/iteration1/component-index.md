# Shipment Pulse Component Index

Status: Working component inventory
Last reviewed: 2026-06-18
Source mockups: `customer-shipment-portal.png`, `admin-operations-board.png`,
`admin-shipment-console.png`, `driver-active-shipment.png`

This index decomposes the first four Shipment Pulse mockups into reusable component families,
states, variants, motion notes, and token needs. The goal is composability without inventing a
large design system before the product surfaces prove they need it.

## Design Intent

Shipment Pulse should feel like a live logistics control tower: dense, calm, tactile, and fast to
scan. Components should communicate operational urgency through structure, motion, and hierarchy
before relying on color or decorative effects.

## Source Evidence

| Claim                                                                                       | Evidence                                                                                                                                | Confidence | Notes                                                                                                       |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------- |
| The first four mockups define the primary product vocabulary.                               | `docs/mockups/iteration1/*.png`                                                                                                         | High       | The same app shell, panels, maps, badges, controls, and route-state language repeat across all four images. |
| Web and native mobile need separate component implementations with shared names and tokens. | Desktop web mockups plus `driver-active-shipment.png`; current `packages/ui-web`, `packages/ui-mobile`, and `packages/tokens` packages. | High       | The visual grammar is shared, but layout, gestures, and hit targets differ materially.                      |
| A chart dependency is now worth evaluating for web dashboards.                              | Current docs still say v0 charts are CSS/SVG only; mockups show several dashboard charts and future telemetry waterfall needs.          | Medium     | Recharts is installed behind `@starter/ui-web/charts`; heavier telemetry charting remains an escalation.    |
| Route maps remain product-specific visual components, not generic chart components.         | All four mockups make maps and route progress central to the workflow.                                                                  | High       | Maps require domain semantics: depot, customer, checkpoint, driver, exception, route progress.              |

## Composition Principles

- Build from small primitives, but only promote a primitive when it appears in at least two
  surfaces or is foundational to accessibility.
- Keep shells, navigation, forms, tables, charts, maps, and workflow panels separate. A workflow
  can compose them, but it should not own their low-level rendering rules.
- Prefer semantic variants: `primary`, `secondary`, `danger`, `success`, `warning`, `neutral`,
  `live`, `stale`, `selected`, `pending`. Avoid one-off visual variants.
- Web and mobile components should share token names, copy rules, state names, and test IDs where
  possible. They should not share DOM or React Native layout assumptions.
- Product components can be richer than primitives, but they should still expose slots and typed
  data props rather than hard-coded mockup layouts.
- Motion should confirm state changes, reveal priority, and reward completion. It should never make
  dispatch or driver workflows feel slow.

## Component Showcase Baseline

The web component showcase is the working baseline for primitive and product-composition QA. It
must stay usable in light and dark modes, at desktop and narrow mobile widths, with no page-level
horizontal scroll. Dense tables and segmented filters may use internal horizontal scrolling, but
those scroll regions must be keyboard reachable and clearly named. Full product compositions should
use unique landmark names, map canvases should not duplicate route-map landmarks, and status text
must meet contrast without relying on color alone.

## Design Tokens

These tokens are derived from the images and should be reconciled with `packages/tokens` before
implementation. Values are starting points, not final measured color samples.

### Color

| Token                       | Suggested value            | Use                                                        |
| --------------------------- | -------------------------- | ---------------------------------------------------------- |
| `color.surface.canvas`      | `#02070d`                  | App background behind shells and maps.                     |
| `color.surface.shell`       | `#050b13`                  | Top bars, sidebars, bottom nav.                            |
| `color.surface.panel`       | `#08131f`                  | Standard card and panel body.                              |
| `color.surface.panelRaised` | `#0d1b2a`                  | Selected rows, raised controls, emphasized cards.          |
| `color.surface.panelGlass`  | `rgba(8, 19, 31, 0.84)`    | Map overlays and glassy toolbar panels.                    |
| `color.border.subtle`       | `#1c2b3a`                  | Panel borders and row dividers.                            |
| `color.border.strong`       | `#2c4258`                  | Inputs, selected panels, dense table boundaries.           |
| `color.text.primary`        | `#f8fafc`                  | Main copy, page titles, high-value numbers.                |
| `color.text.secondary`      | `#cbd5e1`                  | Row text, form labels, legend text.                        |
| `color.text.muted`          | `#94a3b8`                  | Metadata, helper text, inactive tabs.                      |
| `color.text.disabled`       | `#64748b`                  | Disabled or pending labels.                                |
| `color.primary`             | `#0b7cff`                  | Main actions, selected nav, active route state.            |
| `color.primary.strong`      | `#0067dc`                  | Primary button hover/pressed.                              |
| `color.primary.soft`        | `rgba(11, 124, 255, 0.16)` | Selected rows, active tabs, icon discs.                    |
| `color.info`                | `#38bdf8`                  | Live route accents, telemetry info, secondary route lines. |
| `color.success`             | `#22c55e`                  | Delivered, synced, completed checkpoints.                  |
| `color.warning`             | `#f59e0b`                  | At-risk, medium severity, break state.                     |
| `color.danger`              | `#ef4444`                  | Exceptions, high severity, failed actions.                 |
| `color.neutral`             | `#64748b`                  | Active/pending neutral state.                              |
| `color.map.routeActive`     | `#0ea5e9`                  | Main route progress line.                                  |
| `color.map.routeException`  | `#ef4444`                  | Exception route segment.                                   |
| `color.map.routePending`    | `#94a3b8`                  | Future route segment.                                      |
| `color.chart.blue`          | `#0b7cff`                  | In-transit/scanned chart segments.                         |
| `color.chart.green`         | `#22c55e`                  | Delivered/on-time chart segments.                          |
| `color.chart.red`           | `#ef4444`                  | Exception chart segments.                                  |
| `color.chart.amber`         | `#f59e0b`                  | Risk chart segments.                                       |
| `color.chart.gray`          | `#94a3b8`                  | Neutral chart segments.                                    |

### Typography

| Token                    | Suggested value                       | Use                                                 |
| ------------------------ | ------------------------------------- | --------------------------------------------------- |
| `font.family.primary`    | `IBM Plex Sans`, fallback system sans | Product UI text.                                    |
| `font.family.mono`       | `IBM Plex Mono`, fallback monospace   | Trace IDs, command hints, dense diagnostics.        |
| `font.size.eyebrow`      | `12px`                                | Chart captions, metadata, table headers.            |
| `font.size.body`         | `14px`                                | Table rows, controls, labels.                       |
| `font.size.bodyLarge`    | `16px`                                | Mobile list rows, panel body text.                  |
| `font.size.sectionTitle` | `18px`                                | Panel titles and mobile section titles.             |
| `font.size.pageTitle`    | `28px` desktop, `22px` mobile         | Page and shipment titles.                           |
| `font.size.metric`       | `32px` desktop, `26px` mobile         | KPI values and primary route reference.             |
| `font.weight.regular`    | `400`                                 | Body copy.                                          |
| `font.weight.medium`     | `500`                                 | Controls and metadata emphasis.                     |
| `font.weight.semibold`   | `600`                                 | Table references, section labels.                   |
| `font.weight.bold`       | `700`                                 | Page titles, KPI values, mobile shipment reference. |

### Spacing, Radius, And Sizing

| Token                   | Suggested value                    | Use                                           |
| ----------------------- | ---------------------------------- | --------------------------------------------- |
| `space.1`               | `4px`                              | Tight icon/text gaps.                         |
| `space.2`               | `8px`                              | Baseline grid unit.                           |
| `space.3`               | `12px`                             | Dense control padding.                        |
| `space.4`               | `16px`                             | Panel inner spacing.                          |
| `space.5`               | `20px`                             | Desktop card gaps.                            |
| `space.6`               | `24px`                             | Page gutters and mobile section gaps.         |
| `space.8`               | `32px`                             | Large dashboard regions.                      |
| `radius.xs`             | `4px`                              | Tiny badges, command hints.                   |
| `radius.sm`             | `6px`                              | Pills, small controls.                        |
| `radius.md`             | `8px`                              | Buttons, inputs, rows.                        |
| `radius.lg`             | `12px`                             | Cards, panels, map frames.                    |
| `radius.full`           | `999px`                            | Pills, marker rings, avatar circles.          |
| `size.topbar.desktop`   | `56px`                             | Desktop app header.                           |
| `size.sidebar.desktop`  | `112px` expanded, `64px` collapsed | Desktop side nav.                             |
| `size.control.min`      | `36px` desktop, `44px` mobile      | Minimum interactive target.                   |
| `size.iconButton`       | `36px` desktop, `44px` mobile      | Icon-only controls.                           |
| `size.bottomNav.mobile` | `108px`                            | Mobile bottom navigation with central action. |

### Elevation And Effects

| Token                 | Suggested value                                                         | Use                                                    |
| --------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------ |
| `shadow.panel`        | `0 12px 32px rgba(0, 0, 0, 0.28)`                                       | Raised dashboards and mobile cards.                    |
| `shadow.glow.primary` | `0 0 0 1px rgba(11, 124, 255, 0.35), 0 0 24px rgba(11, 124, 255, 0.18)` | Selected nav, focused route, active marker.            |
| `shadow.glow.danger`  | `0 0 24px rgba(239, 68, 68, 0.18)`                                      | Open exception emphasis.                               |
| `backdrop.panel`      | `blur(12px)`                                                            | Glass-like map overlays only when contrast remains AA. |
| `opacity.disabled`    | `0.56`                                                                  | Disabled controls and pending future route segments.   |

### Motion

| Token                      | Suggested value                 | Use                                           |
| -------------------------- | ------------------------------- | --------------------------------------------- |
| `motion.duration.instant`  | `100ms`                         | Button press, icon feedback.                  |
| `motion.duration.fast`     | `160ms`                         | Hover, focus, row selection.                  |
| `motion.duration.base`     | `240ms`                         | Panel reveal, tab changes, chart reveal.      |
| `motion.duration.slow`     | `420ms`                         | Route draw, count-up, initial dashboard load. |
| `motion.easing.standard`   | `cubic-bezier(0.2, 0, 0, 1)`    | Most UI transitions.                          |
| `motion.easing.emphasized` | `cubic-bezier(0.16, 1, 0.3, 1)` | Completion and sync success.                  |

Reduced-motion mode should keep opacity/state changes and remove route drawing, pulsing markers,
count-up effects, and shimmer.

## Image-By-Image Extraction

### `customer-shipment-portal.png`

- Shell: hamburger menu, brand mark, brand wordmark, global top bar, customer side nav, active
  side-nav rail, collapsed-nav affordance.
- Top bar details: search icon, notification bell with count badge, help icon, circular initials
  avatar, "Customer Team" dropdown.
- Page header: page title and primary "Create shipment" action.
- KPI strip: four metric cards with icon discs, title, value, trend arrow, trend copy, and
  tone-specific icon background.
- Navigation: side-nav items for Shipments, Analytics, Exceptions with count dot, Documents,
  Contacts, Settings.
- Filters: segmented status filter, standalone filter icon button.
- Shipment table: header row, selected row background, selected row left rail, reference code,
  lane, status pill, ETA, risk dot and label, eye preview icon, kebab menu, pagination controls,
  rows-per-page select.
- Preview panel: shipment reference, status pill, lane subtitle, preview action, book action, more
  menu.
- Map: dark map frame, route line, route labels, road shields, depot/customer/checkpoint markers,
  active-driver marker, exception marker, zoom controls, legend.
- Chart area: status distribution panel, doughnut chart, center value, legend rows, counts and
  percentages.

### `admin-operations-board.png`

- Shell: admin side nav, active Operations item, notification count badges, collapsed-nav control,
  admin top bar.
- Top bar details: command search with keyboard hint, notification badge, help icon, admin initials
  avatar, "Admin Dispatcher" dropdown.
- Page controls: live-data dot and label, filters button, time-range select, refresh icon button.
- KPI strip: total shipments, in transit, at risk, open exceptions, on-time performance, throughput
  card with sparkline.
- Control tower: panel header, map filter segmented control, settings icon, legend action,
  fullscreen action, map zoom/current/layer buttons, route labels, city labels, road shields,
  multiple shipment route lines, depot/customer/checkpoint/driver/exception markers, map legend.
- Exception queue: section title, count badge, view-all action, table columns, severity badges,
  SLA age colors, resolve/acknowledge row actions, sorted-by helper with info icon.
- SLA risk panel: doughnut chart, center count, severity legend and percentages.
- Recently updated panel: shipment references, lane labels, relative times, live dots.
- Driver workload: driver rows, status badges, active load, capacity bars, percentages, next
  availability, location, view-all action.
- Assignment panel: shipment field, route summary, driver select, primary assignment action, command
  shortcut hint.
- Throughput panel: scanned/delivered/exceptions metric summaries, icon discs, trend copy, stacked
  bar chart, axes/grid lines.

### `admin-shipment-console.png`

- Shell: admin side nav with Shipments active, search top bar, notification badge, help, avatar,
  role dropdown.
- Shipment hero: large shipment reference, at-risk pill, exception badge, lane, in-transit status,
  metadata strip for mode, carrier, equipment, created, last update, action menu.
- Route map: "Route and checkpoints" header, live dot, map frame, route line, completed/current/
  exception/pending markers, checkpoint labels with timestamps, zoom controls, settings control,
  status legend, view-full-map action.
- Risk breakdown: status, risk, priority pill, reason, kebab menu.
- Assignment: driver select with user icon, phone field.
- ETA/customer status: ETA input with calendar icon, customer status select, visibility helper.
- Internal note: note body, last updated by actor and time.
- Resolve exception workflow: danger header, acknowledge button, send customer update checkbox,
  internal resolution note, customer-visible update field, helper text, resolve button.
- POD summary: delivery status pill, POD required, POD received, expected delivery date.
- Audit waterfall: header, segmented filters, filter button, customer-visible and internal event
  groups, vertical event spine, event status icons, timestamps, event labels, locations, visibility
  column, exception label, internal event source.

### `driver-active-shipment.png`

- Mobile shell: hamburger menu, brand mark, brand wordmark, cloud sync icon and "Synced" label,
  notification bell with count badge.
- Shipment summary: large reference, temperature alert pill, in-transit pill, lane, ETA block,
  metadata row for risk, carrier, equipment, divider lines.
- Mobile route map: dark route strip, completed/current/exception/pending markers, route segments,
  stop labels, timestamps, fullscreen action, legend row.
- Next action: panel title, icon disc, checkpoint label, ETA, distance, large primary "Complete
  checkpoint" button, trailing chevron.
- Stop list: section title, progress count, completed/current/pending status markers, active left
  rail, stop labels, completion/ETA metadata, distance, row chevrons.
- Issue report: collapsible panel header, danger icon, kind select with thermometer icon, severity
  select with danger border, note input, danger submit button.
- Proof of delivery: collapsible panel header, success icon, recipient input with user icon,
  confirmation type select, success submit button with camera icon.
- Bottom nav: Shipment tab active, Stop list tab, central elevated Scan action, Messages tab with
  badge, More tab, separators.

## Dependency And Charting Recommendation

Current product docs intentionally avoided chart dependencies for v0. The mockups now ask for
several real dashboard charts plus a future telemetry waterfall. The implemented path is:

1. Use `recharts` as the default web chart dependency.
   - Why: it is React-first in API shape, composable, SVG-based, and its docs include responsive
     chart sizing via `ResponsiveContainer` and newer chart-level `responsive` props.
   - Fits: status doughnut, SLA risk doughnut, throughput bar chart, tiny sparklines, simple
     composed timeline bars, and possible Sankey/flow experiments.
   - Implementation: `@starter/ui-web/charts` owns `ChartPanel`, `DoughnutChart`,
     `StackedBarChart`, and `Sparkline` wrappers.
   - Constraint: import chart modules only in lazy product/tooling routes and wrap every chart in a
     `ChartPanel` with fixed responsive dimensions so layout does not shift.
2. Keep `echarts` as the escalation option for web-only advanced telemetry and flow visualizations.
   - Why: Apache ECharts documents tree-shakeable imports, Canvas/SVG renderer choice, and SSR plus
     lightweight-client runtime strategies; it is stronger if the telemetry waterfall becomes an
     interaction-heavy charting surface.
   - Cost: larger conceptual and bundle footprint than Recharts. Do not add it unless Recharts
     cannot express the telemetry/waterfall or operations-flow interaction cleanly.
3. Do not force a native mobile chart library yet.
   - The current mobile mockup uses route progress, lists, forms, and status indicators, not dense
     analytical charts.
   - If native mobile charts become real product scope, evaluate Victory Native first because its
     current docs target React Native charting and animation. Treat its Skia/Reanimated dependency
     footprint as an explicit tradeoff.
4. Keep product route maps outside the charting dependency.
   - Route maps are domain visualizations, not generic charts. They should remain product-specific
     SVG/canvas/native-SVG components with typed route, marker, and checkpoint data.

Source notes:

- [Recharts ResponsiveContainer](https://recharts.github.io/en-US/api/ResponsiveContainer/)
- [Recharts BarChart responsive prop](https://recharts.github.io/en-US/api/BarChart/)
- [Recharts Sankey](https://recharts.github.io/en-US/api/Sankey/)
- [Apache ECharts import and tree shaking](https://echarts.apache.org/handbook/en/basics/import/)
- [Apache ECharts 5.5 SSR and lightweight runtime notes](https://echarts.apache.org/handbook/en/basics/release-note/5-5-0/)
- [Victory Native](https://commerce.nearform.com/open-source/victory-native/)

## Ownership Layers

| Layer                                    | Owns                                                                                                                                                                    | Should not own                                                 |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `packages/tokens`                        | Color, typography, spacing, radius, elevation, motion, status semantics.                                                                                                | Product-specific copy or route-specific layout.                |
| `packages/ui-contracts`                  | Shared component names, prop contracts, state names, accessibility expectations.                                                                                        | DOM or React Native implementation details.                    |
| `packages/ui-web`                        | Web primitives: buttons, form fields/actions, hero/action summaries, panels, badges, shell pieces, route map shell pieces, data table primitives, chart shell wrappers. | Shipment-specific route projection or data transforms.         |
| `packages/ui-mobile`                     | React Native primitives: buttons, form fields/actions, hero/action summaries, panels, badges, mobile shell pieces, route-strip map shell pieces, stop-list primitives.  | Web-only dense tables or browser chart wrappers.               |
| `apps/web/src/features/shipments`        | Customer shipment portal/detail components, shipment table, customer route preview, customer timeline.                                                                  | Admin-only controls or raw primitive tokens.                   |
| `apps/web/src/features/admin-operations` | Operations board, admin console panels, exception queue, workload board, assignment/resolution workflows.                                                               | Customer-safe timeline visibility rules unless passed as data. |
| `apps/mobile/src/features/driver`        | Driver worklist, active shipment, stop progression, issue report, POD workflow.                                                                                         | Customer/admin web workflows.                                  |
| `apps/web/src/routes/app/telemetry.tsx`  | Trace viewer and telemetry waterfall composition.                                                                                                                       | Generic product chart styling.                                 |

## Component Inventory

### Shell And Navigation

#### `AppShellDesktop`

- Found in: all desktop mockups.
- Anatomy: top bar, side nav, main content region, content gutters, optional workspace nav,
  environment/live tools.
- Variants: customer shell, admin shell, local/test tooling shell, collapsed side nav.
- States: loading auth, protected access denied, route unavailable, offline/stale data.
- Web/mobile: web only. Native mobile uses `AppShellMobile`.
- Motion: side nav collapse should compress labels and fade text over `motion.duration.base`; active
  nav indicator slides rather than hard-cuts.
- Notes: shell must not eagerly import Clerk/Convex-heavy product routes.
- Implementation: desktop shells are composed in web routes from shared `TopBar`, `SideNav`,
  `Panel`, state surfaces, and lazy product route boundaries rather than a monolithic shell export.

#### `TopBar`

- Found in: desktop customer, operations, admin console.
- Anatomy: menu button, brand mark, brand wordmark, optional search command input, notification
  icon with count, help icon, avatar, role/team dropdown, optional primary page action.
- Variants: simple customer top bar, admin searchable top bar, mobile web compact top bar.
- States: search focused, unread notifications, menu open, account menu open.
- Motion: notification count can pop on increment; search focus can lift border/glow.
- Implementation: web `TopBar` exposes brand, center, actions, and shell variant slots so search,
  notifications, command hints, and avatar/account controls stay composable.

#### `SideNav`

- Found in: desktop mockups.
- Anatomy: nav list, nav item icon, label, optional count badge, active rail, collapse control.
- Variants: customer nav, admin nav, collapsed nav.
- States: active, hover, focus-visible, disabled/local-only hidden, badge present.
- Subelements: `SideNavItem`, `SideNavBadge`, `SideNavCollapseButton`.
- Motion: active rail slides between items; badge count changes scale subtly.
- Implementation: web `SideNav` now includes an optional labeled collapse/expand control so app
  shells can wire nav compression without rebuilding the rail primitive.

#### `MobileAppHeader`

- Found in: driver mobile mockup.
- Anatomy: hamburger button, brand mark, brand text, sync status, notification icon.
- Variants: normal, compact nested detail, offline, syncing.
- States: synced, syncing, offline, unread notifications.
- Mobile ownership: `packages/ui-mobile` shell primitive with driver-specific slots.
- Implementation: mobile `MobileAppHeader` now includes an optional labeled menu control rendered
  through the shared icon button wrapper.

#### `BottomTabBar`

- Found in: driver mobile mockup.
- Anatomy: tab icon, label, active state, vertical separators, badge, central elevated action.
- Variants: standard tab, badge tab, central scan/action tab.
- States: active, inactive, pressed, disabled, badge count.
- Motion: central action presses inward; active tab icon gains glow and label color.
- Implementation: mobile `BottomTabBar` accepts shared nav items, badges, disabled/active state,
  and an elevated central action for scan/proof workflows.

#### `BrandLockup`

- Found in: all mockups.
- Anatomy: geometric logo mark and text wordmark.
- Variants: mark-only, horizontal lockup, compact mobile lockup.
- States: interactive link, static brand.
- Notes: use the real app copy for "Shipment Pulse"; image-generated logo geometry should not
  become the final logo spec without a separate logo pass.
- Implementation: web and mobile `BrandLockup` expose mark-only, horizontal, and compact variants
  using shared app copy and tokenized mark treatment.

### Core Primitives

#### `Button`

- Found in: create shipment, book shipment, preview, assign, resolve, acknowledge, complete
  checkpoint, submit issue, submit proof.
- Anatomy: label, optional leading icon, optional trailing icon/shortcut, loading spinner, disabled
  state.
- Variants: primary, secondary, ghost, danger, success, warning, destructive-outline.
- Sizes: compact desktop, default desktop, large mobile.
- States: default, hover, pressed, focus-visible, disabled, loading, success-confirmed, danger
  armed.
- Motion: press scale `0.98`; loading swaps icon with spinner without resizing; successful driver
  actions can briefly checkmark before returning to normal.
- Implementation: `@starter/ui-contracts`, `@starter/ui-web`, and `@starter/ui-mobile` now expose
  primary, secondary, ghost, danger, success, warning, and destructive-outline button variants;
  component galleries render the operational warning and guarded-destructive examples.

#### `IconButton`

- Found in: menu, search, notifications, help, filter, refresh, map zoom/layers/fullscreen,
  more-menu, date picker, row preview, collapse chevron.
- Anatomy: icon, accessible label, optional badge/count, optional tooltip on web.
- Variants: plain, framed, map-overlay, danger, active.
- States: hover, pressed, focus-visible, disabled, active, badge count.
- Notes: every icon-only button requires an explicit label.
- Implementation: web and mobile `IconButton` now support `badge` and `badgeLabel` for compact
  notification/message counts while keeping the full count available in the accessible name.

#### `Icon`

- Found in: all surfaces.
- Families: logistics truck, warning triangle, check, cloud sync, bell, search, filter, eye,
  dots, calendar, user, road/mode, chevron, flag, camera, barcode/scan, map layers.
- Variants: outline, filled status disc, small inline, marker glyph.
- Notes: use `lucide-react` and `lucide-react-native` only through shared UI wrappers.
- Implementation: web and mobile `Icon` wrappers centralize the approved logistics icon map so app
  code does not import Lucide packages directly.

#### `Panel`

- Found in: every desktop and mobile section.
- Anatomy: border, header slot, body slot, optional footer, optional action area.
- Variants: standard, raised, glass overlay, map frame, mobile card, danger workflow, success
  workflow.
- States: default, selected, loading, empty, error, disabled, stale.
- Implementation: web and mobile `Panel` now accept `stateMessage` so loading, pending, stale,
  error, and danger panels can expose accessible state copy without product-specific wrappers.
- Composition: panels may contain lists, forms, maps, charts, or workflows. Avoid card-inside-card
  unless the inner component is a repeated list item or a framed tool.

#### `SectionHeader`

- Found in: Live control tower, Open exceptions, Driver workload, Assign driver, Risk breakdown,
  Audit waterfall, Resolve exception, Proof of delivery, Stops.
- Anatomy: title, optional count badge, optional status/live dot, optional actions.
- Variants: page section, panel section, mobile section.
- States: live, stale, count changed, collapsed/expanded.
- Implementation: web and mobile `SectionHeader` now expose shared state and expanded hints so
  composed panels can represent live, stale, and changed-count contexts without owning disclosure.

#### `Badge`

- Found in: status pills, severity labels, risk dots, nav counts, notification counts, priority,
  route labels.
- Anatomy: optional icon/dot, label, tone.
- Variants: status, severity, risk, priority, count, route-code, role/team, environment.
- States: default, selected, disabled, stale, pulsing live.
- Tones: neutral, primary, info, success, warning, danger.
- Accessibility: badge text must include the meaning. Color-only dots are decorative only when
  paired with visible text.
- Layout: badge labels are atomic and must not wrap; dense tables should scroll or widen columns
  instead of splitting words inside chips.
- Implementation: web and mobile `Badge` now accept shared `state` values for selected, disabled,
  stale, and live badges; disabled/live states expose platform-appropriate accessibility hints.

#### `Avatar`

- Found in: desktop user control.
- Anatomy: initials, optional image, label, dropdown chevron.
- Variants: customer, admin, driver/local test user.
- States: menu open, unavailable, impersonating/local role.
- Implementation: web and mobile `Avatar` now expose shared unavailable and impersonating state
  labels with token-based visual treatment for local/test identity cues.

#### `CommandHint`

- Found in: search field and assign button shortcut.
- Anatomy: key group text such as `⌘ K` or a submit shortcut.
- Variants: inline input hint, button trailing hint.
- States: disabled when command unavailable.
- Implementation: web and mobile `CommandHint` now accept `disabled` and expose unavailable
  shortcut hints through `aria-disabled`/native accessibility state with muted styling.

### Layout And Data Containers

#### `MetricCard`

- Found in: customer KPI strip and admin KPI strip.
- Anatomy: icon disc, label, value, trend line, optional sparkline.
- Variants: count, percentage, throughput, danger/risk, delivered/success.
- States: loading, stale, value changed up/down, selected filter source.
- Motion: count-up on fresh load; trend arrow can slide in; changed cards can pulse border once.
- Implementation: web and mobile `MetricCard` accept shared `state` values for selected,
  loading/pending, stale, disabled, and success metrics with busy/live accessibility semantics.

#### `MetricStrip`

- Found in: customer and operations dashboards.
- Anatomy: responsive row/grid of `MetricCard`.
- Variants: four-card customer strip, six-card operations strip, mobile stacked strip.
- States: loading skeleton, empty metrics, stale data.
- Implementation: web and mobile `MetricStrip` accept shared state and state-message props so
  grouped metrics can expose loading/pending, stale, selected, disabled, and empty states.

#### `ActionCard`

- Found in: driver next action, shipment preview actions, proof/issue workflow summaries.
- Anatomy: optional icon disc, title, description, metadata, action slot.
- Variants: default summary, workflow, danger, success.
- States: available, selected/current, pending/loading, disabled, success-confirmed, stale.
- Implementation: web and mobile `ActionCard` expose shared `state` semantics for pending,
  disabled, selected, stale, and success workflow cards while product features own action wiring.

#### `DataTable`

- Found in: customer shipment list, exception queue, driver workload.
- Anatomy: table header, rows, cells, status badges, row actions, optional footer/pagination.
- Variants: full table, compact queue table, workload capacity table.
- States: selected row, hover, focus-within, loading rows, empty, error, disabled action,
  newly-updated row.
- Motion: row selection uses left rail and background fade; live-updated row can briefly highlight.
- Mobile: do not force full dense tables into native mobile. Use `List` or `RecordCard`.
- Implementation: web `DataTable` maps shared selected and disabled row contracts to ARIA and
  data attributes for accessible dense-table states.

#### `RecordList`

- Found in: recently updated list and mobile stops.
- Anatomy: rows/items, leading icon/status marker, primary label, secondary metadata, trailing
  timestamp/distance/action.
- Variants: plain list, navigable list, live-update list, stop list.
- States: active/current, completed, pending, exception, empty, loading.
- Implementation: web and mobile `RecordList` accept shared label, state, and state-message props
  with empty-state slots so recent-update lists can expose loading, stale, and empty states.

#### `Pagination`

- Found in: customer shipment table.
- Anatomy: rows-per-page select, range text, first/previous/number/next/last actions.
- Variants: desktop full, mobile compact.
- States: first page, last page, loading, disabled.
- Implementation: web and mobile `Pagination` accept shared state values so loading/pending and
  disabled pagination disables page navigation and exposes busy/disabled accessibility semantics.

### Forms And Inputs

#### `TextInput`

- Found in: shipment creation prompt in source prompt, assignment shipment field, phone field,
  ETA field, recipient name.
- Anatomy: label, control, optional leading/trailing icon, help text, validation message.
- Variants: text, datetime, phone, read-only display, command input.
- States: default, focused, filled, invalid, disabled, pending.
- Implementation: web and mobile `TextInput` now support decorative leading and trailing icon
  adornments plus pending busy/read-only semantics while keeping labels, help text, and validation
  messages as the accessibility source.

#### `Textarea`

- Found in: internal note, resolution note, customer-visible update, issue note.
- Anatomy: label, input area, optional counter/help, validation.
- Variants: compact note, operational note, customer-visible note.
- States: focused, invalid, disabled, pending submit.
- Implementation: web and mobile `TextArea` now expose a pending state that announces busy
  semantics and makes the field read-only/non-editable during submit without losing the note value.

#### `Select`

- Found in: time range, driver, customer status, issue kind, severity, confirmation type, rows per
  page.
- Anatomy: label, selected value, chevron, menu, option rows.
- Variants: inline select, form select, compact toolbar select, danger-highlighted select.
- States: open, focused, selected, invalid, disabled, loading options.
- Implementation: web and mobile `SelectField` now support decorative leading icon adornments for
  issue-kind, driver, and toolbar controls plus loading/busy option states while retaining
  label-driven accessibility.

#### `Checkbox`

- Found in: send customer update.
- Anatomy: box, check icon, label, helper text.
- States: checked, unchecked, indeterminate, focus-visible, disabled.
- Implementation: web and mobile `CheckboxField` share checked, indeterminate, confirmation, and
  disabled states; disabled fields remain accessible but non-interactive.

#### `SegmentedControl`

- Found in: customer filters, map filters, audit waterfall tabs.
- Anatomy: option buttons, selected state, optional count.
- Variants: route status, risk filter, audit visibility filter.
- States: selected, hover, focus-visible, disabled.
- Motion: selected indicator should glide between options when feasible.
- Implementation: web and mobile `SegmentedControl` share variant contracts; mobile count labels
  are now announced accessibly and variant styling differentiates risk, visibility, and map filters.

### Maps And Route Visualizations

#### `RouteMapFrame`

- Found in: customer preview map, control-tower map, admin route map, driver mobile route strip.
- Anatomy: map background, route overlay layer, marker layer, labels, toolbar, legend, controls.
- Variants: customer-preview, operations-overview, shipment-detail, mobile-route-strip.
- States: loading, no route, selected shipment, live, stale, exception, fullscreen.
- Ownership: shared UI owns frame, marker, legend, and control primitives. Product routes own
  projection, route geometry, and shipment-specific map data.
- Implementation: web `ShipmentMap` renders either product-owned SVG geometry or a MapLibre basemap
  inside shared `RouteMapFrame`, with customer preview and operations overview callers selecting
  their map variants explicitly. Mobile driver detail renders checkpoint status markers, compact
  route controls, and a native legend inside the mobile route-strip variant.

#### `RouteLine`

- Found in: all map surfaces.
- Anatomy: completed segment, active segment, exception segment, pending segment.
- Variants: single shipment, multiple shipments, mobile compressed route.
- States: normal, selected, exception, delayed, pending future.
- Motion: route can draw on initial load and animate marker movement on live update. Respect
  reduced motion.
- Implementation: route geometry remains product-owned content inside `RouteMapFrame`. Web can
  replace straight checkpoint lines with OSRM-compatible GeoJSON route geometry, while shared map
  primitives own the frame, markers, controls, legends, and states.

#### `MapMarker`

- Found in: depots, customers, checkpoints, drivers, exceptions, completed/current/pending stops.
- Anatomy: marker ring, icon or dot, status tone, optional label, optional badge.
- Variants: depot, customer, checkpoint, active driver, exception, completed, in-progress,
  pending.
- States: selected, hover/focus, pulsing live, stale, disabled.
- Accessibility: map markers need a list/table fallback or screen-reader labels because visual maps
  are not sufficient.
- Implementation: web and mobile `MapMarker` expose variant, tone, selected state, labels, and
  optional metadata for deterministic route and checkpoint map compositions.

#### `MapLegend`

- Found in: all map surfaces.
- Anatomy: marker sample and label pairs.
- Variants: customer, operations, route detail, mobile compact.
- States: hidden/collapsed on small screens, expanded, keyboard reachable.
- Implementation: web shipment maps derive a shared `MapLegend` from checkpoint, driver, and
  exception data so visual marker states have text equivalents.

#### `MapControls`

- Found in: maps.
- Anatomy: zoom in/out, current location/center, layers, fullscreen, settings.
- Variants: vertical overlay, horizontal toolbar, mobile fullscreen only.
- States: pressed, disabled, active layer.
- Implementation: web shipment maps use shared `MapControls` for zoom, recenter, and label-layer
  toggles across deterministic and MapLibre renderers.

### Charts And Analytical Visuals

#### `ChartPanel`

- Found in: status distribution, SLA risk, throughput, future telemetry.
- Anatomy: title, subtitle/caption, chart viewport, legend, empty/error/loading state, source or
  freshness metadata.
- Variants: compact, standard, wide, tall telemetry.
- States: loading, empty, error, stale, animated-in, reduced-motion static.
- Ownership: web chart wrapper in `ui-web`; native mobile equivalent only when product needs it.
- Implementation: `ShipmentMetrics` and `AdminOperationsBoard` consume `@starter/ui-web/charts`
  for status distribution, exception mix, on-time, SLA risk, and throughput chart panels.
- Interaction baseline: hover/focus overlays must use semantic theme tokens in light and dark
  modes. HTML labels, legends, center labels, and tooltips sit above rendered chart geometry in an
  isolated chart stacking context.

#### `DoughnutChart`

- Found in: status distribution and SLA risk.
- Anatomy: ring segments, center value, center label, legend rows, counts/percentages.
- Variants: status distribution, risk distribution, exception mix.
- States: loading, empty, all-zero, selected segment, hover tooltip.
- Motion: segments can sweep in once on first paint; hover should lift segment subtly.
- Implementation: product metrics use doughnut wrappers with accessible `role="img"` labels and
  stable neutral empty segments.

#### `StackedBarChart`

- Found in: throughput panel.
- Anatomy: x-axis labels, y-axis grid, stacked bars, legend metrics, tooltip.
- Variants: throughput over time, exception mix over time, telemetry item counts.
- States: loading, empty, hover focus, selected interval.
- Motion: bars reveal upward with stagger capped under `motion.duration.base`.
- Implementation: the admin operations throughput panel uses the stacked bar wrapper from the
  lazy web chart subpath; mobile keeps dense analytical charts out of native scope for now.

#### `Sparkline`

- Found in: throughput card.
- Anatomy: small line path, optional end point, hidden axis.
- Variants: rising, falling, volatile.
- States: stale, loading, trend positive/negative.
- Implementation: the admin operations throughput panel composes the shared web `Sparkline`
  wrapper with the stacked throughput chart so the mockup's tiny trend signal stays inside the
  isolated chart subpath.

#### `CapacityBar`

- Found in: driver workload.
- Anatomy: track, filled bar, percentage label.
- Variants: capacity, progress, SLA budget.
- States: zero, partial, full, over capacity, stale.
- Implementation: web and mobile `CapacityBar` remain CSS/native-view primitives and now expose
  over-capacity values with true percentage labels, capped fills, and accessible over-capacity text.

#### `TelemetryWaterfall`

- Found in: admin console audit waterfall; future `/app/telemetry`.
- Anatomy: vertical event spine, timestamp column, event marker, event label, actor/source,
  visibility, payload/action summary; telemetry variant adds horizontal timing bars.
- Variants: customer-visible timeline, internal audit waterfall, telemetry trace waterfall,
  mobile stop progression.
- States: filtered, selected event, expanded payload, empty, loading, error.
- Responsive behavior: timeline rows must switch to stacked metadata based on their own container
  width, not only the viewport, so split desktop panels and mobile screens keep readable titles,
  visibility badges, and timestamps.
- Charting note: start with a composable timeline/list component. If horizontal timing bars become
  dense or interactive, use the selected chart library instead of custom SVG math.
- Implementation: customer shipment detail and admin shipment console now render shipment events
  through shared `Timeline` inside shared `Panel` regions; product code only filters visibility and
  maps shipment event data into timeline items.

### Workflow Components

#### `CustomerShipmentPortal`

- Found in: customer mockup.
- Composes: `AppShellDesktop`, `MetricStrip`, `SegmentedControl`, `DataTable`, `RouteMapFrame`,
  `DoughnutChart`, `Button`, `Pagination`.
- Variants: desktop, mobile web, loading, empty, filtered-empty, create-pending.
- Implementation: web customer portal composes `Panel`, `SectionHeader`, `SegmentedControl`,
  `SelectField`, `DataTable`, `Pagination`, `Badge`, and `MetadataStrip`; route code owns status
  and risk filtering, paginated table state, selected shipment state, create/archive actions, and
  customer-safe projection.

#### `ShipmentPreviewPanel`

- Found in: customer mockup.
- Anatomy: shipment reference header, status badge, lane, preview/book actions, map, legend,
  optional chart below.
- Variants: customer-safe preview, no route preview, selected highest-risk route.
- States: selected, loading route, no route, booking pending, booking success.
- Implementation: preview uses shared `Panel`, `SectionHeader`, and `MetadataStrip` around the
  product-owned `ShipmentMap` so the same frame can be reused for admin, mobile, and future route
  preview variants.

#### `AdminOperationsBoard`

- Found in: operations mockup.
- Composes: `MetricStrip`, `RouteMapFrame`, `ExceptionQueue`, `DriverWorkloadBoard`,
  `AssignDriverPanel`, `DoughnutChart`, `StackedBarChart`, `RecentlyUpdatedList`.
- Variants: full desktop, mobile web stacked, filtered by status/risk, local/test seeded.
- States: live, stale, assignment pending, exception action pending.
- Implementation: `AdminOperationsBoard` composes shared `Panel`, `SectionHeader`, `SelectField`,
  `DataTable`, `RecordList`, `Badge`, `StatusDot`, `FormActions`, and chart wrappers while product
  code owns recent-update sorting, metric derivation, assignment mutation payloads, and route-map
  projection.

#### `ExceptionQueue`

- Found in: operations mockup.
- Anatomy: header, count badge, table rows, severity badge, SLA age, row action.
- Variants: compact dashboard queue, full exception list, empty no-alerts.
- States: sorted, acknowledged, resolving, disabled, SLA breach.
- Motion: new exception enters with a short highlight; count badge bumps once.
- Implementation: queue rows render through shared `DataTable` inside a `Panel`; severity, risk,
  status badges, empty state, and stable sorting are covered by the web feature tests.

#### `DriverWorkloadBoard`

- Found in: operations mockup.
- Anatomy: driver rows, status badge, active count, capacity bar, next availability, location.
- Variants: compact dashboard, expanded driver roster.
- States: available, on-route, break, unavailable, over capacity.
- Implementation: driver workload renders as a shared `DataTable` with `CapacityBar` load
  indicators; native mobile keeps driver work as list/workflow primitives rather than dense tables.

#### `AssignDriverPanel`

- Found in: operations and admin console mockups.
- Anatomy: shipment field, route summary, driver select, phone field in detail context, submit.
- Variants: dashboard quick assignment, shipment detail assignment.
- States: dirty, pending, success, disabled when no driver, validation error.
- Implementation: dashboard assignment uses shared `Panel`, `SelectField`, `DataTable`, and
  per-row `FormActions`; shipment-detail assignment keeps the same shared form primitives in the
  admin console.

#### `AdminShipmentConsole`

- Found in: admin console mockup.
- Composes: `ShipmentHeroHeader`, `RouteMapFrame`, `TelemetryWaterfall`, `RiskBreakdown`,
  `AssignDriverPanel`, `EtaStatusPanel`, `InternalNotePanel`, `ResolveExceptionPanel`,
  `PodSummaryPanel`.
- Variants: exception shipment, delayed shipment, delivered shipment, mobile web stacked.
- States: live, stale, resolving, update pending, customer update enabled.
- Implementation: `apps/web/src/features/admin-operations/AdminShipmentConsole.tsx` composes
  shared `HeroHeader`, `MetadataStrip`, `Panel`, `Timeline`, form controls, and grouped
  `FormActions`; product code still owns admin mutation wiring and route-map projection data.

#### `ShipmentHeroHeader`

- Found in: admin console and mobile driver mockup.
- Anatomy: reference code, risk/severity badges, lane, status badge, metadata strip, action menu.
- Variants: desktop admin, mobile driver, customer-safe detail.
- States: exception, delayed, in transit, delivered, archived.
- Ownership: shared UI owns generic `HeroHeader`, `MetadataStrip`, and `ActionCard` primitives;
  product routes own shipment-specific copy, badge derivation, and action wiring.
- Implementation: customer shipment detail uses `HeroHeader` with status/risk badges, a
  `MetadataStrip` summary, and grouped actions so the customer and admin detail pages share the
  same composable header anatomy.

#### `RiskBreakdown`

- Found in: admin console.
- Anatomy: status, risk, priority, reason, row actions.
- Variants: compact card, expanded risk details, customer-safe risk summary.
- States: low, medium, high, priority P1/P2/P3.
- Implementation: admin console uses shared `MetadataStrip` inside a `Panel`; risk and priority
  copy/tone derivation remains product-owned.

#### `EtaStatusPanel`

- Found in: admin console.
- Anatomy: ETA input, date icon, customer status select, visibility helper.
- Variants: editable admin, read-only customer.
- States: dirty, invalid ETA, pending, success.
- Implementation: admin console uses shared `TextInput`, `SelectField`, and `FormActions`.

#### `InternalNotePanel`

- Found in: admin console.
- Anatomy: note textarea/display, last-updated metadata, actor.
- Variants: editable, read-only audit snapshot.
- States: dirty, pending, saved, validation error.
- Implementation: admin console uses shared `TextArea` and `FormActions`; note text stays out of
  telemetry attributes.

#### `ResolveExceptionPanel`

- Found in: admin console.
- Anatomy: danger header, acknowledge button, send-customer-update checkbox, internal resolution
  note, customer-visible update field, resolve button.
- Variants: unacknowledged, acknowledged, resolving, resolved read-only.
- States: pending acknowledge, pending resolve, validation error, customer update enabled.
- Motion: acknowledge should visually move the workflow from danger-outline to resolution-ready.
- Implementation: admin console uses shared `Panel`, `TextArea`, `CheckboxField`, and
  `FormActions`; exception id and mutation payload construction remain product-owned.

#### `PodSummaryPanel`

- Found in: admin console and driver mobile.
- Anatomy: delivery status, POD required, POD received, expected delivery date; driver variant adds
  recipient and confirmation controls.
- Variants: summary, editable proof form, received proof.
- States: pending, submitted, rejected, offline queued.
- Implementation: customer detail renders the read-only POD state with shared `Panel` and
  `MetadataStrip`; mobile driver keeps the editable POD workflow in native form primitives.

#### `DriverActiveShipment`

- Found in: mobile mockup.
- Composes: `MobileAppHeader`, `MobileShipmentSummary`, `MobileRouteProgress`, `NextActionCard`,
  `StopList`, `IssueReportCard`, `ProofOfDeliveryCard`, `BottomTabBar`.
- Variants: ready, loading, no assignment, issue reported, POD submitted, offline queued.
- States: checkpoint pending, issue pending, POD pending, synced, offline.
- Implementation: `apps/mobile/src/features/driver/DriverShipmentDetail.tsx` composes
  `HeroHeader`, `RouteMapFrame`, `MapMarker`, `MapLegend`, `MapControls`, `ActionCard`,
  `WorkflowList`, `Panel`, and the driver workflow forms; mobile route shells own header/tab
  placement.

#### `NextActionCard`

- Found in: mobile mockup.
- Anatomy: action icon disc, checkpoint label, ETA/distance metadata, primary action button.
- Variants: complete checkpoint, submit proof, report issue, call dispatch.
- States: available, pending, disabled, completed.
- Motion: action completion should feel substantial: button progress, check flash, stop list update.
- Implementation: driver detail uses shared `ActionCard` for the next checkpoint action and keeps
  checkpoint mutation wiring in the product feature.

#### `StopList`

- Found in: mobile mockup.
- Anatomy: header with count, rows, status marker, stop name, ETA/completion metadata, distance,
  chevron, active rail.
- Variants: compact mobile list, desktop checkpoint list.
- States: completed, current, pending, exception, selected, delayed.
- Implementation: shared `WorkflowList`/`WorkflowStep` primitive in `@starter/ui-contracts`,
  `@starter/ui-web`, and `@starter/ui-mobile`; product routes pass stop/checkpoint data and own
  domain-specific actions.

#### `IssueReportCard`

- Found in: mobile mockup.
- Anatomy: collapsible header, kind select, severity select, note input, submit action.
- Variants: expanded, collapsed, pending, submitted.
- States: severity high/medium/low, invalid note, offline queued.
- Implementation: `IssueReportForm` is a mobile product form composed from `Panel`, `SectionHeader`,
  `SelectField`, `TextArea`, `FormActions`, and `Button`; domain validation stays in the driver
  feature.

#### `ProofOfDeliveryCard`

- Found in: mobile mockup.
- Anatomy: collapsible header, recipient field, confirmation type select, submit action.
- Variants: expanded, collapsed, pending, submitted, read-only received.
- States: invalid recipient, offline queued, success.
- Implementation: `ProofOfDeliveryForm` is a mobile product form composed from `Panel`,
  `SectionHeader`, `TextInput`, `SelectField`, `FormActions`, and `Button`; camera/photo/location
  capture remains intentionally out of v0.

## State Matrix

| State    | Required visual treatment                                          | Applies to                                            |
| -------- | ------------------------------------------------------------------ | ----------------------------------------------------- |
| Loading  | Skeleton or explicit loading state, stable dimensions.             | Panels, tables, charts, maps, workflows.              |
| Empty    | Clear title, short recovery guidance, optional action.             | Tables, queues, driver list, charts, telemetry.       |
| Error    | Recovery action and safe error message.                            | Routes, mutations, charts, maps, telemetry.           |
| Disabled | Lower contrast plus non-color affordance; no hover promise.        | Buttons, inputs, row actions, tabs.                   |
| Pending  | Spinner/progress without layout shift; prevent duplicate submit.   | Mutations and workflow buttons.                       |
| Selected | Border/glow/rail plus text state.                                  | Nav, rows, map markers, segments, chart intervals.    |
| Live     | Dot or sync icon plus label; pulse only while update is recent.    | Operations board, maps, route updates, sync status.   |
| Stale    | Timestamp and muted warning.                                       | Live data panels, telemetry, maps.                    |
| Success  | Check icon, green tone, completion copy, short celebratory motion. | Delivery, checkpoint, POD, assignment.                |
| Danger   | Icon, label, red tone, high contrast, recovery action.             | Exceptions, high-risk shipments, destructive actions. |

## Micro-Animation Guidelines

- Animate data arrival, not decoration. Good examples: metric count-up, route progress draw,
  marker move, row highlight, chart reveal, sync success, stop completion.
- Keep repeated operational motion short and interruptible. A dispatcher should never wait for UI
  flourish to triage an exception.
- Use purposeful easing: urgent danger states appear quickly; completion states can use a slightly
  softer easing.
- Prefer small spatial motion: 2-4 px lift, subtle scale, border glow, opacity fade. Avoid large
  bounces, playful overshoot, parallax, or decorative background motion.
- Every motion path needs a reduced-motion fallback that preserves state change through text,
  icon, and color.

## Accessibility Acceptance Criteria

- Every icon-only control has an accessible label and visible focus state.
- Status, severity, sync, and risk are never color-only. Pair tone with text, icon, or position.
- Mobile interactive targets are at least 44 px in both dimensions.
- Dense rows preserve keyboard navigation and visible row focus.
- Charts expose text summaries and legend values that match the visual state.
- Maps provide list/table equivalents for route markers and exception locations.
- Live updates do not steal focus. Announce only important workflow changes through polite regions.
- Motion respects reduced-motion preferences.

## Implementation Notes

- Start by expanding token contracts before replacing current visuals.
- Shared operational primitives now cover shell/navigation, panels, badges/status, metric/list
  surfaces, data tables/pagination, timelines, chart wrappers, route map frames/markers/legends/
  controls, workflow stop/checkpoint lists, hero/action summaries, and form fields/actions.
- Add new primitives before product components only when two or more product surfaces need them.
- Keep deterministic map fallbacks even when optional MapLibre/route providers are configured.
- Route-complete mockups should compose the components in this index instead of prompting each
  route from scratch.
- Component-gallery mockups should be tall and grouped by the families above: shell, primitives,
  badges, tables/lists, forms, maps, charts, timelines, workflows, states, and motion examples.
