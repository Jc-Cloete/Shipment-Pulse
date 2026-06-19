# Shipment Pulse

Status: Draft demo product spec
Last reviewed: 2026-06-17

Shipment Pulse is a logistics control-tower demo for showing high-signal product output in a realistic logistics workflow. The product combines a customer shipment portal, an admin operations portal, a Convex backend, and a driver/field-operator mobile companion.

The demo should feel operational, visual, and live. It should not feel like a generic CRUD sample with logistics labels.

## Product Goal

Build a compact shipment visibility and exception-management SaaS slice that demonstrates:

- live shipment updates from driver mobile to customer/admin web screens
- basic shipment CRUD and assignment workflows
- role-aware customer, admin, and driver experiences
- visual route/status/risk surfaces that are useful to logistics operators
- typed end-to-end data flow across Convex, web, mobile, and shared domain packages
- trace-first telemetry for understanding a shipment/user journey

## Target Audience

Primary audience: a logistics-sector employer reviewing this repository as a work sample.

The demo should communicate that the implementation can support real operational products: shipment status visibility, exception handling, driver workflows, live updates, typed backend rules, and practical observability.

## Product Shape

### Web App: Four Primary Pages

The web app should expose exactly four primary product pages for the demo baseline. Supporting auth/profile/local tooling routes can remain from the template, but the portfolio-facing experience centers on these four pages.

1. Customer shipment portal
   - Route: `/app/shipments`
   - Audience: customer users
   - Purpose: track active shipments, create a shipment, and understand current delivery risk.

2. Customer shipment detail
   - Route: `/app/shipments/$shipmentId`
   - Audience: customer users
   - Purpose: inspect one shipment's route, checkpoints, status timeline, ETA, exception state, and proof-of-delivery state.

3. Admin operations board
   - Route: `/app/admin/operations`
   - Audience: dispatch/admin users
   - Purpose: monitor all active shipments, prioritize exceptions, assign drivers, and watch SLA risk move live.

4. Admin shipment console
   - Route: `/app/admin/shipments/$shipmentId`
   - Audience: dispatch/admin users
   - Purpose: manage one shipment with internal audit context, exception resolution, assignment, notes, and customer-visible status controls.

### Mobile App: Driver Companion

Mobile is scoped to drivers and field operators only.

The mobile app should support:

- today's assigned shipments
- shipment stop detail
- checkpoint completion
- issue/exception reporting
- proof-of-delivery capture using demo-safe fields
- immediate live reflection in customer/admin web views

Mobile should not include customer shipment tracking in the baseline. That would blur the story and increase scope.

## Visual Direction

Shipment Pulse should be visually richer than the seed app while staying credible for logistics operations.

Recommended baseline visual modules:

- route map panel with seeded coordinates, route line, depot/customer/checkpoint markers, active driver marker, and status badges
- SLA/risk summary strip with delayed, at-risk, on-time, and exception counts
- exception queue with severity, age, route lane, assigned driver, and next action
- shipment timeline/waterfall showing customer events, admin actions, driver updates, and system-derived risk changes
- compact graphs for exception mix, on-time rate, and active shipments by status

The default web map uses a deterministic local renderer with seeded coordinates so the demo works
without API keys, network tile dependencies, or privacy surprises. Web and mobile driver maps can
also render a real MapLibre basemap when a public map style URL is configured, including separate
light and dark styles so dark-mode operators do not get a bright basemap. When persisted Convex
route geometry or `PUBLIC_ROUTE_GEOMETRY_URL` provides an OSRM-compatible route, the route line
follows roads instead of drawing straight checkpoint-to-checkpoint segments. Customer-created
shipments require selected provider-backed origin and destination places when
`PUBLIC_GEOCODING_URL` is configured. If geocoding or routing cannot establish a real route, the UI
must show route unavailable instead of fabricating a path. Seeded or mobile-demo route points are
not authoritative road geometry; mobile must fetch full route geometry from the configured route
provider before drawing them as a final route line. Shipment overlays remain product-owned GeoJSON
data: route line, checkpoints, driver position, and exception markers.

Exception and operational-event overlays should remain precise point markers tied to a checkpoint,
driver position, or reported coordinate. Do not encode exceptions as an averaged route gradient.

Graphs should be lightweight and purposeful. CSS/SVG charts are acceptable for v0 when they are easier to keep fast, deterministic, and dependency-light.

## Roles And Permissions

Use Clerk identities at the auth boundary and internal Convex user IDs for persisted relationships.

Baseline roles:

- customer: can create and view shipments owned by their organization; cannot see internal notes or other customers
- admin: can view and manage all shipments, exceptions, assignments, and internal notes
- driver: can view assigned shipments and submit checkpoint, issue, and proof-of-delivery updates from mobile

Local/test auth should seed deterministic users for each role:

- customer user
- admin/dispatcher user
- driver user

Authorization must be enforced in Convex model helpers, not only in the UI.

## Core Data Model

The baseline domain uses logistics-specific domain objects.

Suggested Convex tables:

- `organizations`
  - customer and internal/demo organizations
  - display name and type

- `memberships`
  - user to organization mapping
  - role: `customer`, `admin`, or `driver`

- `shipments`
  - owner organization
  - reference code
  - origin and destination names
  - lane label
  - status
  - priority
  - planned pickup/delivery windows
  - current ETA
  - assigned driver
  - risk score and risk reason
  - archived flag/status

- `shipmentCheckpoints`
  - shipment ID
  - sequence
  - label
  - planned time
  - completed time
  - coordinates for demo route rendering
  - status

- `shipmentEvents`
  - shipment ID
  - actor user ID when available
  - event kind
  - customer-visible message
  - internal message when needed
  - timestamp

- `shipmentExceptions`
  - shipment ID
  - kind
  - severity
  - status: `open`, `acknowledged`, `resolved`
  - assigned admin
  - reported by driver/admin/system
  - safe description

- `proofsOfDelivery`
  - shipment ID
  - recipient name
  - received timestamp
  - driver user ID
  - demo-safe signature/photo confirmation metadata

Status values should be centralized in `packages/domain` and reused everywhere:

- `draft`
- `booked`
- `assigned`
- `in_transit`
- `delayed`
- `exception`
- `delivered`
- `archived`

Exception kinds should also be shared:

- `traffic_delay`
- `address_issue`
- `customer_unavailable`
- `customs_hold`
- `temperature_alert`
- `vehicle_issue`
- `proof_of_delivery_issue`

## Customer Shipment Portal

The customer portal should make shipment state understandable at a glance.

Required behavior:

- show active shipments for the customer's organization
- create a new shipment with origin, destination, delivery window, priority, and contact reference
- filter by status and risk
- highlight delayed and exception shipments
- show live updates when driver/admin changes arrive
- link to customer shipment detail

Visual components:

- metric strip: active, in transit, at risk, delivered this week
- small status distribution chart
- shipment list/table with risk badge, lane, ETA, and status
- compact map preview for the selected or highest-risk shipment

## Customer Shipment Detail

The detail page should show the customer's safe version of operational truth.

Required behavior:

- show route map with checkpoints and active driver position derived from latest checkpoint state
- show delivery window, current ETA, status, and risk reason
- show customer-visible event timeline
- show exception state when customer-visible
- show proof-of-delivery details after delivery
- allow archive/cancel only while shipment is in a safe pre-transit state

Internal admin notes, driver-only details, and raw telemetry must not appear here.

## Admin Operations Board

The admin board is the visual centerpiece of the demo.

Required behavior:

- show all active shipments across seeded organizations
- show live exception queue ordered by severity, age, and SLA risk
- assign or reassign drivers
- acknowledge exceptions
- resolve exceptions with an internal note and optional customer-visible update
- surface recently updated shipments without refresh
- link to admin shipment console

Visual components:

- control-tower map with active shipments and exception markers
- exception queue
- SLA risk chart
- throughput/on-time summary
- driver workload mini-board

The board should demonstrate Convex live queries clearly: a mobile driver update should move a shipment, update counters, and adjust exception/risk UI while the admin page is open.

## Admin Shipment Console

The admin console should expose full operational context for one shipment.

Required behavior:

- view and edit shipment metadata
- view internal and customer-visible timeline
- assign/reassign driver
- create, acknowledge, and resolve exceptions
- add internal notes
- adjust ETA and customer-visible status
- inspect proof-of-delivery state

Visual components:

- route map
- audit/event waterfall
- risk breakdown
- exception resolution panel
- assignment panel

## Driver Mobile Companion

The mobile flow should be optimized for field use.

Required behavior:

- list today's assigned shipments
- open shipment stop/detail
- mark arrival, pickup, checkpoint complete, and delivery complete
- report issue with kind, severity, and safe note
- submit proof of delivery with recipient name and demo-safe signature/photo confirmation
- show pending/loading/error states for every mutation
- immediately update customer/admin web screens through Convex

Mobile should favor large touch targets, clear current/next action, and minimal data entry.

## Live Data And Derived State

Convex should own derived operational state.

Required derived state:

- shipment risk score
- risk reason
- customer-visible status
- current checkpoint
- latest event timestamp
- exception counts by status/severity
- driver assignment workload

Risk scoring can be deterministic and simple:

- high severity open exception: high risk
- missed planned checkpoint: medium/high risk depending on delay
- delivery window within a short threshold and not delivered: medium risk
- delivered with proof-of-delivery: no active risk

Do not introduce machine learning or fake AI in v0. Deterministic scoring is more credible.

## Telemetry

Telemetry should demonstrate Shipment Pulse's trace-first operational model.

Add typed telemetry events for:

- shipment list viewed
- shipment detail viewed
- shipment created
- shipment updated
- driver assignment changed
- checkpoint completed
- exception reported
- exception acknowledged
- exception resolved
- proof of delivery submitted

Safe snapshots should include shipment ID/reference, status, exception count, risk level, and route/checkpoint counts. They must not include raw customer contact details, raw notes, private addresses beyond seeded demo labels, or proof-of-delivery image/signature payloads.

The local trace viewer should be able to show a useful journey:

1. customer creates shipment
2. admin assigns driver
3. driver reports exception
4. admin resolves exception
5. driver submits proof of delivery
6. customer sees delivered state

## Seed Scenario

Seed deterministic logistics data so the demo looks alive immediately.

Required seed data:

- one healthy in-transit shipment
- one delayed shipment with missed checkpoint
- one shipment with open high-severity exception
- one recently delivered shipment with proof-of-delivery
- one admin user
- one customer user
- one driver user
- at least two route lanes with believable checkpoint names

Seeded names should be clearly fictional and safe for public screenshots.

## Testing And Acceptance

Acceptance criteria:

- Convex tests cover role access, ownership, status transitions, assignments, exception resolution, and proof-of-delivery submission
- web component tests cover customer/admin route components in loading, empty, error, and populated states
- mobile component tests cover driver list, detail, issue report, and proof-of-delivery states
- Playwright covers customer create/detail and admin exception resolution
- Maestro covers driver checkpoint update and issue report
- Lighthouse remains 100 for the built web preview
- web loading boundary checks continue to pass
- source-policy, telemetry-policy, and generated schema docs remain current

## Out Of Scope For V0

- real carrier integrations
- private map provider keys
- geocoding
- route optimization
- billing
- customer mobile tracking
- push notifications
- document upload storage
- marketplace/carrier bidding
- multi-region deployment specialization

These are valid future extensions, but they should not dilute the demo baseline.

## Public Case Study Page

The public web app exposes `/docs` as the first case-study surface. It is available without sign-in
and should read as a portfolio documentation page, not a direct pitch to a specific company or
private contact.

The page should make these boundaries clear:

- the 8-10 hour hands-on window applies to the Shipment Pulse product layer, not the personal
  rapid-development template underneath it
- the template is a work-in-progress free-time experiment that Shipment Pulse field-tested
- the demo is not static mockup data: it has backend state, role boundaries, live product routes,
  driver mobile workflows, route behavior, telemetry, and verification around it
- exact scale claims require separate load/provider evidence, so public copy should frame scale as
  production-shaped architecture and operational next work rather than a benchmark

## Portfolio Demo Script

Recommended demo path:

1. Open customer shipment portal and show live shipment risk summary.
2. Create a shipment and show it appear in the customer list.
3. Switch to admin operations board and assign the shipment to the seeded driver.
4. Use mobile driver companion to complete a checkpoint and report an exception.
5. Watch the admin board update live, then resolve the exception.
6. Submit proof of delivery from mobile.
7. Return to customer shipment detail and show delivered state, proof-of-delivery summary, and timeline.
8. Open local trace viewer to show the correlated operational journey.

The goal is to show credible product thinking, live stack strengths, and disciplined engineering practices in a tight, understandable flow.
