# Phase 5 Mobile Vertical Slice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> Implementation status: Implemented in Phase 5. Keep this plan as execution history and update it when the implemented baseline changes.

> Historical task checkboxes below are implementation instructions, not the active backlog. Use the Verified Outcome section for current completion evidence.

**Goal:** Add the Expo mobile app, mobile UI primitives, Expo development-build workflow, Clerk/Convex providers, deterministic local auth flow, and mobile parity for the `projects` seed slice with iOS and Android smoke coverage.

**Architecture:** The mobile app mirrors the web app conceptually but uses Expo Router, React Native primitives, Expo-first native packages, and `@starter/ui-mobile`. It shares domain schemas, tokens, route/screen keys, test IDs, telemetry contracts, and Convex backend APIs with web. Expo Go is out of scope.

**Tech Stack:** Expo 56.0.11, Expo Router 56.2.10, Expo Dev Client 56.0.20, React 19.2.3, React Native 0.85.3, Clerk Expo 2.19.31, Convex React Native, Expo Secure Store 56.0.4, Expo Auth Session 56.0.14, Expo Linking 56.0.14, Expo Web Browser 56.0.5, Lucide React Native 1.18.0, React Hook Form, Jest Expo, React Native Testing Library, Maestro, EAS local builds.

---

## Scope

This plan implements Phase 5 from the approved design. It creates the mobile app, mobile UI implementation, mobile local loop, and mobile tests/smokes. It does not create the telemetry collector/viewer, CI hardening, or cloud provisioning flows.

## File Structure

Create or modify:

```txt
package.json
pnpm-lock.yaml
tsconfig.json
tsconfig.react-native.json
turbo.json
.gitignore

packages/ui-mobile/

apps/mobile/
  package.json
  tsconfig.json
  app.config.ts
  eas.json
  babel.config.ts
  metro.config.ts
  jest.config.ts
  app/
  src/
    AppProviders.tsx
    auth/
    config/
    storage/
    telemetry/
    theme/
    features/projects/
    features/profile/
    dev/ComponentGallery.tsx
    test/
  maestro/
    ios-projects-smoke.yaml
    android-projects-smoke.yaml

scripts/start
scripts/status
tools/cli/src/checks/mobile-config.ts
tools/cli/src/checks/parity.ts
tools/cli/src/commands/status.ts

docs/MOBILE.md
docs/TESTING.md
docs/QUALITY.md
docs/PRIVACY.md
docs/generated/parity-report.md
```

## Task 1: Install Mobile Dependencies and React Native TS Config

**Files:**

- Modify: `package.json`
- Modify: `pnpm-lock.yaml`
- Create: `tsconfig.react-native.json`

- [ ] **Step 1: Add exact dependencies**

Run:

```bash
mise exec -- pnpm add -w expo@56.0.11 expo-router@56.2.10 expo-dev-client@56.0.20 react@19.2.3 react-dom@19.2.3 react-native@0.85.3 @clerk/clerk-expo@2.19.31 expo-auth-session@56.0.14 expo-linking@56.0.14 expo-secure-store@56.0.4 expo-web-browser@56.0.5 lucide-react-native@1.18.0 react-native-gesture-handler@2.31.1 react-native-reanimated@4.3.1 react-native-safe-area-context@5.7.0 react-native-screens@4.25.2 react-native-svg@15.15.4 react-native-worklets@0.8.3
mise exec -- pnpm add -w -D @testing-library/dom@10.4.1 @testing-library/react-native@14.0.0 @react-native/jest-preset@0.85.3 jest@29.7.0 jest-expo@56.0.5 @types/jest@29.5.14 test-renderer@1.2.0
```

Do not add Expo Go-specific setup. Do not add push notifications, sensitive permissions, NativeWind, Tamagui, or Storybook.

- [ ] **Step 2: Create React Native tsconfig**

Create `tsconfig.react-native.json`:

```json
{
  "extends": "./tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    "lib": ["ES2024"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "types": ["jest"]
  }
}
```

- [ ] **Step 3: Verify and commit**

Run:

```bash
./scripts/verify
git add package.json pnpm-lock.yaml tsconfig.react-native.json
git commit -m "chore: add mobile app dependencies"
```

## Task 2: Implement `@starter/ui-mobile`

**Files:**

- Create: `packages/ui-mobile/package.json`
- Create: `packages/ui-mobile/tsconfig.json`
- Create: `packages/ui-mobile/src/index.ts`
- Create: `packages/ui-mobile/src/*.tsx`
- Create: `packages/ui-mobile/src/*.test.tsx`
- Modify: `tsconfig.json`
- Modify: `docs/MOBILE.md`

- [ ] **Step 1: Create package boundary**

Create `packages/ui-mobile/package.json`:

```json
{
  "name": "@starter/ui-mobile",
  "version": "0.0.0",
  "private": true,
  "license": "Apache-2.0",
  "type": "module",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "test": "jest",
    "typecheck": "tsc -b"
  },
  "dependencies": {
    "@starter/tokens": "workspace:*",
    "@starter/ui-contracts": "workspace:*",
    "lucide-react-native": "1.18.0",
    "react": "19.2.3",
    "react-native": "0.85.3"
  }
}
```

Add `packages/ui-mobile/tsconfig.json` extending `../../tsconfig.react-native.json` with references to `../tokens` and `../ui-contracts`.

Add `./packages/ui-mobile` to root `tsconfig.json` references.

- [ ] **Step 2: Add primitives**

Implement mobile equivalents for:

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

- Use React Native `StyleSheet`.
- Use semantic tokens from `@starter/tokens`.
- Use contracts from `@starter/ui-contracts`.
- Use `accessibilityRole`, `accessibilityLabel`, and readable form errors.
- Use touch targets of at least 44x44 logical pixels.
- Apps must not import `lucide-react-native` directly.

- [ ] **Step 3: Add component tests**

Tests must cover:

- button accessibility role/name.
- disabled and loading state.
- text input label/error behavior.
- environment badge visibility.
- theme control mode changes.
- no raw colors outside token helpers.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/verify
git add packages/ui-mobile tsconfig.json docs/MOBILE.md
git commit -m "feat: add mobile ui primitives"
```

## Task 3: Create Expo App Shell

**Files:**

- Create: `apps/mobile/package.json`
- Create: `apps/mobile/tsconfig.json`
- Create: `apps/mobile/app.config.ts`
- Create: `apps/mobile/eas.json`
- Create: `apps/mobile/babel.config.ts`
- Create: `apps/mobile/metro.config.ts`
- Create: `apps/mobile/jest.config.ts`
- Create: `apps/mobile/app/_layout.tsx`
- Create: `apps/mobile/app/index.tsx`
- Create: `apps/mobile/app/(auth)/*.tsx`
- Create: `apps/mobile/app/(app)/*.tsx`
- Create: `apps/mobile/src/config/mobile-env.ts`
- Modify: `tsconfig.json`
- Modify: `tools/cli/src/checks/source-policy.ts`

- [ ] **Step 1: Create app package**

Create `apps/mobile/package.json`:

```json
{
  "name": "@starter/mobile",
  "version": "0.0.0",
  "private": true,
  "license": "Apache-2.0",
  "type": "module",
  "scripts": {
    "android": "expo run:android",
    "ios": "expo run:ios",
    "dev": "expo start --dev-client --host localhost --port 8081",
    "dev:lan": "expo start --dev-client --host lan --port 8081",
    "prebuild:check": "tsx src/test/prebuild-check.ts",
    "test": "jest",
    "typecheck": "tsc -b"
  },
  "dependencies": {
    "@clerk/clerk-expo": "2.19.31",
    "@hookform/resolvers": "5.4.0",
    "@starter/core": "workspace:*",
    "@starter/dev-only": "workspace:*",
    "@starter/domain": "workspace:*",
    "@starter/env": "workspace:*",
    "@starter/feature-flags": "workspace:*",
    "@starter/telemetry": "workspace:*",
    "@starter/test": "workspace:*",
    "@starter/tokens": "workspace:*",
    "@starter/ui-mobile": "workspace:*",
    "convex": "1.41.0",
    "expo": "56.0.11",
    "expo-auth-session": "56.0.14",
    "expo-dev-client": "56.0.20",
    "expo-linking": "56.0.14",
    "expo-router": "56.2.10",
    "expo-secure-store": "56.0.4",
    "expo-web-browser": "56.0.5",
    "react": "19.2.3",
    "react-hook-form": "7.78.0",
    "react-native": "0.85.3",
    "react-native-gesture-handler": "2.31.1",
    "react-native-reanimated": "4.3.1",
    "react-native-safe-area-context": "5.7.0",
    "react-native-screens": "4.25.2",
    "react-native-svg": "15.15.4",
    "react-native-worklets": "0.8.3"
  }
}
```

`@starter/test` and `@starter/dev-only` must be excluded from staging/production bundle paths by boundary checks.

- [ ] **Step 2: Add typed Expo config**

Create `apps/mobile/app.config.ts` and avoid `app.json` for critical config.

Config must validate:

```txt
app name
slug
scheme
iOS bundle identifier
Android package name
APP_ENV
public Convex URL
public Clerk publishable key outside local/test
EAS project ID when provisioned
zero sensitive permissions
```

Default scheme:

```txt
agentstarter
```

Generated `ios/` and `android/` folders remain ignored.

- [ ] **Step 3: Add Expo Router screens**

Create conceptual screen parity:

```txt
index
(auth)/sign-in
(auth)/sign-up
(app)/_layout tabs
(app)/home
(app)/projects/index
(app)/projects/[projectId]
(app)/profile
(app)/dev/components
```

The dev component gallery is local/test only.

- [ ] **Step 4: Update source policy**

Raw `process.env` or `EXPO_PUBLIC_*` access is allowed only in:

```txt
apps/mobile/src/config/mobile-env.ts
packages/env/
convex/env.ts
```

Direct raw env access in screens/components must fail verification.

- [ ] **Step 5: Verify and commit**

Run:

```bash
./scripts/verify
git add apps/mobile tsconfig.json tools/cli/src/checks/source-policy.ts package.json pnpm-lock.yaml
git commit -m "feat: add expo mobile app shell"
```

## Task 4: Add Mobile Providers, Auth, Theme, and Secure Storage

**Files:**

- Create: `apps/mobile/src/AppProviders.tsx`
- Create: `apps/mobile/src/auth/*.tsx`
- Create: `apps/mobile/src/storage/secure-storage.ts`
- Create: `apps/mobile/src/storage/preferences-storage.ts`
- Create: `apps/mobile/src/theme/*.tsx`
- Create: `apps/mobile/src/telemetry/mobile-telemetry.ts`

- [ ] **Step 1: Add provider composition**

`AppProviders` must initialize:

```txt
typed Expo config
build metadata
theme provider
telemetry context
Convex client
auth provider
Expo Router slot
```

Auth branch:

```txt
local/test     local deterministic auth provider, user switcher, token fetch from local-auth LAN/local URL
staging/prod   ClerkProvider from @clerk/clerk-expo
```

Use Clerk Expo defaults for real auth. Do not build custom real-auth screens beyond wrapper screens that mount Clerk defaults.

- [ ] **Step 2: Add secure storage wrapper**

Create `apps/mobile/src/storage/secure-storage.ts`.

Rules:

- Use `expo-secure-store` behind this wrapper only.
- App code must not import `expo-secure-store` directly.
- Secure storage is only for small sensitive session/auth-adjacent values.
- General preferences use `preferences-storage.ts`, not SecureStore.

- [ ] **Step 3: Add protected shell readiness**

Protected app tabs must wait for:

```txt
auth loading
signed-out redirect
internal user bootstrap loading
bootstrap error
ready app shell
```

Call `api.users.ensureCurrentUser` after auth readiness. Do not render protected product screens before bootstrap succeeds.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/verify
git add apps/mobile/src
git commit -m "feat: add mobile providers and auth boundary"
```

## Task 5: Implement Mobile Projects Slice

**Files:**

- Create: `apps/mobile/src/features/projects/*.tsx`
- Create: `apps/mobile/src/features/projects/*.test.tsx`
- Modify: `apps/mobile/app/(app)/projects/*.tsx`
- Modify: `apps/mobile/app/(app)/profile.tsx`
- Modify: `docs/generated/parity-report.md`

- [ ] **Step 1: Add project screens**

Implement:

```txt
ProjectListScreen
ProjectFormScreen
ProjectDetailScreen
ProjectEmptyState
ProjectErrorState
ProjectLoadMore
```

Rules:

- Use `projectFormSchema` from `@starter/domain`.
- Use React Hook Form and Zod resolver.
- Use Convex live queries/mutations.
- Use mobile UI primitives.
- Use shared test IDs via `testID`.
- Show loading, empty, error, offline/unreachable, pending, and retry states.
- Archive only; no hard delete.

- [ ] **Step 2: Add profile/diagnostics**

Profile screen must show:

```txt
safe account summary
internal Convex user summary
environment badge
build metadata
local/test trace viewer link target reserved for Phase 6
diagnostics panel
```

Do not show secrets or raw config values.

- [ ] **Step 3: Add tests**

React Native Testing Library tests must cover:

- project form validation.
- submit pending state.
- list loading/empty/error/populated states.
- archive action.
- diagnostics safe-field rendering.
- local/test switcher hidden outside local/test.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/verify
git add apps/mobile/app apps/mobile/src/features docs/generated/parity-report.md
git commit -m "feat: add mobile projects slice"
```

## Task 6: Add Prebuild, EAS Local Build, and Maestro Smokes

**Files:**

- Create: `apps/mobile/src/test/prebuild-check.ts`
- Create: `apps/mobile/maestro/ios-projects-smoke.yaml`
- Create: `apps/mobile/maestro/android-projects-smoke.yaml`
- Modify: `apps/mobile/eas.json`
- Modify: `package.json`
- Modify: `scripts/verify`
- Modify: `docs/MOBILE.md`
- Modify: `docs/TESTING.md`

- [ ] **Step 1: Add deterministic prebuild check**

Create `apps/mobile/src/test/prebuild-check.ts`.

The check must:

- copy `apps/mobile` into `.local/generated/mobile-prebuild-check/`.
- run Expo prebuild in the copy.
- verify `ios/` and `android/` can be generated.
- remove the copied generated output unless `--keep-output` is passed.
- never write committed native folders.

- [ ] **Step 2: Add EAS profiles**

Create `apps/mobile/eas.json` with:

```txt
development
staging
production
```

Development profile must support local development builds. Staging and production profiles must exist but may require Phase 8 provisioning before cloud usage.

Document:

```txt
eas build --local --platform ios --profile development
eas build --local --platform android --profile development
```

Xcode and Android Studio/SDK are required and only detected/reported by bootstrap.

- [ ] **Step 3: Add Maestro flows**

Create iOS and Android flows covering:

```txt
app starts in deterministic local/test auth
select test user A
projects list loads
create project
open detail
edit project
archive project
switch to user B
verify isolation/empty state
```

Use shared test IDs. Do not rely on brittle visible copy except where the copy is part of the user contract.

- [ ] **Step 4: Wire scripts**

Update root scripts:

```json
{
  "mobile:prebuild:check": "pnpm --filter @starter/mobile prebuild:check",
  "test:e2e:mobile:ios": "maestro test apps/mobile/maestro/ios-projects-smoke.yaml",
  "test:e2e:mobile:android": "maestro test apps/mobile/maestro/android-projects-smoke.yaml"
}
```

Normal `./scripts/verify` runs unit/component tests and prebuild check. Maestro smokes are wired but may run in a mobile/release profile until Phase 7 CI is stable.

- [ ] **Step 5: Verify and commit**

Run:

```bash
./scripts/verify
git add apps/mobile package.json scripts/verify docs/MOBILE.md docs/TESTING.md
git commit -m "test: add mobile prebuild and smoke flows"
```

## Task 7: Update Start, Status, LAN Mode, and Parity Checks

**Files:**

- Modify: `scripts/start`
- Modify: `scripts/status`
- Modify: `tools/cli/src/checks/mobile-config.ts`
- Modify: `tools/cli/src/checks/parity.ts`
- Modify: `tools/cli/src/commands/status.ts`
- Modify: `docs/generated/parity-report.md`
- Modify: `docs/MOBILE.md`
- Modify: `docs/RELIABILITY.md`

- [ ] **Step 1: Start mobile local loop**

`./scripts/start` must launch:

```txt
local-auth
Convex local deployment
seed data
web app
Expo dev-client server on localhost:8081
```

`./scripts/start --lan` must:

```txt
detect LAN IP
start web in LAN mode
start Expo in LAN mode
print mobile LAN URLs
print local-auth URL usable by mobile
warn about local network exposure
```

- [ ] **Step 2: Add mobile config checks**

`tools/cli/src/checks/mobile-config.ts` must verify:

- `app.config.ts` exists and is typed.
- no sensitive permissions are requested.
- custom scheme exists.
- `ios/` and `android/` folders are not committed.
- `expo-secure-store` is imported only by the secure-storage wrapper.

- [ ] **Step 3: Add parity checks**

`tools/cli/src/checks/parity.ts` must verify web/mobile parity for:

```txt
route/screen manifest coverage
shared project field names
loading/empty/error state components
test IDs
environment badge
theme control
project create/edit/archive coverage
telemetry event declarations
```

Update `docs/generated/parity-report.md` from the check output.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/status --json
./scripts/verify
git add scripts tools/cli docs/generated/parity-report.md docs/MOBILE.md docs/RELIABILITY.md
git commit -m "chore: wire mobile local startup"
```

## Completion Criteria

Phase 5 is complete when:

- `apps/mobile` runs through Expo development builds, not Expo Go.
- iOS and Android development-build paths are documented and smoke flows exist.
- `@starter/ui-mobile` implements the same common controls as `@starter/ui-web`.
- Mobile uses typed `app.config.ts`, a custom URL scheme, and zero sensitive permissions.
- Local/test auth works through deterministic local auth.
- Real auth path uses Clerk Expo defaults.
- Project list/create/edit/archive works through Convex live queries and mutations.
- Secure storage is wrapped and direct `expo-secure-store` imports are blocked.
- Prebuild check is deterministic and does not commit `ios/` or `android/`.
- Mobile component tests and configured smokes pass in supported environments.
- Web/mobile parity report is generated and current.
- `./scripts/verify` exits 0.

## Verified Outcome

Last reviewed: 2026-06-14
Commit: `6da367c Add mobile starter foundation`

| Criterion                                                                    | Status   | Evidence                                                                                                                                                                                 |
| ---------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Expo development builds, not Expo Go                                         | Verified | `apps/mobile/package.json` uses `expo run:ios`, `expo run:android`, and `expo start --dev-client`; `docs/MOBILE.md` marks Expo Go out of scope.                                          |
| iOS and Android development-build paths documented and smoke flows exist     | Verified | `docs/MOBILE.md`; `apps/mobile/maestro/ios-projects-smoke.yaml`; `apps/mobile/maestro/android-projects-smoke.yaml`; `scripts/maestro-mobile`.                                            |
| `@starter/ui-mobile` implements common controls matching `@starter/ui-web`   | Verified | `packages/ui-mobile/src/primitives.tsx`; `tools/cli/src/checks/parity.ts`; `docs/generated/parity-report.md`.                                                                            |
| Typed mobile config, custom URL scheme, and zero sensitive permissions       | Verified | `apps/mobile/app.config.ts`; `apps/mobile/src/config/mobile-env.ts`; `tools/cli/src/checks/mobile-config.ts`.                                                                            |
| Local/test auth works through deterministic local auth                       | Verified | `apps/mobile/src/auth/local-auth.tsx`; `tools/local-auth/src/server.ts`; mobile Maestro flows create/archive under test user A and verify user B isolation.                              |
| Real auth path uses Clerk Expo defaults                                      | Verified | `apps/mobile/src/AppProviders.tsx` uses `ClerkProvider` and `ConvexProviderWithClerk` outside local/test.                                                                                |
| Project list/create/edit/archive uses Convex live queries and mutations      | Verified | `apps/mobile/src/features/projects/ProjectListScreen.tsx`; `apps/mobile/src/features/projects/ProjectDetailScreen.tsx`; shared Convex API usage through `apps/mobile/src/convex/api.ts`. |
| Secure storage is wrapped and direct `expo-secure-store` imports are blocked | Verified | `apps/mobile/src/storage/secure-storage.ts`; `tools/cli/src/checks/mobile-config.ts`; `./scripts/verify`.                                                                                |
| Prebuild check is deterministic and does not commit native folders           | Verified | `apps/mobile/src/test/prebuild-check.ts`; `pnpm --filter @starter/mobile prebuild:check`; `tools/cli/src/checks/mobile-config.ts`.                                                       |
| Mobile component tests and configured smokes pass in supported environments  | Verified | `pnpm --filter @starter/ui-mobile test`; `pnpm --filter @starter/mobile test`; local `./scripts/maestro-mobile ios`; local `./scripts/maestro-mobile android`.                           |
| Web/mobile parity report is generated and current                            | Verified | `docs/generated/parity-report.md`; `tools/cli/src/checks/parity.ts`; `./scripts/verify`.                                                                                                 |
| `./scripts/verify` exits 0                                                   | Verified | Fresh verification pass on 2026-06-14 after the Phase 5 checkpoint.                                                                                                                      |
