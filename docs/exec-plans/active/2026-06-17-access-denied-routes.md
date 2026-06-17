# Access Denied Routes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace raw protected-route authorization errors with Shipment Pulse access-denied surfaces that let the user go back on web and mobile.

**Architecture:** Protected web app routes already run under a shared TanStack Router app route. Add a route error component at that boundary, classify known Convex auth/role errors, and render a product-safe fallback with a `Go back` button plus a stable shipments fallback link. Protected mobile routes run under `ProtectedShell`; wrap authenticated shell children in a React Native error boundary that renders the same access-denied concept with `Go back` and a stable driver-work fallback action.

**Tech Stack:** React, TanStack Router, React Native, Expo Router, Convex, Vitest, React Testing Library, Jest, `@testing-library/react-native`, `@starter/ui-web`, `@starter/ui-mobile`.

---

## Files

- Create: `apps/web/src/routes/app/AccessDeniedRouteFallback.tsx`
- Create: `apps/web/src/routes/app/AccessDeniedRouteFallback.test.tsx`
- Create: `apps/mobile/src/auth/AccessDeniedFallback.tsx`
- Create: `apps/mobile/src/auth/AccessDeniedFallback.test.tsx`
- Modify: `apps/web/src/route-tree.tsx`
- Modify: `apps/mobile/src/auth/ProtectedShell.tsx`
- Modify: `docs/FRONTEND.md`
- Modify: `docs/MOBILE.md`
- Modify: `docs/SECURITY.md`

## Tasks

### Task 1: Add Failing Web Boundary Test

- [x] Create `apps/web/src/routes/app/AccessDeniedRouteFallback.test.tsx` with tests that:
  - pass an `Error("Admin access required")`
  - assert the page says `Access denied`
  - click `Go back`
  - assert the injected `onGoBack` callback ran
  - pass an unrelated error and assert the generic route error title is used

Run:

```bash
mise exec -- pnpm --filter @starter/web test -- AccessDeniedRouteFallback
```

Expected before implementation: fail because the module does not exist.

### Task 2: Implement Access Denied Fallback

- [x] Create `apps/web/src/routes/app/AccessDeniedRouteFallback.tsx`.
- [x] Export `isAccessDeniedError(error: unknown): boolean`.
- [x] Export `AccessDeniedRouteFallback({ error, onGoBack })`.
- [x] Classify these messages as access-denied:
  - `Auth required`
  - `access required`
  - `not assigned to driver`
- [x] Render:
  - access denied title for classified errors
  - generic route error title for unclassified errors
  - `Go back` secondary button
  - fallback link to `/app/shipments`

Run:

```bash
mise exec -- pnpm --filter @starter/web test -- AccessDeniedRouteFallback
```

Expected after implementation: pass.

### Task 3: Attach Boundary To App Route

- [x] Modify `apps/web/src/route-tree.tsx` so the protected `appRoute` uses `AccessDeniedRouteFallback` as its `errorComponent`.
- [x] Keep the root public shell unchanged.

Run:

```bash
mise exec -- pnpm --filter @starter/web typecheck
```

Expected: pass.

### Task 4: Update Docs

- [x] Update `docs/FRONTEND.md` to document the protected app route error boundary and back/fallback behavior.
- [x] Update `docs/SECURITY.md` to state that UI access-denied pages are usability only; Convex membership checks remain enforcement.

Run:

```bash
mise exec -- pnpm format
```

Expected: pass.

### Task 5: Verify And Commit

- [x] Run focused web checks:

```bash
mise exec -- pnpm --filter @starter/web test -- AccessDeniedRouteFallback
mise exec -- pnpm --filter @starter/web typecheck
```

- [x] Run full verification:

```bash
./scripts/verify
```

- [x] Commit:

```bash
git add apps/web/src/routes/app/AccessDeniedRouteFallback.tsx apps/web/src/routes/app/AccessDeniedRouteFallback.test.tsx apps/web/src/route-tree.tsx docs/FRONTEND.md docs/SECURITY.md docs/exec-plans/active/2026-06-17-access-denied-routes.md
git commit -m "fix: show access denied route fallback"
```

### Task 6: Add Mobile Protected Route Fallback

- [x] Create `apps/mobile/src/auth/AccessDeniedFallback.test.tsx` with tests that:
  - pass an `Error("Driver access required")`
  - assert the native screen says `Access denied`
  - tap `Go back`
  - assert the injected `onGoBack` callback ran
  - pass an unrelated error and assert the generic route error title is used
  - verify the mobile error boundary catches protected-route render failures
- [x] Create `apps/mobile/src/auth/AccessDeniedFallback.tsx`.
- [x] Export `isMobileAccessDeniedError(error: unknown): boolean`.
- [x] Export `AccessDeniedFallback({ error, onGoBack, onOpenDriver })`.
- [x] Export `MobileProtectedRouteBoundary` and wrap authenticated `ProtectedShell` children.
- [x] Render:
  - access denied title for classified errors
  - generic route error title for unclassified errors
  - `Go back` secondary button
  - `Open driver work` fallback action to `/(app)/driver`
- [x] Update `docs/MOBILE.md` and `docs/SECURITY.md`.

Run:

```bash
mise exec -- pnpm --filter @starter/mobile test -- AccessDeniedFallback
mise exec -- pnpm --filter @starter/mobile typecheck
./scripts/verify
```
