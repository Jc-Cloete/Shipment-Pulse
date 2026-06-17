# Architecture

Status: Shipment Pulse checkpoint 11 route migration
Last reviewed: 2026-06-17

## Purpose

This repository is becoming Shipment Pulse: a local-first logistics control-tower demo for shipment visibility, exception management, driver updates, and trace-first operational debugging. The active product spec is `docs/product-specs/shipment-pulse.md`.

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

The repository has moved from the starter-template demo into the Shipment Pulse implementation baseline. The retained template infrastructure is the monorepo control plane, strict TypeScript/package boundaries, Convex auth/bootstrap, deterministic local auth, parity checks, local operational telemetry tooling, hooks, split CI, generated env examples, customization, guided provisioning plans, and safe local lifecycle commands.

Shipment Pulse implementation is at checkpoint 11. The active product surface now owns the Convex logistics schema/API, customer and admin web routes, driver mobile companion, shared shipment contracts, local/test role fixtures, route maps, parity docs, and shipment-only telemetry snapshots. The previous demo slice has been removed from code and docs so the remaining checkpoint can focus on end-to-end journey verification.

Telemetry uses `tools/telemetry-collector` for local SQLite ingestion and hosts the trace viewer inside the web app at `/app/telemetry` for local/test only. A separate trace viewer app remains a possible specialization if the viewer grows beyond the baseline.

Provisioning is intentionally separate from startup. `./scripts/start` remains local-first, while `./scripts/provision` produces target-specific Clerk, Convex, Vercel, EAS, and GitHub action plans and records only sanitized local state under `.local/generated/`.
