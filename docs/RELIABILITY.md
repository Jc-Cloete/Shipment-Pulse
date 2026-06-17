# Reliability

Status: Phase 8 local reliability baseline
Last reviewed: 2026-06-15

Reliability depends on typed config, deterministic local setup, explicit environments, and trace-first debugging.

## Deterministic Local Seed

`convex/internal/seed.ts` provides idempotent local/test seed data:

- test user A
- test user B
- one active project owned by test user A
- one archived project owned by test user A
- no projects owned by test user B

The seed function refuses to run outside `APP_ENV=local` and `APP_ENV=test`.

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

After reset, `./scripts/start` should recreate local auth state, Convex local deployment state, and deterministic seed rows.

If `.env.local` becomes stale, removing it manually is safe because Convex local startup can recreate it.

`./scripts/seed` runs the idempotent local/test Convex seed mutation and records sanitized seed status in `.local/generated/local-services.json`.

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

## Local Service Hygiene

Long-running local services started by `./scripts/start` write logs and PIDs under `.local/`. Prefer `./scripts/status` before starting new processes. If a PID is stale, verify the port first and then restart through `./scripts/start`.

When `tmux` is available, the startup script owns exactly these sessions:

- `agent-starter-local-auth`
- `agent-starter-telemetry`
- `agent-starter-convex`
- `agent-starter-web`
- `agent-starter-mobile`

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

Telemetry events must include typed operation names, route/screen labels, safe attributes, and safe snapshots only. Raw project names, auth tokens, Clerk values, cookies, passwords, and unrestricted app state are not allowed.
