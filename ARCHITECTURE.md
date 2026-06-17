# Architecture

Status: Phase 8 guided provisioning baseline
Last reviewed: 2026-06-15

## Purpose

This repository is a public, local-first, agent-first starter template for web and mobile products.

## Current Boundaries

```txt
apps/web              Vite React web app
apps/mobile           Expo app for development builds
convex/               canonical backend
packages/core         pure TypeScript primitives
packages/domain       product/domain schemas and logic
packages/env          typed configuration access
packages/tokens       design tokens
packages/ui-contracts shared UI contracts
packages/ui-web       web UI implementation
packages/ui-mobile    React Native UI implementation
packages/telemetry    typed telemetry contracts
packages/feature-flags typed feature flags
packages/dev-only     local/test-only helpers
packages/test         test-only helpers and factories
tools/cli             repository command control plane
tools/local-auth      deterministic local/test JWT issuer
tools/telemetry-collector local/test SQLite telemetry collector
```

## Current Phase

Phases 1-8 are implemented. The repository has the monorepo control plane, shared TypeScript foundation, Convex backend with deterministic local auth, web and mobile `projects` vertical slices, parity checks for the shared route/control surface, local operational telemetry tooling, local hooks, split CI, Vercel repository config, public-release safety checks, generated env examples, project customization, guided cloud provisioning plans, and safe local lifecycle commands.

Telemetry uses `tools/telemetry-collector` for local SQLite ingestion and hosts the trace viewer inside the web app at `/app/telemetry` for local/test only. A separate trace viewer app remains a possible specialization if the viewer grows beyond the baseline.

Provisioning is intentionally separate from startup. `./scripts/start` remains local-first, while `./scripts/provision` produces target-specific Clerk, Convex, Vercel, EAS, and GitHub action plans and records only sanitized local state under `.local/generated/`.
