# Shipment Pulse Mockups - Iteration 1

Generated with the built-in image generation tool on 2026-06-17.

These image files are checked-in design artifacts:

- `customer-shipment-portal.png`
- `admin-operations-board.png`
- `admin-shipment-console.png`
- `driver-active-shipment.png`

Working inventory:

- `coverage-and-components.md`
- `component-index.md`

## Screen Selection

The four selected screens are the highest interaction-density surfaces in the current demo path:

1. Customer shipment portal: create, filter, preview, and inspect shipment risk.
2. Admin operations board: live control-tower map, exception triage, driver workload, and assignment.
3. Admin shipment console: resolve exceptions, adjust ETA/status, assign drivers, and add notes.
4. Driver active shipment: complete checkpoints, report issues, and submit proof of delivery.

## Direction

Common direction across the set:

- Dark logistics control-tower UI, not a marketing page.
- Dense but readable operational hierarchy.
- Map and route state are first-class product surfaces.
- Status is never color-only: pair severity with labels, icons, or position.
- Large touch targets on mobile; compact operator tables on desktop.
- Avoid decorative blobs, generic stock imagery, fake AI, and nested-card clutter.

## Prompts

### Customer Shipment Portal

Use case: ui-mockup
Asset type: high-fidelity desktop web app screen mockup for Shipment Pulse, saved as iteration 1 concept.
Primary request: Design the customer shipment portal page for a logistics control-tower SaaS demo. This is an actual app screen, not a landing page.
Screen: /app/shipments, customer role.
Style/medium: premium dark cloud-platform dashboard, IBM Plex Sans feel, restrained depth, 8px grid, dense but readable operational UI, subtle glass panels, crisp table rows, professional logistics SaaS.
Composition/framing: 16:10 desktop screenshot, 1440px app layout feel, top navigation with Shipment Pulse brand, left-aligned page title, metric strip, main two-column workspace.
Required UI: metric strip for Active, In transit, At risk, Delivered this week; create shipment panel with origin, destination, delivery window, priority, contact reference; segmented status/risk filters; shipment list/table with reference code, lane, status badge, ETA, risk, actions; selected shipment route map preview with seeded route line, depot/customer/checkpoint markers, active driver marker, exception marker; small status distribution chart.
Text: Shipment Pulse, Customer shipments, Create shipment, Active, In transit, At risk, Delivered this week, Cape Town -> Stellenbosch, SP-1048, Preview, Book shipment.

### Admin Operations Board

Use case: ui-mockup
Asset type: high-fidelity desktop web app screen mockup for Shipment Pulse, iteration 1.
Primary request: Design the admin operations board, the visual centerpiece of a logistics control-tower SaaS demo. This is an actual dispatcher workspace, not a marketing page.
Screen: /app/admin/operations, admin dispatcher role.
Style/medium: premium dark cloud-platform dashboard, dense operational layout, IBM Plex Sans feel, modular 8px grid, subtle glass surfaces, sharp status badges, professional logistics command center.
Composition/framing: 16:10 desktop screenshot, 1440px app layout feel, persistent left navigation, top bar with search/notifications/user, page title Operations board. Use a three-zone layout: top KPI/risk summary strip, large control-tower map, right-side live exception queue, lower driver workload and assignment panels.
Required UI: control-tower route map with multiple active shipments, route lines, depot/customer/checkpoint markers, active driver markers, exception markers; live exception queue ordered by severity and SLA age; assignment panel with driver dropdown and assign buttons; SLA risk chart; throughput/on-time summary; driver workload mini-board with capacity bars; recently updated shipment pulse indicator.
Text: Shipment Pulse, Operations board, Live control tower, Open exceptions, Assign driver, Maya Driver, SLA risk, Driver workload, Resolve, Acknowledge, SP-1046, Temperature alert.

### Admin Shipment Console

Use case: ui-mockup
Asset type: high-fidelity desktop web app screen mockup for Shipment Pulse, iteration 1.
Primary request: Design the admin shipment console for managing one logistics shipment with full internal operational controls.
Screen: /app/admin/shipments/$shipmentId, admin dispatcher role.
Style/medium: premium dark cloud-platform dashboard, dense but calm operations console, IBM Plex Sans feel, modular 8px grid, subtle glass panels, crisp forms, visible focus/selected states.
Composition/framing: 16:10 desktop app screenshot, persistent left navigation and top bar. Header shows shipment reference and lane. Main layout: left wide column with route map and audit waterfall; right control column with risk breakdown, assignment, ETA/customer status, internal note, and resolve exception panels.
Required UI: route map with checkpoint statuses and exception marker; audit waterfall combining customer-visible and internal events with labels; risk breakdown showing status, risk, priority and reason; driver assignment select; internal note textarea; ETA input and status select; resolve exception workflow with Acknowledge, resolution note, Send customer update checkbox, customer-visible update field, Resolve exception button; proof-of-delivery state summary.
Text: Shipment Pulse, Admin shipment console, SP-1046, Port Elizabeth -> East London, Risk breakdown, Audit waterfall, Assignment, ETA and customer status, Internal note, Resolve exception, Acknowledge exception, Send customer update, Temperature alert.

### Driver Active Shipment

Use case: ui-mockup
Asset type: high-fidelity mobile app screen mockup for Shipment Pulse, iteration 1.
Primary request: Design the driver active shipment screen for a logistics field-operator mobile companion. This is a real mobile app screen, not a phone marketing render.
Screen: mobile driver shipment detail, driver role.
Style/medium: premium dark operational mobile UI, field-friendly, large touch targets, clear hierarchy, IBM Plex Sans feel, high contrast, restrained logistics map styling, practical Expo/React Native app aesthetic.
Composition/framing: 9:16 portrait mobile screenshot, edge-to-edge app UI without device bezel. Header with Shipment Pulse and compact route status. Top summary card, route/stop progress, next action, issue reporting, and proof-of-delivery controls. Use large 44px+ controls and thumb-friendly spacing.
Required UI: reference code and lane; ETA/risk/status badges; mini route map or route strip with checkpoints; Next action panel with one primary button to complete checkpoint; stop list with completed/current/pending states; report issue form collapsed or compact with kind/severity/note and button; proof of delivery panel with recipient field and confirmation type; offline/sync indicator; action success/loading affordance.
Text: Shipment Pulse, SP-1046, Port Elizabeth -> East London, Next action, Complete checkpoint, Report issue, Proof of delivery, Recipient name, Submit proof, Synced, Temperature alert.
