# Phase 4 Web Vertical Slice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> Implementation status: Completed in this repository as of 2026-06-13. The unchecked boxes below are preserved historical plan text, not live task state.

**Goal:** Add the runnable Vite React web app, web UI primitives, Clerk/Convex providers, deterministic local auth flow, and the complete `projects` seed vertical slice with tests, E2E smokes, accessibility checks, and Lighthouse baseline.

**Architecture:** The web app is a thin client over Convex live queries and mutations. It uses TanStack Router for route boundaries, Clerk defaults for real auth, deterministic local auth for local/test, and `@starter/ui-web` for all common UI controls. Web-specific env reads stay inside the web env boundary.

**Tech Stack:** Vite 8.0.16, React 19.2.3, TanStack Router 1.170.15, Clerk React 5.61.3, Convex React, React Hook Form 7.78.0, Zod 4.4.3, CSS Modules, Lucide React 1.18.0, Testing Library, Playwright, axe, Lighthouse CI.

---

## Scope

This plan implements Phase 4 from the approved design. It creates the web app and web UI implementation. It does not create the Expo mobile app, telemetry collector/viewer, CI hardening, or cloud provisioning flows.

## File Structure

Create or modify:

```txt
package.json
pnpm-lock.yaml
tsconfig.json
tsconfig.react.json
turbo.json

packages/ui-web/

apps/web/
  package.json
  tsconfig.json
  vite.config.ts
  index.html
  src/
    main.tsx
    router.tsx
    route-tree.ts
    app/AppProviders.tsx
    auth/
    config/
    storage/
    telemetry/
    theme/
    routes/
    features/projects/
    features/profile/
    dev/ComponentGallery.tsx
    test/
  e2e/projects.spec.ts
  playwright.config.ts
  lighthouserc.cjs

scripts/start
tools/cli/src/checks/source-policy.ts
tools/cli/src/checks/web-parity.ts
tools/cli/src/commands/status.ts

docs/FRONTEND.md
docs/TESTING.md
docs/QUALITY.md
docs/generated/route-map.md
docs/generated/parity-report.md
```

## Task 1: Install Web Dependencies and React TS Config

**Files:**

- Modify: `package.json`
- Modify: `pnpm-lock.yaml`
- Create: `tsconfig.react.json`

- [ ] **Step 1: Add exact dependencies**

Run:

```bash
mise exec -- pnpm add -w react@19.2.3 react-dom@19.2.3 @clerk/clerk-react@5.61.3 @tanstack/react-router@1.170.15 lucide-react@1.18.0 react-hook-form@7.78.0 @hookform/resolvers@5.4.0
mise exec -- pnpm add -w -D vite@8.0.16 @vitejs/plugin-react@6.0.2 @tanstack/router-plugin@1.168.18 vite-tsconfig-paths@6.1.1 @types/react@19.2.17 @types/react-dom@19.2.3 @testing-library/react@16.3.2 @testing-library/jest-dom@6.9.1 @playwright/test@1.60.0 playwright@1.60.0 jsdom@29.1.1 @axe-core/playwright@4.11.3 @lhci/cli@0.15.1
```

Do not add React Query, SWR, Redux, Apollo, MobX, styled-components, Emotion, Tailwind, NativeWind, or Storybook.

- [ ] **Step 2: Create shared React tsconfig**

Create `tsconfig.react.json`:

```json
{
  "extends": "./tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    "lib": ["ES2024", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "types": ["vite/client"]
  }
}
```

- [ ] **Step 3: Verify and commit**

Run:

```bash
./scripts/verify
git add package.json pnpm-lock.yaml tsconfig.react.json
git commit -m "chore: add web app dependencies"
```

## Task 2: Implement `@starter/ui-web`

**Files:**

- Create: `packages/ui-web/package.json`
- Create: `packages/ui-web/tsconfig.json`
- Create: `packages/ui-web/src/index.ts`
- Create: `packages/ui-web/src/*.tsx`
- Create: `packages/ui-web/src/*.module.css`
- Create: `packages/ui-web/src/*.test.tsx`
- Modify: `tsconfig.json`
- Modify: `docs/FRONTEND.md`

- [ ] **Step 1: Create package boundary**

Create `packages/ui-web/package.json`:

```json
{
  "name": "@starter/ui-web",
  "version": "0.0.0",
  "private": true,
  "license": "Apache-2.0",
  "type": "module",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "test": "vitest run",
    "typecheck": "tsc -b"
  },
  "dependencies": {
    "@starter/tokens": "workspace:*",
    "@starter/ui-contracts": "workspace:*",
    "lucide-react": "1.18.0",
    "react": "19.2.3"
  }
}
```

Add `packages/ui-web/tsconfig.json` extending `../../tsconfig.react.json` with references to `../tokens` and `../ui-contracts`.

Add `./packages/ui-web` to root `tsconfig.json` references.

- [ ] **Step 2: Add primitives**

Implement these components with named exports only:

```txt
Button
IconButton
TextInput
FormField
Label
ValidationMessage
Screen
Container
Stack
EmptyState
ErrorState
LoadingState
EnvironmentBadge
ThemeControl
Icon
```

Rules:

- Use CSS Modules.
- Use semantic tokens from `@starter/tokens`.
- Use contracts from `@starter/ui-contracts`.
- Button text must not overflow at mobile widths.
- `IconButton` must have an accessible label.
- `TextInput` must be associated with `Label` and error text.
- Apps must import common controls from `@starter/ui-web`.
- Apps must not import `lucide-react` directly.

- [ ] **Step 3: Add component tests**

Tests must cover:

- button variants, disabled state, loading state, and accessible name.
- text input label/error association.
- environment badge hidden/noisy behavior by environment.
- theme control mode changes.
- axe checks for the primitive component gallery fixture.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/verify
git add packages/ui-web tsconfig.json docs/FRONTEND.md
git commit -m "feat: add web ui primitives"
```

## Task 3: Create Vite Web App Shell

**Files:**

- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/vite.config.ts`
- Create: `apps/web/index.html`
- Create: `apps/web/src/main.tsx`
- Create: `apps/web/src/router.tsx`
- Create: `apps/web/src/routes/*.tsx`
- Create: `apps/web/src/config/env.ts`
- Create: `apps/web/src/config/build-info.ts`
- Modify: `tsconfig.json`
- Modify: `tools/cli/src/checks/source-policy.ts`

- [ ] **Step 1: Create app package**

Create `apps/web/package.json`:

```json
{
  "name": "@starter/web",
  "version": "0.0.0",
  "private": true,
  "license": "Apache-2.0",
  "type": "module",
  "scripts": {
    "build": "vite build",
    "dev": "vite --host 127.0.0.1 --port 5173",
    "dev:lan": "vite --host 0.0.0.0 --port 5173",
    "preview": "vite preview --host 127.0.0.1 --port 4173",
    "test": "vitest run",
    "typecheck": "tsc -b",
    "e2e": "playwright test",
    "lighthouse": "lhci autorun --config=apps/web/lighthouserc.cjs"
  },
  "dependencies": {
    "@clerk/clerk-react": "5.61.3",
    "@hookform/resolvers": "5.4.0",
    "@starter/core": "workspace:*",
    "@starter/dev-only": "workspace:*",
    "@starter/domain": "workspace:*",
    "@starter/env": "workspace:*",
    "@starter/feature-flags": "workspace:*",
    "@starter/telemetry": "workspace:*",
    "@starter/test": "workspace:*",
    "@starter/tokens": "workspace:*",
    "@starter/ui-web": "workspace:*",
    "@tanstack/react-router": "1.170.15",
    "convex": "1.41.0",
    "react": "19.2.3",
    "react-dom": "19.2.3",
    "react-hook-form": "7.78.0"
  }
}
```

`@starter/test` and `@starter/dev-only` may be imported only from local/test-only routes, test files, and provider branches. Production bundle checks in this phase must fail if they leak into staging/production.

- [ ] **Step 2: Add Vite config and env boundary**

Create `apps/web/vite.config.ts` with React, TanStack Router plugin, and `vite-tsconfig-paths`.

Create `apps/web/src/config/env.ts`. This is the only web app file allowed to read `import.meta.env`.

Expose a typed config object:

```ts
export type WebPublicConfig = {
  readonly appEnv: "local" | "test" | "staging" | "production";
  readonly convexUrl: string;
  readonly clerkPublishableKey?: string;
  readonly localAuthUrl?: string;
  readonly telemetryCollectorUrl?: string;
};
```

Update source-policy check so `import.meta.env` is allowed only under:

```txt
apps/web/src/config/env.ts
packages/env/
```

- [ ] **Step 3: Add minimal routes**

Create routes:

```txt
/
/sign-in
/sign-up
/app
/app/projects
/app/projects/$projectId
/app/profile
/app/dev/components
```

`/app/dev/components` must render only in `local` and `test`; staging/production must fail build if the route is reachable.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/verify
git add apps/web tsconfig.json tools/cli/src/checks/source-policy.ts package.json pnpm-lock.yaml
git commit -m "feat: add web app shell"
```

## Task 4: Add Auth, Convex Providers, Theme, and Storage

**Files:**

- Create: `apps/web/src/app/AppProviders.tsx`
- Create: `apps/web/src/auth/*.tsx`
- Create: `apps/web/src/storage/web-storage.ts`
- Create: `apps/web/src/theme/*.tsx`
- Create: `apps/web/src/telemetry/web-telemetry.ts`

- [ ] **Step 1: Add provider composition**

`AppProviders` must initialize:

```txt
typed env config
build info
theme provider
telemetry context
Convex client
auth provider
router provider
```

Auth branch:

```txt
local/test     local deterministic auth provider, user switcher, token fetch from local-auth
staging/prod   ClerkProvider + ConvexProviderWithClerk
```

Use Clerk default UI for real auth. Do not build custom real-auth forms.

- [ ] **Step 2: Add protected shell readiness**

Protected routes must render these states:

```txt
auth loading
signed-out redirect
internal user bootstrap loading
bootstrap error
ready app shell
```

Call `api.users.ensureCurrentUser` after auth is ready. Do not render protected product content until bootstrap succeeds.

- [ ] **Step 3: Add typed storage wrapper**

Create `apps/web/src/storage/web-storage.ts`.

Allowed keys:

```txt
themePreference
dismissedLocalHints
```

Forbidden:

```txt
tokens
profile cache
domain records
telemetry payloads with PII
```

Direct `localStorage` and `sessionStorage` access outside this wrapper must fail source-policy.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/verify
git add apps/web/src/app apps/web/src/auth apps/web/src/storage apps/web/src/theme apps/web/src/telemetry tools/cli/src/checks
git commit -m "feat: add web providers and auth boundary"
```

## Task 5: Implement Projects Web Slice

**Files:**

- Create: `apps/web/src/features/projects/*.tsx`
- Create: `apps/web/src/features/projects/*.test.tsx`
- Modify: `apps/web/src/routes/app.projects*.tsx`
- Modify: `apps/web/src/routes/app.profile.tsx`
- Modify: `docs/generated/route-map.md`
- Modify: `docs/generated/parity-report.md`

- [ ] **Step 1: Add project form and list components**

Implement:

```txt
ProjectList
ProjectForm
ProjectDetail
ProjectEmptyState
ProjectErrorState
ProjectLoadMore
```

Rules:

- Use `projectFormSchema` from `@starter/domain`.
- Use React Hook Form and Zod resolver.
- Use Convex `useQuery` and `useMutation`.
- Do not add TanStack Query, SWR, Redux, or a local server-state cache.
- Show loading, empty, error, offline/unreachable, pending, and retry states.
- Use shared test IDs from `@starter/core`.
- Archive only; no hard delete.

- [ ] **Step 2: Add profile/diagnostics**

`/app/profile` must show:

```txt
safe Clerk/account summary when real auth
internal Convex user summary
environment badge
build metadata
local/test trace viewer link target reserved for Phase 6
diagnostics panel
```

Do not show secrets or raw config values.

- [ ] **Step 3: Add component tests**

Tests must cover:

- valid and invalid project form.
- disabled submit while pending.
- list loading, empty, error, and populated states.
- archive button pending state.
- profile diagnostics safe-field rendering.
- local/test user switcher hidden in staging/production config.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/verify
git add apps/web/src/features apps/web/src/routes docs/generated/route-map.md docs/generated/parity-report.md
git commit -m "feat: add web projects slice"
```

## Task 6: Add Web E2E, Accessibility, and Lighthouse Baseline

**Files:**

- Create: `apps/web/playwright.config.ts`
- Create: `apps/web/e2e/projects.spec.ts`
- Create: `apps/web/lighthouserc.cjs`
- Modify: `package.json`
- Modify: `scripts/verify`
- Modify: `docs/TESTING.md`
- Modify: `docs/QUALITY.md`

- [ ] **Step 1: Add Playwright config**

Playwright must run against the built or dev web app with local Convex and local-auth running.

Cover:

```txt
desktop viewport
mobile viewport
signed-out root
local/test sign-in user A
project create
project detail edit
project archive
user switch to B shows isolation/empty state
profile diagnostics visible
axe check on key pages
```

- [ ] **Step 2: Add Lighthouse config**

`apps/web/lighthouserc.cjs` must target the local built preview and enforce:

```txt
performance: 1
accessibility: 1
best-practices: 1
seo: 1
```

If Lighthouse needs temporary tuning while the seed app is being assembled, document the exact failing assertion in `docs/QUALITY.md` and do not lower the target silently.

- [ ] **Step 3: Wire verification**

Update root scripts:

```json
{
  "test:e2e:web": "pnpm --filter @starter/web e2e",
  "test:lighthouse:web": "pnpm --filter @starter/web lighthouse"
}
```

Update `./scripts/verify` to run web component tests, build, Playwright smoke, and Lighthouse after the web app exists. Keep `--fast` behavior for later Phase 7.

- [ ] **Step 4: Verify and commit**

Run:

```bash
pnpm exec playwright install chromium
./scripts/verify
git add apps/web package.json scripts/verify docs/TESTING.md docs/QUALITY.md
git commit -m "test: add web smokes and lighthouse baseline"
```

## Task 7: Update Start and Status for Web

**Files:**

- Modify: `scripts/start`
- Modify: `scripts/status`
- Modify: `tools/cli/src/commands/status.ts`
- Modify: `docs/FRONTEND.md`
- Modify: `docs/RELIABILITY.md`

- [ ] **Step 1: Start web local loop**

`./scripts/start` must launch:

```txt
local-auth
Convex local deployment
seed data
web app on 127.0.0.1:5173
```

`./scripts/start --lan` must:

```txt
bind Vite to 0.0.0.0
print LAN URL
warn about local network exposure
keep local-auth and Convex protected to local-safe defaults unless explicitly needed
```

- [ ] **Step 2: Status output**

`./scripts/status` must print:

```txt
web local URL
web LAN URL when requested
Convex local status
local-auth status
current fixed ports
```

- [ ] **Step 3: Verify and commit**

Run:

```bash
./scripts/start --help
./scripts/status --json
./scripts/verify
git add scripts tools/cli docs/FRONTEND.md docs/RELIABILITY.md
git commit -m "chore: wire web local startup"
```

## Completion Criteria

Phase 4 is complete when:

- `apps/web` runs locally with one command after Phase 3 backend start.
- Real auth path uses Clerk defaults; local/test path uses deterministic auth.
- Protected shell waits for Clerk/local auth and internal Convex user bootstrap.
- Project list/create/edit/archive works through Convex live queries and mutations.
- Web UI uses `@starter/ui-web` primitives and shared tokens/contracts.
- Component gallery is local/test only.
- Web component tests, Playwright desktop/mobile smokes, axe checks, and Lighthouse baseline pass.
- `./scripts/start`, `./scripts/status`, and `./scripts/verify` include the web app.
- `./scripts/verify` exits 0.
