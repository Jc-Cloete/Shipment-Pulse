# Real Map Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a MapLibre-backed web shipment map that keeps the current Shipment Pulse map shell, overlays, and accessible fallback, while remaining deterministic when no map style URL is configured.

**Architecture:** The existing `ShipmentMap` remains the product boundary. Web config exposes an optional public MapLibre style URL; when present, `ShipmentMap` renders a MapLibre canvas with GeoJSON route, checkpoint, exception, and driver layers, otherwise it uses the existing SVG renderer. Route geometry is accepted as typed data so later OSRM/Valhalla/Mapbox direction providers can feed realistic paths without replacing the component.

**Tech Stack:** React, Vite, strict TypeScript, MapLibre GL JS, existing `@starter/ui-web` route map primitives, Vitest/Testing Library.

---

### Task 1: Typed Map Provider Config

**Files:**

- Modify: `packages/env/src/env-matrix.ts`
- Modify: `packages/env/src/env-examples.test.ts`
- Modify: `apps/web/src/config/env.ts`
- Create: `apps/web/src/config/env.test.ts`
- Regenerate: `.env.example`, `apps/web/.env.example`, `apps/mobile/.env.example`, `convex/.env.example`, `docs/generated/env-contract.md`

- [ ] **Step 1: Write failing config tests**

Add `apps/web/src/config/env.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { readWebPublicConfigFromImportMeta } from "./env.js";

describe("readWebPublicConfigFromImportMeta", () => {
  it("defaults maps to the deterministic renderer when no style URL is configured", () => {
    expect(readWebPublicConfigFromImportMeta({}).mapProvider).toEqual({
      kind: "deterministic",
    });
  });

  it("enables MapLibre when a public map style URL is configured", () => {
    expect(
      readWebPublicConfigFromImportMeta({
        VITE_PUBLIC_MAP_STYLE_URL: "https://maps.example.invalid/style.json",
      }).mapProvider,
    ).toEqual({
      kind: "maplibre",
      styleUrl: "https://maps.example.invalid/style.json",
    });
  });
});
```

Run: `mise exec -- pnpm --filter @starter/web test -- env`

Expected: fail because `mapProvider` is not defined.

- [ ] **Step 2: Add env matrix coverage**

Add `PUBLIC_MAP_STYLE_URL` to `packages/env/src/env-matrix.ts` as an optional public web/vercel variable with `optional-url` validation and fake example `https://maps.example.invalid/style.json`.

Update `packages/env/src/env-examples.test.ts` expected matrix order to include `PUBLIC_MAP_STYLE_URL` after `PUBLIC_TELEMETRY_COLLECTOR_URL`.

- [ ] **Step 3: Implement web config boundary**

Update `apps/web/src/config/env.ts` with:

```ts
export type WebMapProviderConfig =
  | { readonly kind: "deterministic" }
  | { readonly kind: "maplibre"; readonly styleUrl: string };
```

Add `readonly mapProvider: WebMapProviderConfig;` to `WebPublicConfig` and derive it from `VITE_PUBLIC_MAP_STYLE_URL`.

- [ ] **Step 4: Regenerate env docs/examples**

Run the existing generator expression from `tools/cli/src/checks/generated-docs.ts` and write outputs to the expected files.

- [ ] **Step 5: Verify task**

Run:

```bash
mise exec -- pnpm --filter @starter/env test
mise exec -- pnpm --filter @starter/web test -- env
```

Expected: both pass.

### Task 2: Map Data Contract

**Files:**

- Create: `apps/web/src/features/shipments/shipment-map-data.ts`
- Create: `apps/web/src/features/shipments/shipment-map-data.test.ts`
- Modify: `apps/web/src/features/shipments/shipment-types.ts`

- [ ] **Step 1: Write failing map data tests**

Test that route geometry is preferred over checkpoint-to-checkpoint lines, checkpoint/exception/driver features are emitted as GeoJSON-like feature collections, and bounds cover every coordinate.

Run: `mise exec -- pnpm --filter @starter/web test -- shipment-map-data`

Expected: fail because the helper file does not exist.

- [ ] **Step 2: Implement helpers**

Create helpers that convert `ShipmentCoordinate`, checkpoints, exception markers, active driver, and optional `routeGeometry` into plain GeoJSON-compatible feature collections and `[west, south, east, north]` bounds.

- [ ] **Step 3: Verify task**

Run: `mise exec -- pnpm --filter @starter/web test -- shipment-map-data`

Expected: pass.

### Task 3: MapLibre Renderer With Deterministic Fallback

**Files:**

- Add dependency: `maplibre-gl` in `apps/web/package.json`
- Create: `apps/web/src/features/shipments/ShipmentMapLibre.tsx`
- Modify: `apps/web/src/features/shipments/ShipmentMap.tsx`
- Modify: `apps/web/src/features/shipments/shipment-components.module.css`
- Modify: `apps/web/src/features/shipments/ShipmentMap.test.tsx`

- [ ] **Step 1: Write failing renderer tests**

Extend `ShipmentMap.test.tsx` with one test that passes `mapProvider={{ kind: "maplibre", styleUrl: "https://maps.example.invalid/style.json" }}` and expects a `region` or `img` labelled `Real shipment basemap`.

Run: `mise exec -- pnpm --filter @starter/web test -- ShipmentMap`

Expected: fail because the MapLibre branch does not exist.

- [ ] **Step 2: Install MapLibre**

Run: `mise exec -- pnpm --filter @starter/web add maplibre-gl@5.24.0`

- [ ] **Step 3: Implement renderer branch**

Add `ShipmentMapLibre` using dynamic `import("maplibre-gl")`, the configured style URL, GeoJSON sources/layers, and cleanup on unmount. `ShipmentMap` chooses MapLibre only when configured and falls back to the existing SVG when no provider is configured or the provider errors before load.

- [ ] **Step 4: Verify task**

Run:

```bash
mise exec -- pnpm --filter @starter/web test -- ShipmentMap
mise exec -- pnpm --filter @starter/web typecheck
```

Expected: both pass.

### Task 4: Documentation And Full Verification

**Files:**

- Modify: `docs/CONFIGURATION.md`
- Modify: `docs/DEPENDENCIES.md`
- Modify: `docs/FRONTEND.md`
- Modify: `docs/product-specs/shipment-pulse.md`

- [ ] **Step 1: Update docs**

Document that MapLibre is optional and enabled through `PUBLIC_MAP_STYLE_URL`, that route overlays remain product-owned GeoJSON, that no provider keys are committed, and that native mobile remains on deterministic route-strip primitives until fullscreen mobile map scope is accepted.

- [ ] **Step 2: Verify**

Run:

```bash
./scripts/verify
./scripts/status
```

Expected: verification passes and the running local/LAN stack remains healthy.

- [ ] **Step 3: Commit focused changes**

Stage only map integration, docs, generated env files, package files, and tests. Leave unrelated `.gitignore` edits unstaged.
