# Access Denied Routes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace raw protected-route authorization errors with a Shipment Pulse access-denied page that lets the user go back.

**Architecture:** Protected app routes already run under a shared TanStack Router app route. Add a route error component at that boundary, classify known Convex auth/role errors, and render a product-safe fallback with a `Go back` button plus a stable shipments fallback link.

**Tech Stack:** React, TanStack Router, Convex, Vitest, React Testing Library, `@starter/ui-web`.

---

## Files

- Create: `apps/web/src/routes/app/AccessDeniedRouteFallback.tsx`
- Create: `apps/web/src/routes/app/AccessDeniedRouteFallback.test.tsx`
- Modify: `apps/web/src/route-tree.tsx`
- Modify: `docs/FRONTEND.md`
- Modify: `docs/SECURITY.md`

## Tasks

### Task 1: Add Failing Web Boundary Test

- [ ] Create `apps/web/src/routes/app/AccessDeniedRouteFallback.test.tsx` with tests that:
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

- [ ] Create `apps/web/src/routes/app/AccessDeniedRouteFallback.tsx`.
- [ ] Export `isAccessDeniedError(error: unknown): boolean`.
- [ ] Export `AccessDeniedRouteFallback({ error, onGoBack })`.
- [ ] Classify these messages as access-denied:
  - `Auth required`
  - `access required`
  - `not assigned to driver`
- [ ] Render:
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

- [ ] Modify `apps/web/src/route-tree.tsx` so the protected `appRoute` uses `AccessDeniedRouteFallback` as its `errorComponent`.
- [ ] Keep the root public shell unchanged.

Run:

```bash
mise exec -- pnpm --filter @starter/web typecheck
```

Expected: pass.

### Task 4: Update Docs

- [ ] Update `docs/FRONTEND.md` to document the protected app route error boundary and back/fallback behavior.
- [ ] Update `docs/SECURITY.md` to state that UI access-denied pages are usability only; Convex membership checks remain enforcement.

Run:

```bash
mise exec -- pnpm format
```

Expected: pass.

### Task 5: Verify And Commit

- [ ] Run focused web checks:

```bash
mise exec -- pnpm --filter @starter/web test -- AccessDeniedRouteFallback
mise exec -- pnpm --filter @starter/web typecheck
```

- [ ] Run full verification:

```bash
./scripts/verify
```

- [ ] Commit:

```bash
git add apps/web/src/routes/app/AccessDeniedRouteFallback.tsx apps/web/src/routes/app/AccessDeniedRouteFallback.test.tsx apps/web/src/route-tree.tsx docs/FRONTEND.md docs/SECURITY.md docs/exec-plans/active/2026-06-17-access-denied-routes.md
git commit -m "fix: show access denied route fallback"
```
