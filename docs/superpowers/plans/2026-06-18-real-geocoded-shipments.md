# Real Geocoded Shipments Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build real geocoded shipment creation and truthful route rendering, then deploy and validate it in staging and production.

**Architecture:** Web owns provider calls for public geocoding and routing, Convex owns persistence and authorization, and map components render only established route geometry or explicit unavailable states. The provider boundary is Photon-compatible for autocomplete and OSRM-compatible for routes.

**Tech Stack:** React, React Hook Form, Zod, Convex, MapLibre, Photon-compatible geocoding, OSRM-compatible routing, Vitest, Testing Library.

---

## File Map

- `packages/domain/src/shipments.ts`: shared place and route payload schemas.
- `convex/schema.ts`: shipment route metadata and stored route geometry table.
- `convex/validators/shipments.ts`: Convex validators for selected places and route plans.
- `convex/model/shipments.ts`: create mutation persistence and route checkpoint insertion.
- `apps/web/src/config/env.ts`: geocoding provider config.
- `apps/web/src/features/shipments/address-geocoding.ts`: Photon result parsing and search.
- `apps/web/src/features/shipments/shipment-route-establishment.ts`: OSRM route fetch, parsing, and checkpoint sampling.
- `apps/web/src/features/shipments/AddressAutocomplete.tsx`: accessible address autocomplete control.
- `apps/web/src/features/shipments/ShipmentForm.tsx`: origin/destination selection, route establishment preview, and submit payload.
- `apps/web/src/features/shipments/ShipmentMap.tsx`: no synthetic route fallback when route is unavailable.
- `apps/web/src/routes/app/shipments/index.tsx`: create payload adapter and telemetry.
- `apps/web/src/routes/app/shipments/detail.tsx`, `apps/web/src/routes/app/admin/shipments/detail.tsx`: pass route status/geometry to maps.
- `docs/CONFIGURATION.md`, `docs/FRONTEND.md`, `docs/BACKEND.md`, `docs/RELIABILITY.md`: provider and no-fake-route contract.

## Tasks

- [ ] Add failing tests for geocoding parsing and provider config.
- [ ] Add failing tests for OSRM route establishment and route checkpoint sampling.
- [ ] Add failing map tests that prove no route line is rendered without established geometry.
- [ ] Add failing form tests that typed text without selected provider places cannot submit.
- [ ] Add failing Convex tests for established and unavailable route persistence.
- [ ] Implement shared place/route schemas and web env config.
- [ ] Implement Photon-compatible geocoding search.
- [ ] Implement OSRM-compatible route establishment.
- [ ] Implement address autocomplete and route-aware shipment form.
- [ ] Implement Convex route metadata, stored geometry, and checkpoint persistence.
- [ ] Wire route status and route geometry through web adapters and maps.
- [ ] Update docs and generated env artifacts.
- [ ] Run focused tests, full unit suite, typecheck, and fast verify.
- [ ] Commit, push `main` and `staging`, deploy Convex/Vercel to staging and production, set geocoding envs, seed, and validate live data.
