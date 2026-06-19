# Backend

Status: Shipment Pulse checkpoint 11 logistics API baseline
Last reviewed: 2026-06-17

Convex is the canonical backend for schema, queries, mutations, authorization checks, and live updates.

## Module Layout

- `convex/schema.ts` defines persisted tables and indexes.
- `convex/auth.config.ts` configures trusted JWT providers through `convex/env.ts`.
- `convex/env.ts` is the only Convex backend module allowed to read raw process env.
- `convex/users.ts` exposes current-user bootstrap APIs and demo-role membership helpers.
- `convex/shipments.ts` exposes the Shipment Pulse public query and mutation API.
- `convex/model/shipments.ts` contains Shipment Pulse authorization checks, assignment helpers, checkpoint helpers, and deterministic operational-state derivation.
- `convex/validators/` contains Convex argument validators and normalization helpers.
- `convex/internal/seed.ts` contains local/test-only deterministic seed data.
- `convex/_generated/` is committed generated Convex API/type output. Generated JavaScript is allowed only in this directory.

## Data Model

The current schema has the Shipment Pulse logistics tables:

- `users`: internal user identity rows keyed by external auth provider and subject.
- `organizations`: customer and internal/demo organizations.
- `memberships`: user-to-organization relationships with `customer`, `admin`, and `driver` roles.
- `shipments`: shipment metadata, ownership, assigned driver, status, priority, ETA, risk level, and risk reason.
- `shipmentCheckpoints`: planned and completed route checkpoints with deterministic coordinates.
- `shipmentEvents`: customer-visible and internal operational event rows.
- `shipmentExceptions`: exception queue rows with kind, severity, status, reporter, assigned admin, and resolution fields.
- `proofsOfDelivery`: demo-safe proof-of-delivery receipt metadata.

Domain tables must reference internal Convex user IDs, not Clerk IDs, local test IDs, email addresses, or other provider identifiers. Provider IDs stay at the auth boundary and map through `users.by_external_auth`.

The generated table/index summary is committed at `docs/generated/schema-summary.md`. `./scripts/verify` fails if it drifts from `convex/schema.ts`.

## Schema Evolution Playbook

1. Change `convex/schema.ts` first.
2. Add or update validators in `convex/validators/`.
3. Update model helpers in `convex/model/` before exposing query or mutation behavior.
4. Regenerate Convex API output with `pnpm convex codegen --typecheck disable` when local deployment env is present, or through `./scripts/start` / `pnpm convex dev --once --typecheck disable --tail-logs disable` when the local Convex deployment must also be started.
5. Add focused `convex-test` coverage for ownership, signed-out behavior, and index-backed access paths.
6. Run `./scripts/verify` and update generated docs only through the schema summary generator.

## Access Patterns

- Users are looked up through `users.by_external_auth`.
- Customer shipment lists resolve a `customer` membership and return non-archived shipment summaries
  owned by that organization. Each summary includes ordered checkpoint route-preview data from
  `shipmentCheckpoints`; frontend routes must not synthesize preview geometry from origin and
  destination names.
- Admin shipment operations require an `admin` membership and return shipment summaries with the same
  ordered checkpoint route-preview data. Admins can assign drivers, acknowledge/resolve exceptions,
  adjust ETAs/status, and write internal notes.
- Seed route geometries identify deterministic demo checkpoint paths and must not be treated as
  authoritative road-following geometry by frontend detail maps. Provider-backed route geometries
  remain authoritative when present.
- Driver shipment actions require a `driver` membership and the shipment `assignedDriverUserId` to match the internal driver user ID.
- Shipment checkpoint completion writes a checkpoint update, shipment status update, and customer/internal event.
- Public detail projections return shipment, checkpoints, customer-safe events, exceptions, and proof-of-delivery state.
- Deterministic derived state currently covers shipment risk level/reason, exception counts, and driver workload.

## Public Shipment API

Customer-facing functions:

- `shipments.customerList`
- `shipments.customerGet`
- `shipments.create`
- `shipments.archiveOrCancel`
- `shipments.updateMetadata`

Admin operations functions:

- `shipments.adminOperations`
- `shipments.adminGet`
- `shipments.assignDriver`
- `shipments.acknowledgeException`
- `shipments.resolveException`
- `shipments.addInternalNote`
- `shipments.adjustEtaAndCustomerStatus`

Driver functions:

- `shipments.driverToday`
- `shipments.driverGet`
- `shipments.completeCheckpoint`
- `shipments.reportException`
- `shipments.submitProofOfDelivery`

Every public shipment handler calls `requireCurrentUser(ctx)` and then delegates to a model helper that enforces the required role or assignment.

## Demo Role Access

Demo mode is controlled by `PUBLIC_DEMO_MODE` through `convex/env.ts`; it defaults on outside production and defaults off in production. When enabled, `users.assignDemoRoles` lets the currently authenticated Clerk or local/test user select exactly `customer`, `admin`, `driver`, or all demo memberships. The mutation creates or reuses the `Northstar Retail Demo` customer organization and `Shipment Pulse Dispatch` internal organization, deletes omitted demo memberships for that user, then writes ordinary membership rows for the selected roles. Shipment APIs are unchanged and continue to enforce their normal membership and driver-assignment checks.

`users.prepareMobileDriverDemo` is the mobile demo bootstrap path. It requires demo mode, creates or updates the authenticated user, preserves any existing demo roles while ensuring `driver`, and prepares assigned driver shipments for that exact user. It clones active seeded `test-driver` shipments when seed data is present and creates a fallback mobile demo route when seed data is unavailable, so `shipments.driverToday` has field work after sign-in without weakening driver-assignment authorization.

The web protected app shell may call `users.assignDemoRoles` automatically for signed-in real Clerk
accounts with no demo roles when demo mode is enabled. This is onboarding only: it creates ordinary
demo memberships before route content renders and does not bypass any shipment query or mutation
authorization checks.

`users.currentDemoAccess` returns the current user's demo roles for web and mobile demo access screens. This is demo onboarding only; production tenant onboarding should use a separate reviewed admin path before real customer data is introduced.

## Deterministic Seed Scenario

`convex/internal/seed.ts` creates a fictional, screenshot-safe demo scenario. It is available
for local/test by default, staging when `PUBLIC_DEMO_MODE=true`, and production only when
the deployment also sets `ALLOW_DEMO_SEED=true`:

- customer organization: `Northstar Retail Demo`
- internal organization: `Shipment Pulse Dispatch`
- memberships for `test-customer`, `test-admin`, and `test-driver`
- 50 South Africa-focused demo shipments spanning Western Cape, Eastern Cape, KwaZulu-Natal,
  Gauteng, Free State, North West, Mpumalanga, Limpopo, and Northern Cape lanes
- varied operational states across draft, booked, assigned, in-transit, delayed, exception, and
  delivered shipments
- 9 active exception scenarios and 8 delivered shipments with proof of delivery
- seed-backed origin and destination place objects, ordered checkpoints, route distance/duration
  metadata, and `shipmentRouteGeometries` rows for every seeded route

Before reseeding, the seed mutation removes stale `SP-DEMO-*` shipment graphs that are no longer in
the current deterministic set or do not satisfy the geo-backed route contract. It then upserts the
current 50 compatible routes idempotently.

## Local Backend Loop

`./scripts/start` starts the deterministic local auth issuer, starts the telemetry collector, selects the Convex local deployment, applies local Convex auth env, starts the Convex dev loop, seeds deterministic local/test data, starts the web app, starts the Expo dev-client server, and writes sanitized state to `.local/generated/local-services.json`.

When `tmux` is available, persistent services run in named sessions:

- `shipment-pulse-local-auth`
- `shipment-pulse-telemetry`
- `shipment-pulse-convex`
- `shipment-pulse-web`
- `shipment-pulse-mobile`

`./scripts/status` reports local auth, telemetry collector, Convex URL, seed state, web URL, trace viewer URL, mobile URL, LAN state, and fixed local ports without printing secrets.

## Future Backend Patterns

Background jobs, webhooks, scheduled work, file storage, and multi-tenant specialization are future patterns. Keep the base backend simple until a product slice needs one of those capabilities.
