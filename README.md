# Shipment Pulse

Shipment Pulse is a local-first logistics control-tower demo built with Convex, Clerk, React, and Expo. The product spec lives at `docs/product-specs/shipment-pulse.md`, and implementation work is tracked under `docs/exec-plans/active/`.

## Quickstart

```bash
./scripts/start
```

This starts the local development loop: deterministic local auth, the local telemetry collector, Convex local backend, seed data, the Vite web app at `http://127.0.0.1:5173`, the local/test trace viewer at `http://127.0.0.1:5173/app/telemetry`, and the Expo dev-client server at `http://localhost:8081`.

Cloud setup is opt-in through `./scripts/provision`; local development does not require cloud accounts.

## Core Stack

- Node LTS, pnpm, Turborepo, mise
- TypeScript with strict compiler settings
- Convex backend
- Clerk auth
- Vite React web app
- Expo mobile app with development builds
- In-house shared tokens and UI contracts
- Local SQLite telemetry collector and web trace viewer

## Commands

```bash
./scripts/doctor
./scripts/status
./scripts/verify
./scripts/start
./scripts/customize --dry-run
./scripts/provision --target staging --dry-run
./scripts/seed --help
./scripts/reset-local --help
./scripts/stop --help
```

## Documentation

- `AGENTS.md` is the agent entrypoint.
- `ARCHITECTURE.md` maps system boundaries.
- `docs/` is the source of truth for product behavior, standards, and operations.

## License

Apache-2.0
