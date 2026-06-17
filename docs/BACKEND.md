# Backend

Status: Shipment Pulse checkpoint 3 backend model baseline
Last reviewed: 2026-06-17

Convex is the canonical backend for schema, queries, mutations, authorization checks, and live updates.

## Module Layout

- `convex/schema.ts` defines persisted tables and indexes.
- `convex/auth.config.ts` configures trusted JWT providers through `convex/env.ts`.
- `convex/env.ts` is the only Convex backend module allowed to read raw process env.
- `convex/users.ts` exposes current-user bootstrap APIs.
- `convex/projects.ts` exposes the seed vertical slice project APIs.
- `convex/model/shipments.ts` contains Shipment Pulse authorization checks, assignment helpers, checkpoint helpers, and deterministic operational-state derivation.
- `convex/validators/` contains Convex argument validators and normalization helpers.
- `convex/internal/seed.ts` contains local/test-only deterministic seed data.
- `convex/_generated/` is committed generated Convex API/type output. Generated JavaScript is allowed only in this directory.

## Data Model

The current schema has the Shipment Pulse logistics tables plus the transitional seed `projects` table:

- `users`: internal user identity rows keyed by external auth provider and subject.
- `organizations`: customer and internal/demo organizations.
- `memberships`: user-to-organization relationships with `customer`, `admin`, and `driver` roles.
- `shipments`: shipment metadata, ownership, assigned driver, status, priority, ETA, risk level, and risk reason.
- `shipmentCheckpoints`: planned and completed route checkpoints with deterministic coordinates.
- `shipmentEvents`: customer-visible and internal operational event rows.
- `shipmentExceptions`: exception queue rows with kind, severity, status, reporter, assigned admin, and resolution fields.
- `proofsOfDelivery`: demo-safe proof-of-delivery receipt metadata.
- `projects`: temporary seed slice table retained until the route/API migration checkpoints remove it.

Domain tables must reference internal Convex user IDs, not Clerk IDs, local test IDs, email addresses, or other provider identifiers. Provider IDs stay at the auth boundary and map through `users.by_external_auth`.

The generated table/index summary is committed at `docs/generated/schema-summary.md`. `./scripts/verify` fails if it drifts from `convex/schema.ts`.

## Schema Evolution Playbook

1. Change `convex/schema.ts` first.
2. Add or update validators in `convex/validators/`.
3. Update model helpers in `convex/model/` before exposing query or mutation behavior.
4. Regenerate Convex API output with `pnpm convex dev --once --typecheck disable --tail-logs disable` or through `./scripts/start`.
5. Add focused `convex-test` coverage for ownership, signed-out behavior, and index-backed access paths.
6. Run `./scripts/verify` and update generated docs only through the schema summary generator.

## Access Patterns

- Users are looked up through `users.by_external_auth`.
- Customer shipment lists use `shipments.by_owner_status_updatedAt` after resolving a `customer` membership.
- Admin shipment operations require an `admin` membership and can assign drivers or write operational events.
- Driver shipment actions require the shipment `assignedDriverUserId` to match the internal driver user ID.
- Shipment checkpoint completion writes a checkpoint update, shipment status update, and customer/internal event.
- Deterministic derived state currently covers shipment risk level/reason, exception counts, and driver workload. Public query projections will expose those through the Shipment Pulse API checkpoint.
- The seed `projects` access pattern remains only as transitional starter behavior until removed by the migration cleanup checkpoint.

## Local Backend Loop

`./scripts/start` starts the deterministic local auth issuer, starts the telemetry collector, selects the Convex local deployment, applies local Convex auth env, starts the Convex dev loop, seeds deterministic local/test data, starts the web app, starts the Expo dev-client server, and writes sanitized state to `.local/generated/local-services.json`.

When `tmux` is available, persistent services run in named sessions:

- `agent-starter-local-auth`
- `agent-starter-telemetry`
- `agent-starter-convex`
- `agent-starter-web`
- `agent-starter-mobile`

`./scripts/status` reports local auth, telemetry collector, Convex URL, seed state, web URL, trace viewer URL, mobile URL, LAN state, and fixed local ports without printing secrets.

## Future Backend Patterns

Background jobs, webhooks, scheduled work, file storage, and multi-tenant specialization are future patterns. Keep the base backend simple until a product slice needs one of those capabilities.
