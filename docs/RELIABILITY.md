# Reliability

Status: Shipment Pulse checkpoint 12 trace-first demo journey
Last reviewed: 2026-06-17

Reliability depends on typed config, deterministic local setup, explicit environments, and trace-first debugging.

## Deterministic Local Seed

`convex/internal/seed.ts` provides idempotent demo seed data. It can seed local/test by
default, staging when `PUBLIC_DEMO_MODE=true`, and production only when both
`PUBLIC_DEMO_MODE=true` and `ALLOW_DEMO_SEED=true` are set on the Convex deployment:

- `test-customer`
- `test-admin`
- `test-driver`
- `Northstar Retail Demo` customer organization
- `Shipment Pulse Dispatch` internal organization
- role memberships for the customer, admin, and driver identities
- four logistics shipments across four fictional lanes
- sixteen route checkpoints with deterministic coordinates
- one open high-severity exception
- one proof-of-delivery receipt

The seed function refuses to run outside `APP_ENV=local`, `APP_ENV=test`, explicit
staging demo mode, and explicit production demo-seed mode. Remote seed commands require
operator confirmation flags and verify the target Convex deployment env before mutating data:

```bash
./scripts/seed --target staging --allow-remote-demo-seed
./scripts/seed --target production --allow-remote-demo-seed --confirm-production-demo-seed
```

If the Convex staging deployment is not literally referenced as `staging`, pass the real
deployment name explicitly or set the matching environment variable:

```bash
./scripts/seed --target staging --deployment loyal-cheetah-0 --allow-remote-demo-seed
CONVEX_STAGING_DEPLOYMENT=loyal-cheetah-0 ./scripts/seed --target staging --allow-remote-demo-seed
```

The same explicit form is available for production when a local checkout is not linked to
the default production deployment:

```bash
./scripts/seed --target production --deployment unique-swan-357 --allow-remote-demo-seed --confirm-production-demo-seed
CONVEX_PRODUCTION_DEPLOYMENT=unique-swan-357 ./scripts/seed --target production --allow-remote-demo-seed --confirm-production-demo-seed
```

The staging command refuses to run unless Convex reports `APP_ENV=staging` and
`PUBLIC_DEMO_MODE=true`. The production command refuses to run unless Convex reports
`APP_ENV=production`, `PUBLIC_DEMO_MODE=true`, and `ALLOW_DEMO_SEED=true`.

`./scripts/reset-local` remains local/test-only and must never accept staging or production
targets.

## Reset Expectations

Local backend state is disposable. Use guarded lifecycle commands before deleting state manually:

```bash
./scripts/stop
./scripts/reset-local --yes
./scripts/start
./scripts/seed
```

`./scripts/reset-local` refuses staging/production targets and requires `--yes` before deletion. It may remove:

- `.convex/`
- `.local/telemetry/`
- `.local/generated/`
- `.local/generated/mobile-prebuild-check/`

After reset, `./scripts/start` should recreate local auth state, Convex local deployment state, and deterministic Shipment Pulse seed rows. Re-running the seed must not duplicate users, organizations, memberships, shipments, checkpoints, exceptions, proof-of-delivery rows, or seed events.

If `.env.local` becomes stale, removing it manually is safe because Convex local startup can recreate it.

`./scripts/seed` runs the idempotent Convex seed mutation. Local/test runs record sanitized
seed status in `.local/generated/local-services.json`; remote runs rely on Convex deployment
env and do not write local service state.

`./scripts/stop` uses repo-managed PID metadata and the named tmux sessions only. It must not kill unrelated user processes.

## Feedback Loop

Use fast focused commands while editing:

- `mise exec -- pnpm vitest run convex`
- `mise exec -- pnpm --filter @starter/telemetry test`
- `mise exec -- pnpm --filter @starter/telemetry-collector test`
- `mise exec -- pnpm vitest run tools/cli/src/checks/schema-summary.test.ts`
- `mise exec -- pnpm --filter @starter/mobile test`
- `./scripts/status --json`

Run `./scripts/verify` before committing any backend or documentation change.

## Trace-First Shipment Journey

The Shipment Pulse demo journey should be debugged from the local trace viewer before adding ad hoc logs:

1. customer creates or views a shipment
2. admin assigns a driver
3. driver completes a checkpoint or reports an exception
4. admin acknowledges and resolves the exception
5. driver submits proof of delivery
6. customer sees delivered state

Telemetry for that journey must use typed shipment builders and `shipment.state` snapshots. The local collector accepts shipment snapshots, stores them as `shipment.state`, and must preserve only safe operational fields.

The Checkpoint 12 Playwright journey codifies this path in `apps/web/e2e/shipments.spec.ts`:

- customer creates a shipment
- admin assigns Maya Driver
- driver completes the next checkpoint and reports a safe traffic-delay exception
- admin acknowledges and resolves the exception with a customer-visible update
- driver submits proof of delivery for Casey Receiver
- customer sees delivered state, no active risk, and the proof-of-delivery summary
- trace viewer shows the delivered `shipment.state` snapshot for the same shipment ID

This scenario should be the first browser smoke after `./scripts/start --fresh` because it proves the local Convex bootstrap, cross-role workflow, and telemetry evidence chain together.

## Derived Shipment State

Convex model helpers own deterministic operational state. Current derived rules cover:

- high risk when a high-severity exception is open
- medium or high risk for missed checkpoints depending on delay age
- medium risk when the delivery window is approaching and the shipment is not delivered
- no active risk when a delivered shipment has proof of delivery
- exception counts by status and severity
- active driver assignment workload

Do not add machine-learning or fake-AI risk scoring in v0. Derived state must stay explainable from shipment, checkpoint, exception, and proof-of-delivery rows.

## Local Service Hygiene

Long-running local services started by `./scripts/start` write logs and PIDs under `.local/`. Prefer `./scripts/status` before starting new processes. If a PID is stale, verify the port first and then restart through `./scripts/start`.

`./scripts/start` is responsible for local Convex lifecycle setup. It selects an existing local deployment when possible, initializes an anonymous local deployment when local state is absent, restarts owned Convex listeners on fresh runs, then configures `APP_ENV`, `LOCAL_AUTH_ISSUER`, and `LOCAL_AUTH_JWKS_URL` against the responding backend. `./scripts/status` reads either `CONVEX_URL`/`CONVEX_SITE_URL` or `EXPO_PUBLIC_CONVEX_URL`/`EXPO_PUBLIC_CONVEX_SITE_URL` from `.env.local` when reporting local state.

When `tmux` is available, the startup script owns exactly these sessions:

- `shipment-pulse-local-auth`
- `shipment-pulse-telemetry`
- `shipment-pulse-convex`
- `shipment-pulse-web`
- `shipment-pulse-mobile`

Agent hygiene rules:

- Do not create unnamed tmux sessions for baseline services.
- Do not attach to a service session and leave an interactive command half-entered.
- Do not kill unrelated tmux sessions.
- If a service session is stale, rerun `./scripts/start`; the script recreates only the owned session whose service is not responding.
- Use `.local/logs/` for service output before inspecting tmux panes.

Fixed local ports:

- web: `5173`
- local trace viewer: `5173/app/telemetry`
- mobile Expo dev-client: `8081`
- local-auth: `4522`
- telemetry collector: `4510`
- Convex: `3210`
- Convex site: `3211`

LAN mode exposes web, the integrated trace viewer route, Expo, local-auth, and the telemetry collector to the local network and records a LAN Convex client URL when one can be derived from local Convex state. Use `./scripts/start --lan`, then read URLs from command output or `./scripts/status`. Treat LAN mode as trusted-network-only exposure.

## Trace-First Debugging

Local/test telemetry is intentionally low-volume, high-cardinality, and correlated by `traceId` and `sessionId`. Use `/app/telemetry` to inspect the user's journey as a timeline/waterfall before adding ad hoc logs.

Telemetry events must include typed operation names, route/screen labels, safe attributes, and safe snapshots only. Raw customer names, raw addresses, recipient contact details, proof-of-delivery media, auth tokens, Clerk values, cookies, passwords, and unrestricted app state are not allowed.
