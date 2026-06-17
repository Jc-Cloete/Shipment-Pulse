# Backend

Status: Phase 7 web, mobile, and telemetry integrated backend
Last reviewed: 2026-06-15

Convex is the canonical backend for schema, queries, mutations, authorization checks, and live updates.

## Module Layout

- `convex/schema.ts` defines persisted tables and indexes.
- `convex/auth.config.ts` configures trusted JWT providers through `convex/env.ts`.
- `convex/env.ts` is the only Convex backend module allowed to read raw process env.
- `convex/users.ts` exposes current-user bootstrap APIs.
- `convex/projects.ts` exposes the seed vertical slice project APIs.
- `convex/model/` contains reusable backend model helpers and ownership checks.
- `convex/validators/` contains Convex argument validators and normalization helpers.
- `convex/internal/seed.ts` contains local/test-only deterministic seed data.
- `convex/_generated/` is committed generated Convex API/type output. Generated JavaScript is allowed only in this directory.

## Data Model

The current schema has two tables:

- `users`: internal user identity rows keyed by external auth provider and subject.
- `projects`: user-owned project rows for the seed product slice.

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
- Active project lists use `projects.by_owner_status_updatedAt`.
- Project ownership checks fetch by ID and compare `ownerUserId`.
- Project removal is archive-only. Do not hard-delete user content in baseline flows.

## Local Backend Loop

`./scripts/start` starts the deterministic local auth issuer, starts the telemetry collector, selects the Convex local deployment, applies local Convex auth env, starts the Convex dev loop, seeds deterministic users/projects, starts the web app, starts the Expo dev-client server, and writes sanitized state to `.local/generated/local-services.json`.

When `tmux` is available, persistent services run in named sessions:

- `agent-starter-local-auth`
- `agent-starter-telemetry`
- `agent-starter-convex`
- `agent-starter-web`
- `agent-starter-mobile`

`./scripts/status` reports local auth, telemetry collector, Convex URL, seed state, web URL, trace viewer URL, mobile URL, LAN state, and fixed local ports without printing secrets.

## Future Backend Patterns

Background jobs, webhooks, scheduled work, file storage, and multi-tenant specialization are future patterns. Keep the base backend simple until a product slice needs one of those capabilities.
