# Shipment Pulse Mockup Coverage And Components

Status: Working inventory
Last reviewed: 2026-06-17

This document captures what the first four mockups already establish, what route mockups are still missing, and which reusable components should be decomposed before generating the rest of the set.

## Current Mockups

| File                           | Surface       | Route or screen represented        | Viewport            | Status                                                                                                                                                                      |
| ------------------------------ | ------------- | ---------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `customer-shipment-portal.png` | Web           | `/app/shipments`                   | Desktop dashboard   | Covers the customer shipment list, KPI strip, filters, selected route preview, booking action, and status chart.                                                            |
| `admin-operations-board.png`   | Web           | `/app/admin/operations`            | Desktop dashboard   | Covers the dispatcher control tower, exception queue, driver workload, assignment panel, SLA risk, live data state, and throughput.                                         |
| `admin-shipment-console.png`   | Web           | `/app/admin/shipments/$shipmentId` | Desktop dashboard   | Covers one-shipment operations controls, route/checkpoint map, audit waterfall, risk breakdown, assignment, ETA/status edits, notes, exception resolution, and POD summary. |
| `driver-active-shipment.png`   | Native mobile | `/(app)/driver/[shipmentId]`       | Portrait mobile app | Covers the driver shipment workflow, sync state, route progress, next action, stop list, issue reporting, proof of delivery, and bottom navigation.                         |

## Route Coverage Still Needed

The current set is directionally strong, but it is not route-complete. The generated route map and current route tree imply the following remaining mockups.

### Web

| Route                              | Needed variants                   | Notes                                                                                               |
| ---------------------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------- |
| `/`                                | Desktop, mobile web               | Public local-first entry. Should be an app entry screen, not a marketing landing page.              |
| `/sign-in`                         | Desktop, mobile web               | Local/test auth state and Clerk boundary state should share the same auth shell.                    |
| `/sign-up`                         | Desktop, mobile web               | Similar to sign-in, with clear demo/local expectations.                                             |
| `/app`                             | Desktop, mobile web               | Workspace-ready redirect/empty state inside protected shell.                                        |
| `/app/shipments`                   | Mobile web                        | Desktop exists; mobile web still needs responsive composition.                                      |
| `/app/shipments/$shipmentId`       | Desktop, mobile web               | Customer-safe detail route is missing entirely.                                                     |
| `/app/admin/operations`            | Mobile web                        | Desktop exists; mobile web should prove the dense board can collapse cleanly.                       |
| `/app/admin/shipments/$shipmentId` | Mobile web                        | Desktop exists; mobile web should stack console controls without losing priority.                   |
| `/app/profile`                     | Desktop, mobile web               | Safe account, internal user, build, environment, and trace viewer diagnostics.                      |
| `/app/telemetry`                   | Desktop, mobile web               | Local/test trace list and waterfall tooling.                                                        |
| `/app/dev/components`              | Desktop, mobile web, tall capture | Expected to be tall. Should show shared primitives, states, variants, and route/product components. |
| `/app/demo-access`                 | Desktop, mobile web               | Feature-flagged but real. Should show role grant choices and current roles.                         |

### Native Mobile

| Route                        | Needed variants                   | Notes                                                                                                                                                      |
| ---------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                          | Redirect/loading representation   | Can be a short splash/redirect state if kept in the set.                                                                                                   |
| `/(auth)/sign-in`            | Portrait mobile app               | Local/test sign-in and Clerk boundary treatment.                                                                                                           |
| `/(auth)/sign-up`            | Portrait mobile app               | Companion to sign-in.                                                                                                                                      |
| `/(app)/home`                | Portrait mobile app               | Driver-focused home summary.                                                                                                                               |
| `/(app)/driver`              | Portrait mobile app               | Driver assigned-shipment list.                                                                                                                             |
| `/(app)/driver/[shipmentId]` | Additional states                 | Main ready state exists; still needs loading, empty/error, pending action, issue submitted, and POD submitted variants if the set includes state coverage. |
| `/(app)/profile`             | Portrait mobile app               | Local user switcher and safe diagnostics.                                                                                                                  |
| `/(app)/dev/components`      | Portrait mobile app, tall capture | Expected to be tall. Should mirror primitives and field-workflow controls.                                                                                 |
| `/(app)/demo`                | Portrait mobile app               | Feature-flagged demo role choices.                                                                                                                         |

### Cross-Route States

These are not separate routes, but they should be planned because they affect feedback quality:

- protected-route access denied
- generic route unavailable
- loading, empty, and recoverable error states
- local/test component-gallery unavailable state
- demo-access disabled state
- pending mutation states for assignment, exception resolution, checkpoint completion, issue report, and POD submission

## Component Decomposition From The First Four Mockups

### Shell And Navigation

- Desktop top app bar with brand, search, notification badge, help icon, avatar, role/team switcher, and action cluster.
- Desktop side navigation with icon, label, active state, notification count, and collapsed affordance.
- Mobile app header with menu, brand, sync status, notification badge, and route status.
- Mobile bottom navigation with active tab, badge, central scan action, and overflow tab.
- Environment/live indicators: `Live data`, `Synced`, last updated, and online/offline variants.

### Metrics And Summary Cards

- KPI cards with icon disc, label, value, trend, and severity tone.
- Risk count cards: active, in transit, at risk, open exceptions, delivered, on-time performance, throughput.
- Compact shipment header summary with reference, lane, status/risk pills, carrier, equipment, ETA, and last update.
- Mobile shipment summary card optimized for field scanning.

### Route And Map System

- Large control-tower map with multiple shipments, route lines, labels, exception markers, driver markers, checkpoint markers, depot/customer markers, zoom/layer controls, legend, and fullscreen action.
- One-shipment route map with checkpoint status labels, current exception point, progress line, and status legend.
- Customer route preview map with selected shipment header and booking/preview actions.
- Mobile route strip/map with completed, current, pending, exception, and remaining-route states.

### Tables, Queues, And Lists

- Customer shipment table with reference, lane, status, ETA, risk, row action, selected row, pagination, and rows-per-page control.
- Open exception queue with shipment, exception type, severity, SLA age, and row action.
- Driver workload table with status, active load, capacity bar, next availability, and location.
- Recently updated list with timestamp and live-status dot.
- Mobile stop list with completed/current/pending markers, distance, ETA, chevron action, and progress count.

### Filters, Controls, And Actions

- Segmented filters for shipment status and risk.
- Toolbar controls for filter, time range, refresh, map legend, fullscreen, and row actions.
- Primary and secondary action buttons, including icon-text buttons.
- Select/dropdown controls for driver, status, severity, confirmation type, and time range.
- Text inputs and textareas for shipment creation, internal notes, issue notes, customer-visible updates, recipient name, and ETA.
- Checkbox/toggle for sending a customer update.

### Operational Forms And Workflows

- Create/book shipment workflow.
- Driver assignment workflow.
- ETA and customer status update workflow.
- Internal note workflow.
- Exception acknowledgement and resolution workflow.
- Driver checkpoint completion workflow.
- Driver issue report workflow.
- Proof-of-delivery workflow.

### Timelines And Audit

- Customer-visible shipment timeline.
- Internal audit waterfall with event type, timestamp, actor/source, visibility, and status marker.
- Mixed event timeline with tabs or filters for all, customer-visible, and internal events.
- Stop progression timeline for mobile and desktop route contexts.

### Charts And Visual Summaries

- Status distribution doughnut chart with legend and counts.
- SLA risk doughnut chart with severity breakdown.
- Throughput stacked bar chart with scanned, delivered, and exception-opened segments.
- Tiny throughput sparkline.
- Driver capacity progress bars.

### Feedback, State, And Accessibility Requirements

- All status meaning must be available through text plus icon/position, not color alone.
- Loading, empty, error, disabled, selected, focus-visible, hover, active, and pending states must be specified before implementation.
- Touch targets for mobile controls should remain at least 44 px.
- Long shipment references, route lanes, names, trace IDs, and notes need truncation or wrapping behavior.
- Dense operator tables need stable row height and aligned numeric/status columns.

## Recommended Next Work

1. Convert this decomposition into a component checklist with canonical names and required variants.
2. Decide which components belong in shared primitives, product web components, product mobile components, and mockup-only composition.
3. Use the component checklist to create the tall web and mobile component-gallery mockups.
4. Generate route-complete mockups by composing those canonical components instead of letting each prompt invent new UI structure.
5. Add desktop/mobile-web/native route coverage only after the component vocabulary is stable.

## Open Decisions

- Whether future route-complete mockups should be deterministic HTML/CSS exports, image-generation prompts, or a hybrid.
- Whether cross-route state variants should be included as separate image files or grouped inside component-gallery captures.
- Whether the existing four PNGs remain the art-direction reference or get replaced by deterministic component-composed screens after decomposition.
