# Staging Web Backend Auth Deployment Design

Status: Approved for implementation
Date: 2026-06-18

## Purpose

Bring up the first Shipment Pulse staging environment for the web app and backend/auth boundary. Mobile/EAS staging is intentionally out of scope for this pass and should be handled after the web, Convex, Clerk, and Vercel path is verified.

## Current Context

The repo contract maps `main` to staging/preview and `prod` to production. The current local branch is `main`, ahead of `origin/main`, with unrelated uncommitted changes from another active session. Deployment work must use the current `main` commit as its source of truth and must not stage or rely on unrelated dirty files.

`./scripts/provision --target staging --dry-run --json` already describes a provider plan. For this pass, use the Clerk, Convex, Vercel, and GitHub-secret portions only. EAS steps remain deferred.

## Scope

In scope:

- Clerk staging application for web sign-in/sign-up.
- Convex staging deployment with Clerk JWT verification.
- Vercel staging/preview deployment of `apps/web`.
- Provider-side environment configuration for web/backend/auth.
- Staging demo-role access enabled through `PUBLIC_DEMO_MODE=true`.
- Live smoke verification of Clerk auth, Convex connectivity, and shipment screens.

Out of scope:

- EAS/mobile staging builds.
- Production deployment or `prod` branch promotion.
- Public-release hardening beyond the existing default verification gate.
- Committing provider IDs, real env files, `.vercel/`, `.convex/`, traces, logs, screenshots, or local generated state.

## Architecture

The staging deployment has three runtime services:

- Clerk owns real user authentication and issues JWTs.
- Convex owns the logistics backend, verifies Clerk JWTs, and stores seeded demo data.
- Vercel serves the web app from `apps/web/dist` and exposes only public runtime config to the client bundle.

The web app talks to Convex through `PUBLIC_CONVEX_URL` and uses Clerk through `PUBLIC_CLERK_PUBLISHABLE_KEY`. Convex validates Clerk tokens using `CLERK_JWT_ISSUER_DOMAIN` and `CLERK_JWT_APPLICATION_ID`. `CLERK_SECRET_KEY` stays server/provider-side only where needed for Vercel or CI integrations.

## Provider Flow

1. Run the repo verification gate before provider mutation when practical.
2. Verify CLI auth for Clerk-adjacent manual dashboard work, Convex, Vercel, and GitHub.
3. Create or verify the Clerk staging app.
4. Enable the Clerk JWT template named `convex`.
5. Create or link the Convex staging deployment.
6. Configure Convex env with `APP_ENV=staging`, `CLERK_JWT_ISSUER_DOMAIN`, and `CLERK_JWT_APPLICATION_ID`.
7. Deploy Convex functions to staging.
8. Seed staging demo data only through the repo seed function and only against the selected staging deployment.
9. Link Vercel to the web project without committing `.vercel/`.
10. Set Vercel preview env values for `APP_ENV=staging`, `PUBLIC_CONVEX_URL`, `PUBLIC_CLERK_PUBLISHABLE_KEY`, `PUBLIC_TELEMETRY_COLLECTOR_URL`, and `PUBLIC_DEMO_MODE=true`.
11. Deploy the web app from the current local `main` commit or trigger Vercel from pushed `main`, choosing the path that avoids mixing in unrelated dirty work.
12. Record only sanitized status in ignored local state if the tooling does so automatically.

## Environment Values

Required staging values:

- `APP_ENV=staging`
- `PUBLIC_CONVEX_URL`
- `PUBLIC_CLERK_PUBLISHABLE_KEY`
- `PUBLIC_TELEMETRY_COLLECTOR_URL`
- `PUBLIC_DEMO_MODE=true`
- `CLERK_SECRET_KEY`
- `CLERK_JWT_ISSUER_DOMAIN`
- `CLERK_JWT_APPLICATION_ID=convex`
- `VERCEL_PROJECT_ID`
- `VERCEL_ORG_ID`

Optional staging values:

- `PUBLIC_MAP_STYLE_URL`
- `PUBLIC_MAP_LIGHT_STYLE_URL`
- `PUBLIC_MAP_DARK_STYLE_URL`
- `PUBLIC_ROUTE_GEOMETRY_URL`
- `GIT_SHA`
- `BUILD_TIME`

Secrets and provider IDs must stay in provider secret stores, CLI-managed ignored state, or ignored local env files. They must not be committed to docs or source.

## Verification

Local verification:

- `./scripts/provision --target staging --dry-run --json`
- `./scripts/verify`

Provider verification:

- Convex staging function spec or deployment status succeeds.
- Vercel build succeeds using the root `vercel.json` contract.
- The deployed web URL loads without local/test-only routes.

Live smoke verification:

- Clerk sign-in/sign-up renders for staging.
- A signed-in user can select demo access when `PUBLIC_DEMO_MODE=true`.
- Customer shipment list/detail routes load Convex-backed data.
- Admin operations route loads Convex-backed data for an admin demo role.
- Access-denied fallback renders for a role mismatch while Convex remains the enforcement layer.

## Risks

- The current checkout has unrelated dirty files from another session. Mitigation: stage only deployment docs or provider state that is explicitly in scope, and deploy from the current `main` commit rather than dirty working-tree files.
- First-time provider setup may require dashboard interaction for Clerk JWT templates and provider project creation. Mitigation: use CLI commands where available and ask for user action only when a provider requires browser approval or account ownership.
- Staging telemetry is required by config but production observability is not in scope. Mitigation: use the configured staging telemetry adapter or an explicit placeholder endpoint acceptable for staging validation.
