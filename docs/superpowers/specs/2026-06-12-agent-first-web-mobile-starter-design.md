# Agent-First Web and Mobile Starter Design

Status: Approved design draft
Last reviewed: 2026-06-15
Source log: `docs/brainstorming-log.md`

Implementation progress: Phases 1-8 are complete in this repository. The local SQLite telemetry collector and integrated web trace viewer are implemented for local/test, CI/security/public-release hardening is implemented, and Phase 8 guided provisioning/customization/lifecycle commands are implemented as opt-in flows.

## 1. Product Intent and Non-Goals

This template is an agent-first, public, local-first starter for building serious web and mobile products in 2026. Its main job is to make the correct path obvious and mechanically enforced: clone or use the GitHub template, run one command, get a working local environment, then evolve the product inside strong boundaries.

The template optimizes for coding agents more than casual human browsing. `README.md` stays short and human-useful, while `AGENTS.md` and `docs/` act as the operating system for future agents. The repo should teach good behavior through structure, scripts, types, tests, and examples rather than relying on instructions alone.

The baseline product is intentionally lean: web app, mobile app, Convex backend, Clerk auth, deterministic local/test auth, shared tokens/UI contracts, strict TypeScript, strong verification, and a small `projects` vertical slice. The example app exists to demonstrate desired coding practices, not to become a product demo.

Baseline v0 non-goals:

- Desktop support.
- Full SaaS org/team/billing model.
- Expo Go support.
- Offline-first mutation queues.
- Custom auth UI.
- Push notifications.
- Webhook examples.
- Background jobs.
- Docs website.
- Storybook.
- Product analytics vendor.
- Fully unattended cloud provisioning automation.

The v0 release target is local-first excellence. Guided provisioning for Clerk, Convex, Vercel, EAS, and GitHub secrets exists as an opt-in command path; fully unattended provider setup remains out of scope.

## 2. Platform Scope and Monorepo Architecture

The template targets web and mobile from day one. Desktop is explicitly out of scope for v0, though the architecture should not block future desktop support.

The repo is a pnpm/Turborepo monorepo using Node LTS, pnpm, and mise. It is macOS-first for bootstrap because iOS development requires macOS, but scripts and package choices remain Linux-conscious for later support.

Baseline structure:

```txt
apps/
  web/          Vite + React + TanStack Router
                includes local trace viewer at /app/telemetry
  mobile/       Expo + Expo Router + development builds

convex/
  schema.ts
  auth.config.ts
  projects.ts
  users.ts
  model/
  validators/
  internal/

packages/
  core/
  domain/
  env/
  tokens/
  ui-contracts/
  ui-web/
  ui-mobile/
  telemetry/
  feature-flags/
  dev-only/
  test/

tools/
  cli/
  telemetry-collector/
```

The web app is deployed to Vercel. The mobile app uses Expo development builds and EAS profiles for staging/production. The telemetry collector is local/dev/test tooling only. The baseline trace viewer is integrated into the web app for local/test debugging and is not registered in staging/production route trees.

Package boundaries are enforced mechanically with ESLint import rules and dependency-cruiser. Each package has a clear job:

```txt
core          pure TypeScript primitives only
domain        product/domain schemas and logic
env           all typed config access
tokens        design tokens and themes
ui-*          platform-specific UI implementations
telemetry     typed journey/span/event model
dev-only      local/test-only helpers
test          test-only factories/helpers
convex        canonical backend
```

Apps may consume approved package APIs, but packages must not import app code. Production code may not import `@starter/test` or dev-only utilities. Web and mobile stay separate implementations, but share contracts, routes/screen manifest, test IDs, copy keys, tokens, form schemas, telemetry contracts, and domain rules.

## 3. Backend, Auth, and Data Model

Convex is the canonical backend. It owns schema, database access, queries, mutations, actions, authorization checks, live updates, and backend-side validation. Clerk owns real runtime authentication, but Clerk IDs do not leak through the domain model.

The app uses an internal Convex `users` table as the app identity boundary:

```txt
users
  externalAuthProvider: "clerk" | "test"
  externalAuthId
  email?
  displayName?
  imageUrl?
  lastSeenAt?
  createdAt
  updatedAt
```

Domain records reference internal user IDs:

```txt
projects.ownerUserId: Id<"users">
```

The seed domain is `projects` plus user profile. It is user-owned only. Organizations, workspaces, memberships, roles, invitations, and billing are explicitly deferred as a later specialization path.

The seed project model demonstrates ownership, indexed queries, pagination, form validation, route params, edit/detail behavior, archive behavior, and authorization checks:

```txt
projects
  ownerUserId
  name
  description?
  status: "active" | "archived"
  createdAt
  updatedAt
```

The seed app uses archive behavior, not hard delete.

Auth model:

```txt
local/test    deterministic auth, test users, local user switcher
staging       real Clerk staging instance
production    real Clerk production instance
```

Protected app routes render only after both Clerk auth and Convex internal-user bootstrap are complete. The app calls an explicit `users.ensureCurrentUser` mutation after auth readiness. Clerk webhooks are out of scope for the baseline.

Convex organization:

```txt
convex/projects.ts           public queries/mutations
convex/users.ts              public user/bootstrap API
convex/model/projects.ts     internal data/domain helpers
convex/model/users.ts
convex/validators/projects.ts
convex/validators/users.ts
convex/internal/seed.ts
```

Client apps import only from `convex/_generated/api`.

Validation ownership is deliberately split:

```txt
Convex validators     backend trust boundary
Zod schemas           frontend/domain form UX
Parity tests          constraints that must stay aligned
```

Convex live updates are first-class. TanStack Query, SWR, Redux, Apollo, and generic server-state caches are not included by default.

## 4. Web and Mobile App Shape

The web app uses:

```txt
Vite
React
TanStack Router
Clerk React defaults
Convex React client
```

TanStack Start is documented as a possible future option, but not part of the baseline. The web app stays lean, static-build friendly, and optimized for small bundles/page weight. Convex live queries provide realtime behavior directly.

The mobile app uses:

```txt
Expo
Expo Router
Expo development builds
Clerk Expo defaults
Convex React Native client
```

Expo Go is out of scope. iOS and Android are both first-class. The app uses Expo prebuild/development-build workflows where useful, but generated `ios/` and `android/` folders are not committed at baseline. Lightweight prebuild/config checks run in normal CI; full native builds/smokes run in mobile/release workflows as runner stability allows.

Routing is conceptually shared through a route/screen manifest, but implemented natively per platform:

```txt
web:     TanStack Router
mobile:  Expo Router
shared:  @starter/core route/screen keys
```

Protected web routes live under `/app/...`:

```txt
/
/sign-in
/sign-up
/app
/app/projects
/app/projects/$projectId
/app/profile
```

The mobile app mirrors the same conceptual screens.

The root route is minimal:

```txt
signed out -> minimal welcome + sign in/up
signed in  -> redirect to /app
```

The signed-in shell uses:

```txt
web:     simple top navigation
mobile:  bottom tabs
```

Core sections:

```txt
Home
Projects
Profile
```

The seed vertical slice is intentionally small but complete:

```txt
project list
project pagination/load more pattern
create project
project detail/edit
archive project
loading/empty/error/offline states
ownership and forbidden states
web/mobile parity
telemetry for critical flow
tests across layers
```

The signed-in home is lightweight: current user summary, environment/build badge, recent projects summary, local/test trace viewer link, and diagnostics/about link. Diagnostics live inside profile/about at baseline.

## 5. Shared UI and Design System

The template uses an in-house design system by default. It does not include Tamagui, NativeWind, gluestack-ui, React Native Reusables, Storybook, styled-components, or Emotion as baseline dependencies.

The design system shape is:

```txt
@starter/tokens        themes, semantic tokens, platform token exports
@starter/ui-contracts  shared component variants/prop contracts
@starter/ui-web        React DOM implementations
@starter/ui-mobile     React Native implementations
```

Web and mobile do not share a single rendered component implementation. They share the same design language, naming model, tokens, variants, and behavior contracts.

Common primitives exist on both platforms from day one:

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
```

Forms use React Hook Form and Zod. The project form shares schema and field metadata, but renders through platform-specific form components.

Tokens are TypeScript-first and include primitive and semantic layers:

```txt
color
spacing
typography
radius
shadow/elevation
motion
layout
interaction states
platform adjustments
```

Components use semantic tokens, not raw primitive colors. Apps should not hardcode colors or bypass UI primitives for common controls.

Light and dark themes are supported from day one:

```txt
system
light
dark
```

Theme preference is persisted through approved storage wrappers only.

Styling implementation:

```txt
web:     CSS Modules + token CSS variables
mobile:  React Native StyleSheet + token helpers
```

Lucide is the default icon family on both platforms, but wrapped by `ui-web` and `ui-mobile`. Apps do not import icon packages directly.

A local/test-only component gallery exists inside each app. It uses real app providers and UI packages. Storybook is out of scope for baseline. Gallery routes/screens are blocked from staging/production.

Accessibility is part of the component contract: labels, roles, focus states, error states, touch targets, and accessibility checks are included in verification where practical.

## 6. Configuration and Environments

All configuration is explicitly typed and validated. Missing required config fails loudly. Optional config must be marked optional in schema. Silent config failure is not acceptable.

The repo uses four app environments:

```txt
local
test
staging
production
```

Branch/environment mapping:

```txt
local       local scripts, local Convex, deterministic auth
test        CI/test suites, deterministic auth
staging     main branch, real Clerk staging, real Convex staging, Vercel staging/preview
production  prod branch, real Clerk production, real Convex production, Vercel production
```

The app uses an explicit environment variable:

```txt
APP_ENV=local | test | staging | production
```

`NODE_ENV` is not used for app behavior. It remains only a runtime/bundler optimization signal.

Raw env access is forbidden outside env boundary modules:

```txt
no process.env outside env package
no import.meta.env outside web env boundary
no direct VITE_* reads in app code
no direct EXPO_PUBLIC_* reads in app code
```

App code imports typed config objects.

The env package owns a typed env matrix:

```txt
variable name
description
required environments
optional/required status
public/private classification
destination: web/mobile/convex/ci/vercel/eas
validation rules
```

This matrix drives:

```txt
runtime/build validation
generated env examples
docs/generated/env-contract.md
provisioning prompts/actions
CI checks
```

Public env examples are split by surface where runtime needs differ, but generated from the typed schema:

```txt
.env.example
apps/web/.env.example
apps/mobile/.env.example
convex/.env.example if needed
```

Real env files are never committed:

```txt
.env.local ignored
.env.*.local ignored
real .env.staging forbidden
real .env.production forbidden
```

Mobile uses typed `app.config.ts`, not untyped critical `app.json`. Expo config validates app name, slug, scheme, bundle ID, Android package, public config, and EAS project ID where applicable.

Dev/test-only flags, deterministic auth, local user switcher, component gallery, and local-only helpers must be mechanically impossible to include in staging/production builds.

## 7. Bootstrap, Local Tooling, and Scripts

The command surface stays small:

```txt
./scripts/start
./scripts/doctor
./scripts/verify
./scripts/provision
./scripts/customize
./scripts/status
./scripts/stop
./scripts/reset-local
./scripts/seed
```

Scripts use a hybrid implementation:

```txt
shell shims      early bootstrap when Node/pnpm may not exist
TypeScript CLI   real logic after toolchain is available
```

The main CLI logic lives under `tools/cli` and is typed/tested.

`./scripts/start` defaults to local mode:

```txt
local Convex
deterministic auth
seed data on first run only
web app
mobile app/dev server
telemetry collector
trace viewer
no Clerk/Convex cloud/Vercel account required
```

`start` first runs a fast required `doctor` subset. Full `doctor` is available manually and supports structured output.

Bootstrap offers two modes:

```txt
guided install
  installs safe missing tools where possible and asks before heavier/system changes

diagnose only
  inspects machine and prints exact commands without changing system state
```

Xcode and Android Studio/SDK are detected and reported as required, but not installed automatically. Maestro CLI is required baseline tooling and may be installed in guided mode. Playwright browsers may also be installed in guided mode. Full Android/iOS tooling setup is documented, not deeply automated.

Local process orchestration:

```txt
./scripts/start          foreground/proc-runner path
./scripts/start --tmux   optional named tmux session
./scripts/status         health, ports, URLs
./scripts/stop           stop repo-managed services
```

tmux is optional and script-managed only. Docs must include strict tmux hygiene: use repo session names, inspect before starting, stop with repo scripts, and do not leave stale sessions.

Ports are fixed by default and centrally declared. Port conflicts fail clearly. Silent random fallback ports are avoided. Explicit overrides are allowed only when written to generated local state.

LAN testing is first-class but opt-in:

```txt
./scripts/start --lan
./scripts/status --lan
```

LAN mode detects local IP, binds safe services to `0.0.0.0` where appropriate, prints LAN URLs, validates reachability where practical, and warns about local network exposure. LAN mode is local/dev only.

`./scripts/customize` is separate from provisioning and handles project identity: package scope, app name, title, mobile bundle IDs, scheme, Vercel/Convex naming, and README title. `start` detects uncustomized template state and offers to run customization, but users can skip and run the default starter.

## 8. Testing, Verification, and CI

`./scripts/verify` is the primary quality gate. It composes the same checks used in CI and supports modes:

```txt
./scripts/verify
./scripts/verify --fast
./scripts/verify --changed
./scripts/verify --ci
./scripts/verify --public-release
```

Local hooks stay fast. CI is the full authority.

Local hooks:

```txt
pre-commit:
  staged gitleaks scan
  format staged files
  lint staged files
  no forbidden files
  no JS/JSX source files
  no raw env access

pre-push:
  fast changed/affected gate
```

CI jobs are split for clear failure surfaces:

```txt
ci:structure
ci:quality
ci:test
ci:e2e-web
ci:e2e-mobile
ci:security
ci:build
```

Web E2E runs on every PR. Mobile E2E starts as manual, scheduled, and release-gated until runner stability is proven. Both iOS and Android are first-class mobile targets and should have smoke coverage.

Test stack:

```txt
Vitest      shared packages, web, Convex tests, env/config
Jest        allowed for React Native component tests where smoother
RNTL        mobile component tests
Playwright  web E2E/smoke
Maestro     mobile E2E/smoke
convex-test backend tests
```

Tests are colocated for unit/component/backend code and app-level for E2E:

```txt
*.test.ts
*.test.tsx
*.spec.ts
*.maestro.yaml
```

Seed coverage includes:

```txt
env validation
project form validation
Convex auth required
ownership/forbidden behavior
project list/create/edit/archive
loading/empty/error/offline states
web desktop/mobile viewport smoke
iOS and Android smoke
telemetry events for critical flows
```

Snapshots are restricted. No broad UI snapshots. Prefer semantic assertions. Screenshots are diagnostic artifacts, not pixel-diff gates.

Performance baseline:

```txt
web seed app targets Lighthouse 100
Lighthouse runs on PRs where feasible
bundle reports/visualizer artifacts generated
forbidden heavy deps blocked
precise byte budgets can start warning/reporting until seed stabilizes
```

Mobile uses a pragmatic scorecard: successful development build startup, clean smoke flow, no obvious warnings, Hermes where appropriate, responsive create/archive flow, and profiling guidance.

Generated reports are committed only when template-safe and sanitized:

```txt
docs/generated/schema-summary.md
docs/generated/env-contract.md
docs/generated/package-boundaries.md
docs/generated/route-map.md
docs/generated/dependency-inventory.md
docs/generated/parity-report.md
```

Machine-specific state lives under ignored `.local/generated`.

## 9. Telemetry, Observability, and Trace Viewer

The template is trace-first and journey-centric. Traditional uncorrelated logging is not considered sufficient.

Core principle:

```txt
Logs are not the unit of observability.
Journeys/traces are the unit of observability.
```

The goal is to reconstruct a user's journey as a timeline/waterfall when debugging bugs, errors, and confusing behavior. Telemetry should be lower-volume, high-cardinality, highly correlated, and rich in safe context.

Every meaningful user action, route/screen transition, mutation, backend operation, error, and important state transition should carry correlation context:

```txt
traceId
sessionId
internal user id when authenticated
environment
platform
app version/build metadata
route/screen
operation name
safe domain ids
timestamp
duration/status where relevant
```

Telemetry is schema-driven. Arbitrary payload logging is forbidden. Event builders define allowed fields and redaction behavior. Prefer safe derived values over raw state, for example `nameLength` rather than project name unless the raw value is explicitly needed and safe.

The shared telemetry package includes:

```txt
typed event/span/journey model
trace/session context
event builders
redaction helpers
safe state snapshot helpers
adapter interfaces
local/test adapter shape
```

OpenTelemetry is not a baseline dependency. It is a future adapter path. Honeycomb is a strong future candidate for production high-cardinality trace analysis; Sentry remains a possible future error/replay adapter. No paid observability vendor is required for v0.

Local/test telemetry flows through:

```txt
tools/telemetry-collector
  HTTP ingest
  SQLite storage
  redaction validation
  trace/session query API

apps/web /app/telemetry
  local/test viewer route
  timeline/waterfall UI
  events, spans, errors, safe state snapshots
```

Telemetry observes Convex and app behavior; it does not store telemetry in Convex application tables by default.

Ad hoc logging is restricted:

```txt
no console.log in production code
no raw vendor SDK calls outside telemetry adapters
no telemetry without correlation context
no unredacted payload/state capture
```

Product analytics is out of scope for baseline. It may later reuse context plumbing, but remains conceptually separate from operational telemetry.

## 10. Security, Privacy, and Supply Chain

Security is part of the starter's default operating model, not a later checklist.

Baseline security controls:

```txt
secret scanning
typed env validation
no real env files committed
deployment env checks
auth boundary tests
runtime dependency audit
dependency license policy
forbidden-file checks
telemetry redaction
web security headers
mobile secure-storage wrapper
no local/test auth in staging/prod
```

`docs/SECURITY.md` includes a lightweight threat model section covering assets, trust boundaries, likely abuse cases, controls, and known gaps. A separate threat model doc can be split out later if the product grows.

`docs/PRIVACY.md` is engineering privacy guidance, not legal policy boilerplate. It covers telemetry redaction, PII handling, safe state snapshots, storage policies, auth/session boundaries, and template limitations.

Storage rules:

```txt
web:
  Clerk owns session handling
  no tokens in localStorage/sessionStorage
  direct browser storage access forbidden
  typed wrapper only for non-sensitive UI preferences

mobile:
  Expo-first package policy
  expo-secure-store behind approved wrapper
  no direct SecureStore imports across app code
  secure storage only for small sensitive values
```

Mobile requests zero sensitive permissions at baseline: no camera, location, contacts, notifications, microphone, or photo library. Push notifications are deferred.

Supply chain posture:

```txt
Apache-2.0 license
workspace packages private
pnpm-lock.yaml committed
frozen lockfile in CI
Node/pnpm pinned via mise/packageManager
exact versions for core/platform/runtime deps
no latest/*/broad unconstrained ranges
Dependabot grouped updates
dependency build scripts require explicit approval
dependency license checks in verify
```

Allowed licenses generally include MIT, Apache-2.0, BSD, ISC, and 0BSD. GPL/AGPL/unknown/custom restrictive runtime deps are blocked by default. Review-required licenses fail verification until explicitly approved.

Secret scanning uses `gitleaks` only at baseline. It runs in pre-commit, CI, and stronger public-release mode. Public release verification runs a bounded latest-revision gitleaks scan, verifies Git history is reachable, and scans the current tracked tree for publish blockers.

Public-release checks include secrets, personal paths, real vendor IDs, private URLs, LAN IPs, local traces/logs/screenshots, machine-specific generated state, license presence, and docs link validity.

## 11. Deployment, Release, and Public Template Publishing

The repo uses explicit environment branches:

```txt
main  -> staging
prod  -> production
```

Release flow:

```txt
feature branch -> PR -> main
main deploys staging/preview
validated main -> PR into prod
prod deploys production
```

No direct pushes to `main` or `prod`. Full verification is required before merging to `main`. Full verification plus release/public-safety checks are required before merging to `prod`.

Web deployment:

```txt
apps/web
Vite static build
Vercel deployment target
main -> staging/preview
prod -> production
```

Root `vercel.json` can contain repo-safe settings only. Project-specific settings and env vars are handled by provisioning. No real Vercel IDs or env values are committed.

Convex resources:

```txt
local       local Convex deployment
test        isolated local/test backend
staging     dedicated Convex staging deployment/project
production  dedicated Convex production deployment/project
```

Clerk resources:

```txt
local/test   deterministic auth
staging      dedicated Clerk staging/development instance
production   dedicated Clerk production instance
```

Mobile deployment/builds:

```txt
local/dev    Expo development builds
staging      EAS staging/internal profile
production   EAS production profile
```

Mobile release may require manual approval even after a `prod` merge.

Public template stance:

```txt
GitHub template repository
Apache-2.0 license
public source, no contribution workflow baseline
no CODEOWNERS
workspace packages private
```

The README supports both "Use this template" and clone flows. `./scripts/customize` handles project identity after copy/clone.

GitHub Actions:

```txt
ci.yml
public-release.yml
mobile-e2e.yml
```

`public-release.yml` runs on `prod` and manually. Mobile E2E runs manually, on schedule, and in release/prod flows as stability allows.

Public v0 is local-first. It does not require fully complete cloud provisioning. The immediate post-v0 milestone is to flesh out guided provisioning for Clerk, Convex, Vercel, and EAS.

## 12. Documentation System and v0 Scope

Documentation follows the `document-codebase` model.

Structure:

```txt
README.md        short human entrypoint and quickstart
AGENTS.md        concise agent map
ARCHITECTURE.md  high-level system/domain map
docs/            source of truth
```

README stays under roughly 150-200 lines and covers what the template is, quickstart, core stack, commands, what gets created, docs map, and license.

`AGENTS.md` is the stable agent entrypoint. It explains operating rules, commands, boundaries, where to read next, and completion checks. It links out rather than becoming an encyclopedia.

Docs include focused standards and references:

```txt
docs/CONFIGURATION.md
docs/DEPLOYMENT.md
docs/TESTING.md
docs/FRONTEND.md
docs/MOBILE.md
docs/BACKEND.md
docs/SECURITY.md
docs/PRIVACY.md
docs/RELIABILITY.md
docs/QUALITY.md
docs/DEPENDENCIES.md
docs/RELEASES.md
docs/design-docs/
docs/product-specs/
docs/exec-plans/
docs/generated/
```

Generated docs are committed only when sanitized/template-safe. Machine-specific generated state belongs under ignored local paths such as `.local/generated`.

No docs website at baseline. Markdown only.

Public v0 acceptance:

```txt
one-command local start on macOS
web app runnable
mobile app runnable through development builds
both iOS and Android smoke paths defined
local Convex working
deterministic auth working
test user switcher working
seed projects flow working
shared tokens/UI primitives working
strict TypeScript passing
verify gate passing
basic CI present
Lighthouse baseline clean
public-release check passing
docs foundation present
```

Deferred but explicitly planned after v0:

```txt
full guided cloud provisioning
full EAS cloud release flow
vendor telemetry adapters
SaaS org/workspace specialization
webhooks
background jobs
push notifications
offline-first behavior
formal contribution workflow
docs site
```

## 13. Implementation Phase Direction

The implementation should build guardrails before growing app code.

Recommended phase order:

```txt
Phase 1: repo skeleton, tooling, docs, strict TypeScript, verify shell.
Phase 2: shared foundation packages: env, core, tokens, UI contracts, errors, feature flags, telemetry contracts.
Phase 3: Convex local backend, deterministic auth, seed projects.
Phase 4: web app vertical slice.
Phase 5: mobile app vertical slice.
Phase 6: telemetry collector and trace viewer.
Phase 7: CI, security, and public-release gates.
Phase 8: cloud provisioning for Clerk, Convex, Vercel, and EAS.
```

Telemetry contracts, context, event builders, redaction helpers, and adapter interfaces belong in the shared foundation phase. The local SQLite collector and trace viewer come later as a dedicated tooling phase.

## 14. Open Follow-Ups for Implementation Planning

The design intentionally leaves implementation details for the planning phase:

- Exact package versions after current ecosystem checks.
- Exact pnpm/Turborepo/mise configuration.
- Exact Convex local deployment command flow.
- Exact Clerk deterministic auth test-mode implementation.
- Exact mobile development-build command flow.
- Exact Lighthouse CI setup and thresholds.
- Exact dependency/license scanner tooling.
- Exact telemetry collector SQLite schema.
- Exact generated-doc commands and drift checks.

These are execution-plan details, not design blockers.
