# Deployment

Status: Shipment Pulse Clerk deployment readiness
Last reviewed: 2026-06-18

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
- routing: all web paths rewrite to `/index.html` so TanStack Router deep links work on
  Vercel static deployments

Vercel project IDs, org IDs, env values, and `.vercel/` state must not be committed. `main` maps to staging/preview behavior and `prod` maps to production once provisioning links the project.

## Deployed Auth Smoke

App-shell, auth-provider, profile, and protected-route changes require a real-environment smoke after
deployment. Sign in through Clerk on the target deployment, then open `/app/shipments` and
`/app/profile`. Authenticated pages must render product/profile content, not an unauthenticated
fallback, route-unavailable state, or `useLocalAuth must be used within LocalAuthProvider` runtime
error.

Deterministic local Playwright and static route checks are not enough for this boundary because local
tests run under `LocalAuthProvider`, while staging and production run under Clerk.

The mobile app includes EAS profile configuration for development, staging, and production. EAS local builds remain available through `eas build --local`; EAS cloud credentials and release-build account readiness are guided manual confirmations. The local telemetry collector and integrated trace viewer are development/test tooling and are not production observability infrastructure; `/app/telemetry` is registered only in local/test route trees.

## Clerk Mobile Requirements

Staging and production mobile builds use `@clerk/expo` with Clerk native components. Those builds require:

- `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` and `EXPO_PUBLIC_CONVEX_URL` in the EAS target.
- `CLERK_JWT_ISSUER_DOMAIN` and `CLERK_JWT_APPLICATION_ID` in the Convex target.
- Native API enabled for the Clerk application.
- A Clerk native application entry for iOS using `com.shipmentpulse.mobile` and the Apple Team ID.
- A Clerk native application entry for Android using `com.shipmentpulse.mobile`.
- Mobile SSO redirect allowlist entries for the bundle/package callback URLs before OAuth is enabled.

`PUBLIC_DEMO_MODE=true` should be set for staging/demo environments where signed-in users may assign themselves demo roles. Leave it unset or set it to `false` for production unless the production deployment is intentionally acting as a public demo. Production demo seeding also requires `ALLOW_DEMO_SEED=true` on the Convex deployment plus the CLI confirmation flags.
