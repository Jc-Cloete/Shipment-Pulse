# Deployment

Status: Phase 8 guided deployment baseline
Last reviewed: 2026-06-15

`main` maps to staging and `prod` maps to production. Public v0 is local-first.

Cloud provisioning is opt-in. `./scripts/start` does not require cloud accounts. Use `./scripts/provision` when a clone needs real Clerk, Convex, Vercel, EAS, or GitHub provider setup:

```bash
./scripts/provision --target cloud-dev --dry-run --json
./scripts/provision --target staging --dry-run
./scripts/provision --target production --yes
```

Targets are `local`, `cloud-dev`, `staging`, `production`, and `all`. Dry-run mode prints checks, create/link actions, manual Clerk dashboard steps, env destinations, and verification actions without mutating provider or local state. Non-dry-run guided mode records sanitized state in `.local/generated/provisioning-state.json`.

The root `vercel.json` is repo-safe and deploys only `apps/web`:

- install: `pnpm install --frozen-lockfile`
- build: `pnpm --filter @starter/web build`
- output: `apps/web/dist`

Vercel project IDs, org IDs, env values, and `.vercel/` state must not be committed. `main` maps to staging/preview behavior and `prod` maps to production once provisioning links the project.

The mobile app includes EAS profile configuration for development, staging, and production. EAS local builds remain available through `eas build --local`; EAS cloud credentials and release-build account readiness are guided manual confirmations. The local telemetry collector and integrated trace viewer are development/test tooling and are not production observability infrastructure; `/app/telemetry` is registered only in local/test route trees.

`./scripts/customize` is separate from provisioning. It handles project identity such as display name, package scope, web title, mobile scheme, native bundle IDs, Vercel project name, Convex project name, and Clerk app labels.
