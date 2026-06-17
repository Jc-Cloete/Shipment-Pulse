# Project Starter Brainstorming Log

Status: Active brainstorm
Last updated: 2026-06-15

## Purpose

Keep a simple record of question and answer rounds while designing an agent-first 2026 project starter template. This is not the final spec. It is a lightweight memory aid so future work can resume from the current decisions and open questions.

## Working Goal

Design a minimal but strong project starter template optimized for coding agents. The starter should make it difficult to create invalid states, easy to provision infrastructure, and fast to evolve into a real product.

## Implementation Progress

Phases 1-7 are now implemented: repository skeleton/tooling, shared foundation packages, Convex auth backend, web vertical slice, mobile vertical slice, local telemetry collector/viewer tooling, and CI/security/public-release hardening. The current implementation hosts the trace viewer inside the web app at `/app/telemetry` for local/test only; earlier Q/A that preferred a separate viewer app is preserved as design context and possible future specialization.

## Decisions So Far

### 1. Core Product Goal

Question: What is the high-level aim?

Answer: Build the strongest possible malleable foundation for future coding agents to clone, provision, run, verify, and mold into an end product.

Decision:

- Optimize for coding agents first, not human marketing consumption.
- Keep human-facing communication primarily in `README.md`.
- Treat deeper docs as an agent-facing factory and operating system.

### 2. Backend and Auth

Question: What backend and auth providers should anchor the template?

Answer: Convex for backend and database, Clerk for auth.

Decision:

- Convex is the canonical backend, data model, server function layer, and generated API surface.
- Clerk is the default auth provider.
- Use real Clerk for runtime environments.
- Use deterministic test-auth mode for automated tests, with a small optional real-Clerk smoke test.

### 3. Platform Scope

Question: Should the starter go anywhere, including desktop, or focus on web and mobile?

Answer: Initial broad platform ambition was narrowed to web and mobile.

Decision:

- Focus on web and mobile from day one.
- Do not optimize for desktop support initially.
- Keep architecture portable enough that desktop can be added later if needed.

### 4. App Structure

Question: Should mobile be a future adapter path or runnable from day one?

Answer: Web and mobile should both be runnable from day one.

Decision:

- Use a monorepo with separate runnable apps:
  - `apps/web`
  - `apps/mobile`
- Share backend, domain contracts, validation, tooling, and docs.
- Avoid forcing every UI decision through a lowest-common-denominator abstraction.

### 5. Testing Philosophy

Question: What testing infrastructure should exist from the beginning?

Answer: The template should include test infrastructure across useful levels.

Decision:

- Include a one-script verification gate.
- Include type checks, linting, boundary checks, unit tests, backend tests, component tests, E2E/smoke tests, docs checks, and secret scans.
- Use Maestro for mobile E2E.
- Use Convex test tooling for backend logic.
- Use deterministic auth for most automated tests.

### 6. Documentation Model

Question: How should docs be structured?

Answer: Use `document-codebase` as the gold standard.

Decision:

- `README.md` is the short human-facing entrypoint.
- `AGENTS.md` is the concise agent map.
- `docs/` is the source of truth for architecture, standards, plans, quality, security, reliability, and generated references.
- Mechanical docs checks should prevent broken links, missing canonical docs, stale generated artifacts, and drift.

### 7. Type Safety Rules

Question: Should `unknown` be banned with `any`?

Answer: `any` should be banned. `unknown` should be allowed only at trust boundaries before validation.

Decision:

- No `any`.
- `unknown` is allowed only inside boundary/parsing modules.
- Validated domain types must leave every boundary.
- Prevent unvalidated external data from leaking into application code.

### 8. Bootstrap Target

Question: Should setup be cross-platform from day one?

Answer: macOS first, but Linux should remain a future target.

Decision:

- Optimize the first bootstrap path for macOS.
- Keep scripts and tooling Linux-conscious so Linux support can be added without a rewrite.
- Accept that iOS development makes macOS unavoidable for the first-class path.

### 9. Runtime and Package Manager

Question: What JavaScript runtime and package manager should be used?

Answer: Node LTS and pnpm.

Decision:

- Use Node LTS.
- Use pnpm.
- Avoid Bun-first for now to reduce compatibility risk with Convex, Clerk, Expo, Vercel, Playwright, Maestro, and CI.
- Consider `mise` for pinning and installing local developer tools.

### 10. Monorepo Task Layer

Question: What should coordinate workspace tasks?

Answer: Prefer pnpm workspaces with Turborepo and mise.

Decision:

- Use pnpm workspaces.
- Use Turborepo for task orchestration and caching.
- Use pnpm catalogs for dependency version control.
- Avoid Nx initially to reduce framework surface area for agents.

## Active Exploration Notes

### 11. Cross-Platform UI Package

Question: Are there serious contenders for a truly cross-platform component package?

Answer: There are credible contenders, but none are free. The main options under consideration are:

- Tamagui for a full universal UI/styling system with compiler support.
- NativeWind or Uniwind-style utility styling with React Native Web where appropriate.
- gluestack-ui or React Native Reusables for copy-owned component patterns.
- React Native Paper for Material Design-oriented mobile-first components with web support.
- React Strict DOM as a promising lower-level direction, but likely not the safest default for a starter template yet.

Current leaning:

- Do not use a single fully universal component implementation by default.
- Share as much as practical without forcing web and mobile through the same renderer abstraction.
- Provide shared design tokens and semantic component contracts.
- Provide platform-specific component implementations for common controls on both sides.
- Ensure `apps/web` and `apps/mobile` consume the same token package and component naming model by default.
- Leave the starter structured so a project can opt into Tamagui, NativeWind, gluestack-ui, or another UI layer deliberately.

### 12. Shared UI Foundation Decision

Question: Should the starter pay some default overhead to reduce visual and interaction drift between web and mobile?

Answer: Yes. Consistency between web and mobile is important enough to justify shared UI infrastructure.

Decision:

- Create a shared design-system foundation rather than leaving each app to improvise.
- Share tokens for color, spacing, typography, radius, shadow/elevation, motion, and sizing.
- Share semantic component contracts for common controls, even if the actual implementation is platform-specific.
- Include common web and mobile UI controls from day one:
  - buttons
  - inputs
  - form fields
  - labels and validation messages
  - common containers
  - screen/page layout primitives
  - loading, empty, and error states
- Make the default path consistent for agents working in either app.
- Use linting, import boundaries, docs, and component examples to steer agents toward these primitives before custom UI.

## Current Open Question

Which UI foundation should implement the shared tokens and platform-specific controls: a minimal in-house design-system package, a NativeWind/Tailwind-based stack, Tamagui, or a copy-owned component approach such as gluestack-ui or React Native Reusables?

### 13. UI Foundation Choice

Question: Should the shared UI foundation use an external universal UI/styling framework or an in-house semantic design-system layer?

Answer: Use an in-house foundation.

Decision:

- Build a minimal in-house token and variant API as the default UI language.
- Avoid Tamagui, NativeWind, gluestack-ui, and React Native Reusables as default dependencies.
- Keep web and mobile implementations platform-specific, but make their public component vocabulary consistent.
- Prefer semantic component props over utility-class styling for the starter baseline.
- Example target vocabulary:
  - `Button` with `variant`, `size`, `tone`, and state props.
  - `Field` or `FormField` with label, help text, error state, and validation message.
  - `Screen`, `Stack`, `Container`, and state components for common layout.
- Agents should reach for starter-provided primitives first and only create custom UI when the primitives cannot express the required behavior.

### 14. Starter App Content

Question: Should the template include an example vertical slice or stay close to an empty shell?

Answer: Include a lean example, but keep it focused on being an excellent example of intended code practices.

Decision:

- Include a small real vertical slice rather than a blank shell.
- Treat the slice as the steering vector for future agents.
- Keep the feature scope intentionally lean.
- Use the example to demonstrate:
  - auth boundaries
  - Convex schema/functions
  - shared validation
  - typed frontend-to-backend calls
  - in-house UI primitives
  - loading, empty, and error states
  - deterministic test auth
  - unit, component, backend, and E2E test patterns
  - boundary and import discipline
- Avoid turning the seed app into a demo product or feature showcase.

### 15. Seed Domain Choice

Question: Should the seed domain be generic, or should it model a more opinionated starter SaaS shape?

Answer: Use a generic but slightly SaaS-shaped domain.

Decision:

- Use `projects` plus a user profile as the seed domain.
- Avoid heavier organization/team/billing concepts in the baseline.
- The seed domain should demonstrate ownership, auth checks, CRUD, validation, UI states, and tests.
- Keep the data model small enough that future agents can replace it without fighting the template.

### 16. Web Routing and Framework

Question: Should the web app use TanStack Router only, or TanStack Start?

Answer: TanStack Start is worth knowing about, but it currently feels heavier than the starter needs.

Decision:

- Do not choose TanStack Start as the default yet.
- Current leaning is Vite React with TanStack Router for `apps/web`.
- Use Expo Router for `apps/mobile`.
- Keep a shared route manifest/spec so web and mobile preserve conceptual parity.
- Convex live updates should be a first-class product pattern and do not require TanStack Start.
- Convex remains the canonical backend for schema, data, mutations, queries, auth checks, and business logic.
- Optimize the web app for high frontend performance, low bundle size, small page weight, code splitting, and clear route boundaries.
- Keep TanStack Start as a documented future option if SSR, streaming, server routes, or full-document rendering become product requirements.

### 17. Local and Cloud Bootstrap Modes

Question: Should first-run setup require cloud resources, or should the starter run locally first?

Answer: First-run should default to a fully local mode with deterministic auth.

Decision:

- `./scripts/start` defaults to local mode.
- Local mode should run with:
  - local Convex deployment
  - deterministic dev/test auth
  - seeded data
  - runnable web app
  - runnable mobile app
  - no Clerk, Convex cloud, or Vercel account required
- `./scripts/provision` is the explicit opt-in path for real cloud resources.
- Cloud-dev mode should wire:
  - real Clerk
  - Convex cloud development deployment
  - Vercel project link
  - validated environment variables
- `./scripts/verify`, CI, and production/staging build scripts must fail if deterministic auth, local-only env vars, or test-only bypasses are enabled outside local/test modes.
- Deterministic auth is a development and test convenience only. It must be mechanically impossible to deploy accidentally.

### 18. Environment and Configuration Model

Question: Should branch-to-environment behavior and configuration validation be enforced from day one?

Answer: Yes. Configuration should be explicit, typed, and fail-fast across build time, runtime, and scripts.

Decision:

- Use four explicit environments:
  - `local`
  - `test`
  - `staging`
  - `production`
- Map branches and deployment targets:
  - `local`: `./scripts/start`, local Convex, deterministic auth.
  - `test`: CI/test suites, isolated local/mock backends, deterministic auth.
  - `staging`: `main` branch, real Clerk, real Convex staging/development deployment, Vercel staging/preview behavior.
  - `production`: `prod` branch, real Clerk, real Convex production deployment, Vercel production.
- Enforce `main` as staging and `prod` as production.
- Add CI/build checks that fail on branch/environment mismatches.
- All configuration values must be explicitly typed and validated.
- Missing required config must fail loudly.
- Optional config must be explicitly marked optional in schema.
- No raw `process.env` outside configuration boundary modules.
- No raw `import.meta.env` outside frontend configuration boundary modules.
- Mobile public config and server/private config must be separate.
- Local/test-only flags must be impossible to use in staging or production builds.

### 19. Domain Validation Ownership

Question: Should Convex validators or shared frontend schemas be the single canonical source for domain validation?

Answer: Keep backend and frontend validation separate, but enforce parity with tests.

Decision:

- Convex validators remain canonical for Convex schema, queries, mutations, actions, and backend trust boundaries.
- Frontend form validation schemas live in shared application/domain packages where they can express UX-specific rules.
- The two layers should not be assumed identical.
- Add parity tests for shared fields and constraints that must stay aligned.
- Any intentional divergence between backend validation and frontend form validation must be documented near the schemas or in validation docs.

### 20. Git Hooks and Local Feedback

Question: Should local hooks run the full verification gate or a faster scoped gate?

Answer: Keep local hooks fast and let CI be the full authority.

Decision:

- Use local hooks to protect against obvious mistakes without slowing down every commit or push.
- Optimize local feedback loops because coding agents rely on fast iteration.
- Candidate tools:
  - `lefthook` for hook orchestration.
  - `gitleaks` for staged secret scanning.
  - `lint-staged` for scoped formatting and linting.
- Pre-commit should run fast checks such as:
  - staged secret scan
  - format staged files
  - lint staged files
  - no forbidden files
  - no JavaScript source files
  - no raw env access
- Pre-push should run a fast changed-files or affected-project gate.
- CI remains responsible for the full `./scripts/verify` gate.
- The full gate must still be easy to run locally before opening or merging a PR.

### 21. CI Verification Shape

Question: Should mobile E2E be required on every PR from day one?

Answer: No. Use web E2E on PRs and make mobile E2E manual, scheduled, and release-gated first.

Decision:

- Split CI into precise jobs so agents get clear failure surfaces.
- Candidate CI jobs:
  - `ci:structure`: docs, package boundaries, forbidden files, no JavaScript source, no raw env access.
  - `ci:quality`: format, lint, typecheck, boundary checks.
  - `ci:test`: unit, Convex backend, and component tests.
  - `ci:e2e-web`: Playwright smoke tests.
  - `ci:e2e-mobile`: Maestro smoke tests.
  - `ci:security`: gitleaks, dependency audit, secret/config policy.
  - `ci:build`: web production build, mobile build/type smoke, bundle budget.
- Run web E2E on every PR.
- Start mobile E2E as manual, scheduled, and release-gated until runner stability is proven.
- Keep `./scripts/verify` aligned with CI:
  - `./scripts/verify`
  - `./scripts/verify --fast`
  - `./scripts/verify --changed`
  - `./scripts/verify --ci`

### 22. Provisioning Philosophy

Question: Should cloud provisioning be fully automated or guided?

Answer: Use CLI-first guided automation.

Decision:

- Default to mechanical automation wherever vendor CLIs and APIs are reliable.
- Start by checking whether required CLIs are installed and authenticated.
- Use official CLIs for Convex, Clerk, Vercel, GitHub, and other supported tools where practical.
- If a manual step is unavoidable, the script should:
  - explain the exact action
  - provide the exact link or command
  - pause until the user confirms completion
  - verify the result after the manual step
- Provisioning should not end at instructions. It must finish with a verification pass.
- Write a local generated provisioning state artifact so future agents can understand what was configured and what remains manual.

### 23. Bootstrap Install Mode

Question: Should bootstrap install missing macOS tools automatically or only diagnose missing prerequisites?

Answer: Offer a clear startup choice between guided install and diagnose-only.

Decision:

- `./scripts/start` or the underlying bootstrap script should ask once at the beginning:
  - `guided install`: install safe missing tools automatically, asking before heavier or system-level changes.
  - `diagnose only`: inspect the machine and print exact commands without changing system state.
- The prompt must explain the difference succinctly before the user chooses.
- Prefer project-local devDependencies for JavaScript CLIs.
- Prefer `mise`, Homebrew, or platform package managers for system tools.
- Avoid uncontrolled global npm installs.
- Use `pnpm dlx` only where it is the clearest and safest fit.
- Required macOS checks should include Xcode CLI tools, Homebrew, mise, Node LTS, pnpm, GitHub CLI, Vercel CLI, Convex CLI, Clerk tooling if applicable, Maestro, Playwright browsers, Expo/EAS tooling, and Watchman if needed.

### 24. Mobile Runtime Target

Question: Should the mobile app optimize for Expo Go, development builds, or both?

Answer: Use Expo development builds as the supported path.

Decision:

- Do not optimize for Expo Go.
- Treat Expo Go as out of scope for the starter.
- Use Expo development builds for local mobile development and test flows.
- Design mobile bootstrap, docs, and tests around the real app runtime instead of Expo Go limitations.
- Accept the heavier setup because the template is intended as a serious foundation, not a toy mobile demo.

### 25. EAS Local Build Capability

Question: Can EAS CLI run the mobile build locally?

Answer: Yes, EAS CLI supports local builds with `eas build --local`, but this does not remove all Expo/EAS requirements.

Decision:

- Support EAS local builds as part of the mobile strategy.
- Local EAS builds still require Expo authentication.
- Local EAS builds still require local native toolchains such as Xcode, Android SDK/NDK, CocoaPods, and fastlane where applicable.
- Local EAS builds support macOS and Linux; Windows is not a first-class supported local-build target.
- Some cloud build features do not apply locally, including `--platform all`, cloud caching, configured build image/tool versions, and secret EAS environment variables.
- For day-one local development on macOS, prefer local simulator/device development builds.
- Keep EAS cloud provisioning available for team sharing, CI, internal distribution, and release workflows.

### 26. Client State Management

Question: Should the starter include a general-purpose client server-state cache?

Answer: No. Convex should be the default server-state layer.

Decision:

- Convex owns server state and live data.
- React state owns local component state.
- URL/search params own route-visible state.
- Small dedicated stores are allowed only for UI/session state when justified.
- Do not include TanStack Query, SWR, Redux, Apollo, MobX, or a custom server-data cache by default.
- The seed app should demonstrate:
  - live project list updates
  - mutation-driven create/edit/archive flows
  - optimistic UI only where appropriate
  - explicit loading, empty, and error states
  - route-level data boundaries
  - no duplicated client-side source of truth for server data

### 27. Form Stack

Question: What should be the default form stack across web and mobile?

Answer: Use React Hook Form and Zod.

Decision:

- Use React Hook Form for web and mobile forms.
- Use Zod for frontend/domain form schemas and inferred form types.
- Keep Convex validators as the backend trust-boundary validation source.
- Use parity tests for shared constraints that must remain aligned between Zod schemas and Convex validators.
- Wrap platform-specific controls with consistent in-house form primitives.
- Agents should follow one documented form pattern across both apps.

### 28. Convex Code Organization and Seed Data Behavior

Question: How should Convex backend code be organized, and should the seed project support hard delete?

Answer: Use clear Convex module boundaries and archive-only behavior in the seed app.

Decision:

- Organize Convex code with separate public API files, model helpers, validators, and internal utilities.
- Candidate shape:
  - `convex/schema.ts`
  - `convex/auth.config.ts`
  - `convex/projects.ts`
  - `convex/users.ts`
  - `convex/model/projects.ts`
  - `convex/model/users.ts`
  - `convex/validators/projects.ts`
  - `convex/validators/users.ts`
  - `convex/internal/seed.ts`
- Public Convex files expose typed query, mutation, and action entrypoints.
- Model files hold reusable data access and domain helpers.
- Validators remain within the Convex backend boundary.
- Client apps import only from `convex/_generated/api`.
- Authorization checks happen in public entrypoints and/or guarded helpers.
- The seed `projects` domain should use archive behavior by default, not hard delete.
- Hard delete can be documented as a separate destructive-action pattern later.

### 29. Internal User Identity Model

Question: Should domain data reference Clerk identities directly?

Answer: No. Use an internal Convex user table as the app identity boundary.

Decision:

- Create a Convex `users` table that maps external auth identities to internal app identities.
- Domain rows should reference `Id<"users">`, not raw Clerk IDs.
- Candidate user fields:
  - `externalAuthProvider`: `"clerk" | "test"`
  - `externalAuthId`
  - `email`
  - `displayName`
  - `imageUrl`
  - `createdAt`
  - `updatedAt`
- Deterministic test auth and real Clerk auth should both map into the same internal user model.
- Add auth helpers such as:
  - `getCurrentUser(ctx)`
  - `requireCurrentUser(ctx)`
  - `requireProjectOwner(ctx, projectId)`
- This keeps provider details at the boundary and promotes clean domain modeling.

### 30. Multi-User and Organization Scope

Question: Should the starter include workspaces, organizations, memberships, and roles from day one?

Answer: No. Keep the base user-owned, but explicitly document org/workspace support as a later specialization.

Decision:

- Baseline domain data is user-owned.
- `projects` should reference `ownerUserId: Id<"users">`.
- Do not include organizations, teams, workspaces, memberships, roles, invitations, or billing in the base template.
- The base should stay simple and broadly malleable.
- Add a documented future specialization path for SaaS/team products:
  - `workspaces`
  - `memberships`
  - `roles`
  - `invitations`
  - `projects.workspaceId`
  - organization-scoped auth helpers
  - workspace-aware UI shell
- This is intentionally deferred, not forgotten.

### 31. Documentation Artifact Scope

Question: Should `docs/QUICKSTART.md` duplicate the human quickstart from `README.md`?

Answer: No. Keep the human quickstart in `README.md` only.

Decision:

- `README.md` is the short human-facing entrypoint and quickstart.
- `AGENTS.md` is the concise agent map.
- `docs/` is the agent-facing operating system and source of truth.
- Avoid duplicating quickstart steps between `README.md` and docs.
- Seed canonical docs for architecture, configuration, quality, security, reliability, frontend, mobile, backend, testing, deployment, design decisions, product specs, execution plans, and generated artifacts.
- Operational details belong in focused docs such as:
  - `docs/CONFIGURATION.md`
  - `docs/DEPLOYMENT.md`
  - `docs/TESTING.md`
  - `docs/FRONTEND.md`
  - `docs/MOBILE.md`
  - `docs/BACKEND.md`

### 32. Generated Documentation Policy

Question: Should generated documentation artifacts be committed or only generated locally/CI?

Answer: Commit generated docs and enforce freshness.

Decision:

- Commit generated docs to the repository.
- Generated docs help future agents understand repo state without running the full toolchain first.
- Generated docs must include provenance metadata:
  - source command
  - generated timestamp
  - warning not to edit manually
- Candidate generated docs:
  - `docs/generated/schema-summary.md`
  - `docs/generated/env-contract.md`
  - `docs/generated/package-boundaries.md`
  - `docs/generated/route-map.md`
  - `docs/generated/dependency-inventory.md`
- `./scripts/verify` and CI should fail when generated docs are stale.

### 33. Dependency Policy

Question: Should dependency additions require written justification?

Answer: Yes for runtime dependencies. Keep dev-only dependency process lighter unless they affect tooling or CI.

Decision:

- Runtime dependency additions require a small written note in `docs/DEPENDENCIES.md`.
- Dev-only dependencies do not require the same note unless they affect tooling, CI, verification, build output, or agent workflow.
- New dependencies should be:
  - typed or type-safe in use
  - maintained
  - justified against existing capabilities
  - compatible with web/mobile targets where applicable
  - acceptable under bundle/native-size budgets
- Add a dependency inventory under `docs/generated/`.
- Add checks for forbidden dependencies, duplicated capabilities, and web bundle budget regressions.
- Dependency policy should discourage agents from installing packages for small helpers that should live in the repo.

### 34. Linting and Formatting Stack

Question: Should the starter use Prettier and ESLint typed rules, or consider Biome for speed?

Answer: Use Prettier and ESLint typed rules as the baseline. Revisit if performance becomes a real issue.

Decision:

- Use Prettier for formatting.
- Use ESLint flat config for linting and policy rules.
- Use `typescript-eslint` strict typed rules.
- Use an import-boundary tool such as `eslint-plugin-boundaries` or dependency-cruiser.
- Add custom scripts for repo-specific invariants where ESLint is the wrong tool.
- Do not use Biome by default.
- Keep Biome as a possible future pivot if lint/format speed becomes a bottleneck.
- Candidate hard rules:
  - no `any`
  - `unknown` restricted to boundary modules
  - no JavaScript or JSX source files
  - no raw env access outside env packages
  - no app-to-app imports
  - no Convex runtime imports in pure packages
  - no UI package bypass in apps for common primitives
  - no default exports except where a framework requires them
  - strict boolean expressions
  - no floating promises
  - exhaustive React hook dependencies

### 35. TypeScript Strictness

Question: Should the template use the strictest practical TypeScript settings from day one?

Answer: Yes. Strict TypeScript is central to the starter's value proposition.

Decision:

- Use strict TypeScript settings from day one.
- Candidate baseline compiler options:
  - `strict: true`
  - `noUncheckedIndexedAccess: true`
  - `exactOptionalPropertyTypes: true`
  - `noImplicitOverride: true`
  - `noPropertyAccessFromIndexSignature: true`
  - `useUnknownInCatchVariables: true`
  - `verbatimModuleSyntax: true`
  - `isolatedModules: true`
  - `moduleResolution: "bundler"` where appropriate
- Use project references/build mode so cross-package type failures are precise.
- Provide target-specific tsconfigs:
  - `tsconfig.base.json`
  - `tsconfig.node.json`
  - `tsconfig.react.json`
  - `tsconfig.react-native.json`
  - package/app-specific tsconfigs
- `pnpm typecheck` and `./scripts/verify` must make schema/contract breakage obvious.
- Accept some library-integration friction in exchange for stronger correctness.

### 36. Boundary Enforcement Tools

Question: Should package boundaries be enforced through ESLint, dependency-cruiser, or both?

Answer: Use both, with each tool covering the layer it is best at.

Decision:

- Use ESLint import/boundary rules for fast local and editor feedback.
- Use dependency-cruiser for full dependency graph validation in `./scripts/verify` and CI.
- Generate or update package-boundary documentation from the enforced graph.
- Keep rules narrow, explicit, and tied to the architecture:
  - apps cannot import from each other
  - pure packages cannot import app, React, React Native, or Convex runtime code unless explicitly allowed
  - UI implementation packages depend on tokens/contracts, not on apps
  - backend code does not import frontend UI or app code
  - tests may import test helpers, but production code may not

### 37. Release Flow and Versioning

Question: Should formal release notes, changelog tooling, and package versioning be included from day one?

Answer: Keep release process documented, but avoid formal versioning machinery at baseline.

Decision:

- Branch flow:
  - feature branch -> PR -> `main`
  - `main` deploys staging/preview
  - validated `main` -> PR into `prod`
  - `prod` deploys production
- No direct pushes to `main` or `prod`.
- `prod` changes should come through a PR from `main` or an explicit release branch.
- Full verify is required before merge to `main`.
- Full verify plus release checks are required before merge to `prod`.
- Mobile branch mapping:
  - `main` -> staging/internal profile
  - `prod` -> production profile
- Mobile release may require manual approval even after a `prod` merge.
- Include a lightweight `docs/RELEASES.md` process.
- Do not add formal changesets or package-versioning machinery at baseline.

### 38. Observability Philosophy

Question: What should the starter assume about logging, instrumentation, and debugging production behavior?

Answer: Traditional uncorrelated logging is not enough. The template should be trace-first and journey-centric.

Decision:

- Observability is a first-class template concern, not an optional vendor add-on.
- Optimize for lower-volume, high-cardinality, highly correlated telemetry.
- The goal is to reconstruct a user's journey as a timeline or waterfall when debugging bugs, errors, and confusing behavior.
- Every meaningful user action, route transition, mutation, backend operation, and important state transition should be correlated.
- Raw logs are secondary. They are useful only when attached to trace/journey context.
- Instrumentation should capture safe system-state snapshots at key points, not noisy unstructured log streams.
- Context is mandatory:
  - trace id
  - session id
  - internal user id when authenticated
  - route/screen
  - app platform
  - app version/build metadata
  - environment
  - operation name
  - relevant domain ids when safe
- Do not capture secrets, raw tokens, sensitive PII, or unrestricted application state.
- Add typed telemetry helpers and lint/import rules so agents use the standard instrumentation path instead of ad hoc `console.log`.
- Local and test modes should make traces inspectable without requiring a paid observability vendor.
- Production should be able to route the same typed telemetry model to a vendor adapter later.

### 39. Local Trace Viewer

Question: Should the starter include a local trace viewer from day one?

Answer: Yes.

Decision:

- Include a simple local trace viewer as part of the baseline.
- The trace viewer should help agents inspect user journeys, spans, events, errors, and safe state snapshots without a paid observability vendor.
- It should show a timeline/waterfall for a selected trace or session.
- It should correlate web, mobile, and Convex operations where practical.
- It should use the same typed telemetry event model as the rest of the app.
- It should be local/dev/test oriented, not a production observability backend.
- Production telemetry should still be adapter-based so projects can route events to a vendor later.

### 40. Local Telemetry Store

Question: Should the local telemetry collector use NDJSON, SQLite, or Convex tables?

Answer: Use SQLite.

Decision:

- Use SQLite for the local telemetry collector store.
- SQLite supports useful local querying/filtering for trace timelines and waterfalls.
- Do not store telemetry in Convex application tables by default.
- Telemetry should observe Convex and the apps rather than depending tightly on the same application data path.
- NDJSON can remain a debugging/export format, but not the primary local collector store.

### 41. Production Telemetry Adapter Stance

Question: Should the starter include full OpenTelemetry primitives from day one?

Answer: No. Define the starter's typed telemetry model first and keep OpenTelemetry as an adapter path.

Decision:

- The starter owns a typed telemetry event/span/journey model.
- Local/test telemetry flows to the local SQLite collector and trace viewer.
- Staging/production telemetry should use adapter interfaces.
- Do not require a paid observability vendor for baseline startup.
- Do not install full OpenTelemetry machinery by default unless the implementation plan later proves the dependency cost is justified.
- Provide a documented adapter path for OpenTelemetry and vendors such as Honeycomb, Sentry, or PostHog.
- Honeycomb is a strong future candidate for high-cardinality trace/journey analysis.
- Sentry remains a possible future error/replay adapter, not the default foundation.

### 42. Telemetry Collector and Trace Viewer Placement

Question: Should the trace viewer be a separate app or served directly by the telemetry collector?

Answer: Use a separate trace viewer app and a local collector service.

Decision:

- Add a local telemetry collector service, likely under `tools/telemetry-collector`.
- Add a separate trace viewer app, likely `apps/trace-viewer`.
- The collector responsibilities should include:
  - HTTP ingest endpoint
  - SQLite storage
  - basic redaction validation
  - trace/session query API
- The trace viewer should dogfood the web UI patterns and consume the collector query API.
- Local/test telemetry clients:
  - web app posts events to the collector
  - mobile app posts events to a LAN-accessible collector URL
  - Convex local emits events through standard helpers where feasible
- Keep collector and viewer local/dev/test oriented, not production infrastructure.

### 43. Security Documentation and Threat Model

Question: Should the starter include a separate threat model document from day one?

Answer: No. Put a lightweight threat model section inside `docs/SECURITY.md` and split it later if needed.

Decision:

- Maintain `docs/SECURITY.md` as the canonical security document at baseline.
- Include a lightweight threat model section in `docs/SECURITY.md`.
- Cover:
  - assets
  - trust boundaries
  - likely abuse cases
  - current controls
  - known gaps
- Split into a dedicated threat model document later only if product complexity justifies it.
- Baseline security controls should include secret scanning, typed env validation, telemetry redaction, auth boundary tests, dependency audit, forbidden-file checks, web security headers, mobile secure-storage conventions, and deployment checks that block local/test auth outside local/test modes.

### 44. Mobile Package and Secure Storage Policy

Question: Should the mobile app include a secure storage wrapper from day one, and what package policy should mobile use?

Answer: Yes. Use Expo packages first, including `expo-secure-store` for secure local storage.

Decision:

- Mobile dependency policy is Expo-first.
- Reach for an Expo package before third-party React Native packages when Expo provides the capability.
- Expo packages are preferred because they are integrated, reliable, well documented, and easier to manage in an Expo development-build project.
- Include a mobile secure storage wrapper from day one.
- Use `expo-secure-store` behind the wrapper for small sensitive values such as auth/session-related tokens and credentials where needed.
- Do not import `expo-secure-store` directly across app code.
- Access secure storage only through the approved wrapper.
- Do not use SecureStore for large payloads or general application cache.
- Clerk Expo auth should follow Clerk/Expo guidance and use secure storage where appropriate.

### 45. Web Storage Policy

Question: Should web local storage be restricted through a typed wrapper?

Answer: Yes. Web storage should be limited to non-sensitive UI preferences through an approved wrapper.

Decision:

- Clerk owns web session handling.
- Do not store auth tokens in `localStorage` or `sessionStorage`.
- Do not access browser storage directly across app code.
- Use a typed storage wrapper for approved non-sensitive UI preferences only.
- Allowed examples:
  - theme preference
  - dismissed local hints
  - last selected non-sensitive UI tab
- Disallowed examples:
  - auth tokens
  - user profile cache
  - domain records
  - untrusted feature flags
  - telemetry payload cache containing PII

### 46. Feature Flag Policy

Question: Should the starter include a typed feature flag layer from day one?

Answer: Yes. Include a small in-repo typed feature flag layer.

Decision:

- Add a minimal typed feature flag package.
- Do not add a feature flag vendor by default.
- Flags must be typed and declared centrally.
- Defaults must be explicit per environment.
- Production flags cannot be invented at call sites.
- Components and app code must not read raw env values for feature switches.
- Feature flags are not authorization.
- Feature flags are not secrets.
- Relevant active flags should be included in telemetry context.
- Local/test flags can come from typed config or env.
- Staging/production can use typed env/config initially.
- Provide a future adapter path for vendors such as LaunchDarkly, Statsig, or PostHog.

### 47. Accessibility Baseline

Question: Should accessibility checks be part of the verification gate from day one?

Answer: Yes.

Decision:

- Accessibility is part of the starter quality bar.
- Bake accessibility into UI primitives and tests, not only docs.
- Web baseline:
  - semantic controls
  - labels
  - keyboard focus states
  - ARIA only where appropriate
  - axe-style checks in component and/or E2E tests
- Mobile baseline:
  - `accessibilityRole`
  - `accessibilityLabel` where needed
  - touch target minimums
  - screen-reader-friendly form errors
  - component tests or lint-style checks where practical
- Shared baseline:
  - tokens include focus, error, disabled, and interaction states
  - UI primitives enforce labels where required
  - docs define accessible component usage
- Include accessibility checks in `./scripts/verify` from day one, with mobile checks allowed to start narrower and mature over time.

### 48. Design Token Scope

Question: Should the starter support light and dark themes from day one?

Answer: Yes.

Decision:

- Define design tokens as TypeScript code, not only loose CSS variables.
- Include token categories:
  - color
  - spacing
  - typography
  - radius
  - shadow/elevation
  - motion
  - layout
  - interaction states
  - platform adjustments
- Include primitive tokens and semantic tokens.
- UI components should use semantic tokens.
- Apps should not use primitive color values directly.
- Provide platform exports such as:
  - web tokens
  - mobile tokens
  - CSS variables
- Support light and dark themes from day one.
- Include theme switching and persistence through approved storage wrappers only.

### 49. Styling Implementation

Question: Should the in-house UI system use CSS Modules, vanilla-extract, or a shared style-object abstraction?

Answer: Use CSS Modules for web and React Native `StyleSheet` for mobile.

Decision:

- Web UI packages use CSS Modules.
- Mobile UI packages use React Native `StyleSheet`.
- Tokens provide typed values and CSS variable exports where needed.
- Component variants are defined in TypeScript.
- Avoid styled-components/emotion by default for bundle/runtime reasons.
- Avoid Tailwind/NativeWind because the chosen starter style is semantic in-house UI.
- Avoid inventing a shared styling framework.
- Keep styling low-magic, inspectable, and low-overhead.

### 50. Icon Policy

Question: What icon strategy should the starter use across web and mobile?

Answer: Use Lucide on both platforms, wrapped by the UI packages.

Decision:

- Use Lucide as the default icon family for web and mobile.
- Web uses the React Lucide package under `ui-web`.
- Mobile uses the React Native Lucide package under `ui-mobile`.
- Apps should not import icon packages directly.
- Expose approved icons through wrapped UI primitives or a local icon registry.
- Wrapping keeps visual consistency and allows the icon implementation to be swapped later if needed.

### 51. Asset and Brand Policy

Question: Should the starter include placeholder branding or stay fully unbranded?

Answer: Stay neutral but complete, with only minimal replaceable branding.

Decision:

- Use neutral design tokens rather than a strong brand identity.
- Include a tiny placeholder mark only where needed for auth/app shell polish.
- Make branding clearly replaceable.
- Define asset rules from day one:
  - no random remote images in app code
  - assets imported through an asset registry where practical
  - web images require dimensions and alt policy
  - mobile images require dimensions or layout constraints
  - large assets fail size budgets
  - generated images/assets include provenance
- Do not add decorative images or a marketing-style visual system to the baseline.

### 52. Generated Code Policy

Question: Should generated code such as Convex generated API files be committed?

Answer: Yes, where useful for agent context or required by normal toolchains.

Decision:

- Commit `convex/_generated`.
- Commit generated documentation under `docs/generated`.
- Generated files should include provenance headers where possible.
- Generated code is allowed only in approved generated locations.
- Manual edits to generated files are forbidden.
- `./scripts/verify` and CI should fail when generated artifacts are stale.
- Do not commit transient outputs such as coverage reports, Playwright reports, Expo local state, or build artifacts unless specifically promoted to documented evidence.

### 53. Seed Data and Fixtures

Question: Should local startup seed data automatically?

Answer: Yes, but only on first run.

Decision:

- Provide deterministic local/test fixtures.
- Candidate fixtures:
  - `test-user-1`
  - `test-user-2`
  - active project
  - archived project
  - empty-state scenario
- Fixtures must be typed.
- Seed scripts must be idempotent.
- Local seed data must be fake and safe.
- Tests must not depend on wall-clock randomness.
- Shared test factories should live in a test helper package.
- Convex seed functions should live under an internal boundary or scripts path.
- `./scripts/start` should seed local data automatically on first run only.
- Provide explicit reset commands for reseeding after first run.

### 54. Destructive Reset Safety

Question: Should destructive local reset require interactive confirmation by default?

Answer: Yes.

Decision:

- Provide guarded reset commands such as:
  - `./scripts/reset-local`
  - `./scripts/reset-local --yes`
  - `./scripts/reset-local --seed`
- Reset scripts may operate only on local/test resources.
- Reset scripts must check the active environment before deleting anything.
- Reset scripts must print target resources before reset.
- Destructive actions require interactive confirmation by default.
- `--yes` is allowed only when the script has proven the target is local/test.
- Reset scripts must never touch cloud staging or production resources.

### 55. Local Process Orchestration

Question: Should tmux be the default process orchestration path for local startup?

Answer: No. Keep tmux optional but fully supported, with strong hygiene rules.

Decision:

- `./scripts/start` should provide a plain foreground/proc-runner path.
- `./scripts/start --tmux` should start a named tmux session for agents or power users.
- Add supporting commands:
  - `./scripts/status`
  - `./scripts/stop`
- tmux must be script-managed rather than manually improvised.
- Documentation must include strong tmux hygiene rules:
  - use the repo-defined session name
  - do not create unnamed/ad hoc sessions for repo services
  - inspect existing sessions before starting a new one
  - stop repo sessions with `./scripts/stop`
  - do not leave stale sessions running after task completion
  - record ports and running services in status output
- Scripts should make it easy to attach, inspect, and clean up repo-managed sessions.

### 56. Ports and LAN Access

Question: Should local services use fixed ports or automatic fallback ports?

Answer: Use fixed ports by default and fail clearly on conflicts.

Decision:

- Define local ports centrally.
- `./scripts/start` should detect port conflicts before starting services.
- Default behavior should fail clearly on conflicts rather than silently choosing random fallback ports.
- Explicit overrides are allowed when documented and written to generated local state.
- `./scripts/status` should print all relevant URLs.
- LAN access is a first-class local development workflow.
- Startup/status output should include LAN-accessible URLs for testing from phones, tablets, or other machines on the same network.
- Mobile config should use a LAN-accessible host where needed.
- Important local URLs should include:
  - web app
  - mobile dev server
  - Convex local endpoint
  - telemetry collector
  - trace viewer
- LAN URL exposure should be easy and explicit rather than requiring manual IP lookup.

### 57. LAN Exposure Mode

Question: Should LAN exposure be enabled by default during local startup?

Answer: No. Make LAN exposure explicit with a clear command.

Decision:

- LAN testing should be easy but opt-in.
- Add a mode such as `./scripts/start --lan` and `./scripts/status --lan`.
- Default local start should not expose services broadly unless required by the platform runtime.
- LAN mode should:
  - detect the local LAN IP
  - bind appropriate dev services to `0.0.0.0` where safe
  - print LAN-accessible URLs
  - validate reachability where practical
  - warn that services are exposed to the local network
- LAN mode is local/dev only.
- LAN mode must not expose secrets or unauthenticated admin endpoints.
- CORS/origin behavior must be explicit and typed.
- Status output should mention the LAN command when useful.
- Future tunnel support can be considered separately, but should not be part of the baseline.

### 58. Webhook and HTTP API Scope

Question: Should the starter include an example webhook endpoint from day one?

Answer: No. Leave webhooks out of the baseline and add them as needed.

Decision:

- Product data APIs should live in Convex by default.
- Do not add duplicate REST or GraphQL APIs for domain data.
- Do not include a baseline webhook example in the seed app.
- Webhooks introduce signature verification, replay protection, secret handling, and additional deployment surface, so they should be added only when a real product integration needs them.
- Convex-backed webhook/HTTP patterns can be documented as a future extension path.
- Local HTTP services are still allowed for local tooling such as the telemetry collector.

### 59. Background Jobs and Scheduled Work

Question: Should the seed app include a background job or scheduled workflow example?

Answer: No. Document the pattern only for now.

Decision:

- Do not include a real scheduled/background job in the seed domain.
- Document background job patterns in backend docs.
- Background jobs should be added only when a real product need exists.
- Future background jobs must be:
  - idempotent
  - instrumented with telemetry spans
  - documented
  - tested
  - explicit about retry/error behavior
  - free from untested wall-clock randomness

### 60. Offline Behavior

Question: Should the starter support offline-first behavior or mutation queues?

Answer: No. Use an online-first baseline with excellent offline/error states.

Decision:

- The starter is online-first.
- Do not include offline mutation queues at baseline.
- Do not add conflict-resolution machinery at baseline.
- Demonstrate connection/error handling in the seed app.
- Seed app should include:
  - loading states
  - empty states
  - error states
  - offline or unreachable-backend state
  - retry affordance
  - disabled submit behavior while offline where appropriate
- Offline-first behavior is a future product-specific specialization.

### 61. Copy and Internationalization Baseline

Question: Should the starter include full i18n from day one?

Answer: No. Use a typed single-locale copy package.

Decision:

- Use English as the default single locale at baseline.
- Add a typed copy package such as `packages/copy`.
- Shared app copy should come from typed copy keys.
- Platform-only copy may live near platform components when justified.
- Forms and validation errors should use shared copy keys where practical.
- Do not add full locale routing, translation loading, or multi-locale infrastructure at baseline.
- Keep the copy structure ready for future i18n if a product needs it.

### 62. Date and Time Policy

Question: Should the starter include a date/time library by default?

Answer: No. Use native `Intl` and small typed helper packages.

Decision:

- Do not add `date-fns`, Day.js, Luxon, or similar date libraries at baseline.
- Use native `Intl` for formatting.
- Centralize date/time helpers in a package such as `packages/dates`.
- Avoid inline date formatting in components.
- Store timestamps consistently.
- Make time zone assumptions explicit.
- Tests should use fixed clocks and avoid wall-clock randomness.

### 63. Error Model

Question: Should the starter define typed application errors and safe error normalization?

Answer: Yes.

Decision:

- Add a small typed error package.
- Candidate error types:
  - `AppError`
  - `ValidationError`
  - `AuthRequiredError`
  - `ForbiddenError`
  - `NotFoundError`
  - `ConflictError`
  - `UnexpectedError`
- Domain code should use typed errors.
- Convex boundaries should map internal errors to safe client errors.
- UI should map safe errors to typed copy keys.
- Unexpected errors should be traced and shown through generic user-safe UI.
- Do not display raw `Error.message` unless it is explicitly marked safe.
- Seed app should demonstrate validation, not-found, forbidden, and unexpected error handling patterns.

### 64. Mutation Error Handling Style

Question: Should mutations return Result objects, throw typed errors, or use a hybrid style?

Answer: Use a hybrid style.

Decision:

- Use structured validation/form errors where they improve UX and form handling.
- Use safe typed thrown errors for auth, forbidden, not-found, conflict, and unexpected failures.
- Keep happy paths clean.
- Normalize thrown errors at client/UI boundaries.
- UI maps safe errors through typed copy keys.
- Avoid inconsistent ad hoc error return shapes.

### 65. Test Runner Stack

Question: Should the template force one test runner everywhere?

Answer: No. Use Vitest as the primary runner and allow Jest where React Native tooling benefits.

Decision:

- Use Vitest for:
  - shared package unit tests
  - web component tests where practical
  - Convex backend tests through Convex test tooling
  - env/config/helper tests
- Use React Native Testing Library for mobile component tests.
- Allow Jest for React Native component tests if Expo/RN tooling is smoother than Vitest.
- Use Playwright for web E2E/smoke tests.
- Use Maestro for mobile E2E/smoke tests.
- Avoid forcing one runner everywhere when that increases mobile friction.

### 66. Test Organization and Telemetry Assertions

Question: Should telemetry expectations be included in functional tests from day one?

Answer: Yes, for critical flows.

Decision:

- Keep unit/component/backend tests close to the code they verify.
- Keep E2E tests under app-level E2E folders.
- Candidate conventions:
  - `*.test.ts` for unit/backend tests
  - `*.test.tsx` for component tests
  - `*.spec.ts` for browser E2E tests
  - `*.maestro.yaml` for mobile E2E flows
- Required seed coverage should include:
  - type/env validation
  - project form validation
  - Convex auth required behavior
  - project ownership enforcement
  - project list/create/archive
  - web loading/empty/error states
  - mobile loading/empty/error states
  - web E2E create/archive flow
  - mobile Maestro create/archive smoke flow
  - telemetry events for key flows
- Include telemetry assertions for a small number of critical flows so observability does not rot.

### 67. Snapshot Testing Policy

Question: Should the starter use broad snapshot tests?

Answer: No. Use snapshots restrictively.

Decision:

- Do not use large UI snapshots by default.
- Prefer semantic assertions over snapshot assertions.
- Snapshots are allowed only for small stable structured outputs.
- Acceptable snapshot candidates:
  - generated env contract output
  - small telemetry event shapes
  - small route manifests
- Avoid snapshots for:
  - whole component trees
  - whole pages
  - large JSON blobs
- Visual regression testing can be considered separately if a product needs it.

### 68. Visual Regression Baseline

Question: Should visual regression be pixel-diff enforced at baseline?

Answer: No. Use diagnostic screenshot artifacts at baseline.

Decision:

- Do not include a full visual regression service by default.
- Do not enforce pixel-diff baselines for the starter UI.
- Use Playwright screenshots for key web routes as diagnostic artifacts where useful.
- Web checks should assert pages are nonblank and key controls are visible.
- Mobile Maestro screenshots can be captured as diagnostic artifacts.
- Do not commit screenshot baselines unless a future product explicitly needs visual parity.

### 69. Performance Baseline and Budgets

Question: Should bundle/performance budgets be blocking from day one?

Answer: Use a strict baseline quality target while avoiding brittle byte-budget gates before the seed app stabilizes.

Decision:

- The web seed app should target clean Lighthouse 100 scores at baseline.
- Lighthouse should be part of the web quality/performance verification path.
- Web checks should include performance, accessibility, best practices, and SEO/applicable metadata where relevant.
- Use blocking checks for obvious regressions and forbidden dependencies.
- Use warning/reporting for precise byte thresholds until the seed app stabilizes.
- Add bundle reporting and visualizer artifacts.
- Native mobile does not have a direct universal Lighthouse equivalent, so define a mobile performance scorecard instead.
- Mobile baseline should include measurable checks such as:
  - successful development build startup
  - no obvious startup/runtime warnings in the smoke flow
  - Maestro smoke flow completion within a documented threshold
  - responsiveness of the seed create/archive flow
  - no dependency choices that obviously harm bundle/runtime performance
  - Hermes enabled where appropriate
  - profiling guidance through Expo/React Native tooling
- Keep mobile performance checks initially pragmatic and make them stricter as reliable automation is proven.

### 70. Lighthouse CI Timing

Question: Should the web Lighthouse 100 target run on every PR or only release/staging checks?

Answer: Run Lighthouse on every PR where feasible, with a short setup/tuning allowance while the seed app is assembled.

Decision:

- Target Lighthouse checks on every PR against the built web app or preview where feasible.
- Allow a short initial tuning period while the starter is being assembled.
- Once stabilized, Lighthouse regressions should be visible in CI.
- The baseline seed app should maintain clean 100 scores unless a product deliberately changes the budget.

### 71. Docs Presentation

Question: Should the starter include a docs website?

Answer: No. Use markdown-only docs at baseline.

Decision:

- Do not add a docs website by default.
- Keep docs primarily agent-facing.
- Use `README.md`, `AGENTS.md`, `ARCHITECTURE.md`, and `docs/` markdown files.
- Enforce docs structure and links mechanically.
- Add a docs site later only if a product needs human-facing documentation.

### 72. Agent Instruction Files

Question: Should the starter include multiple tool-specific agent instruction files?

Answer: No. Use only `AGENTS.md` at baseline.

Decision:

- `AGENTS.md` is the canonical agent instruction file.
- Do not add `.github/copilot-instructions.md`, Cursor rules, or other adapter files by default.
- Avoid duplicating instructions across multiple agent-specific files.
- Projects can add thin adapters later if they standardize on a specific tool.

### 73. Internal Package Naming

Question: What internal package scope should the starter use?

Answer: Use `@starter/*`.

Decision:

- Use `@starter/*` as the default workspace package scope.
- Candidate package names:
  - `@starter/domain`
  - `@starter/env`
  - `@starter/tokens`
  - `@starter/ui-contracts`
  - `@starter/ui-web`
  - `@starter/ui-mobile`
  - `@starter/telemetry`
  - `@starter/errors`
- Keep the placeholder scope easy to replace during project customization.
- Document package-scope renaming as part of provisioning/customization docs.

### 74. Public Template Publishing Considerations

Question: What changes when the template is intended to be published publicly?

Answer: Public release requires explicit licensing, sanitized artifacts, clearer support boundaries, and stronger publish-safety checks.

Decision:

- The template is intended for public release.
- Add an explicit open-source license before publishing.
- Prefer a permissive license unless the project later chooses a stronger reciprocal model.
- Candidate default license: Apache-2.0 because it is permissive and includes an explicit patent grant.
- MIT remains an alternative if maximum simplicity is preferred.
- Use SPDX identifiers where practical.
- Add public-facing project files:
  - `LICENSE`
  - `SECURITY.md` or root pointer to `docs/SECURITY.md`
  - `CONTRIBUTING.md` if outside contributions are accepted
  - issue/PR templates if public collaboration is expected
- Keep `README.md` useful for humans without duplicating deep agent docs.
- Enable GitHub secret scanning and push protection where available.
- Add publish-safety checks for:
  - secrets
  - personal machine paths
  - private URLs
  - real project IDs
  - real Clerk/Convex/Vercel identifiers
  - local network addresses
  - screenshots/logs with private data
- Public template artifacts must be sanitized.
- Committed generated docs should contain template-safe baseline information only.
- Machine-specific generated state should be ignored or clearly separated from committed generated docs.
- Dependency/license inventory should be generated and checked before release.
- Branding, package scope, and placeholder values must be clearly replaceable.
- Do not imply production support guarantees that the template does not provide.

### 75. License Choice

Question: Which license should the public template use?

Answer: Apache-2.0.

Decision:

- Use Apache-2.0 as the public template license.
- Rationale:
  - permissive
  - commercially usable
  - widely understood
  - includes an explicit patent grant
- MIT remains a simpler alternative but is not the chosen baseline.
- Include license metadata in package manifests where appropriate.
- Use SPDX identifier `Apache-2.0` where practical.

### 76. Public Contribution Posture

Question: Should the public template include contribution workflow files and community-maintenance posture?

Answer: No. Do not deal with public contribution workflow at baseline.

Decision:

- Publish the template publicly, but do not set it up as a community-maintained project initially.
- Do not add contribution workflow files by default.
- Do not add issue templates, PR templates, or code of conduct at baseline.
- Keep the public release focused on template usability and safety, not community operations.
- Add contribution process later only if the project intentionally accepts outside maintenance.

### 77. Template Customization Flow

Question: Should project customization be part of provisioning or a separate command?

Answer: Separate command.

Decision:

- Add a separate command such as `./scripts/customize`.
- `./scripts/customize` handles project identity and naming.
- `./scripts/provision` handles cloud resources.
- Customization should cover:
  - project display name
  - package scope
  - web app title
  - mobile app name
  - iOS bundle identifier
  - Android package name
  - Vercel project name
  - Convex project/deployment naming
  - Clerk app naming guidance
  - README title
- Customization should support dry-run behavior.
- The script should print planned replacements before applying them.
- The script should update generated docs after changes.
- The script should run a fast verification pass after changes.

### 78. Public-Safe Env Examples

Question: Should the public template use one root `.env.example` or split examples by app/surface?

Answer: Split env examples by surface where runtime needs differ, and generate a unified env contract for agents.

Decision:

- Use split env examples where appropriate:
  - root `.env.example`
  - `apps/web/.env.example`
  - `apps/mobile/.env.example`
  - Convex-specific examples if needed
- Generate env examples from the typed env schema rather than maintaining them manually.
- Generate `docs/generated/env-contract.md` as the unified reference for agents.
- Examples must contain placeholders only.
- Avoid real-looking tokens or IDs.
- Clearly mark public vs secret values.
- Clearly mark optional values.
- Local deterministic auth values may be safe placeholders.
- `./scripts/verify` should fail when env examples drift from the typed schema.

### 79. Uncustomized Template Detection

Question: Should `./scripts/start` detect an uncustomized template and offer to run customization?

Answer: Yes.

Decision:

- Keep `./scripts/customize` as a separate command.
- `./scripts/start` should detect obvious uncustomized template state.
- If uncustomized, `./scripts/start` should offer to run or guide `./scripts/customize`.
- The user should still be able to skip customization and run the default starter locally.
- This preserves one-command friendliness while keeping customization and provisioning responsibilities separate.

### 80. Script Implementation Language

Question: Should repo scripts be shell, TypeScript, or hybrid?

Answer: Hybrid.

Decision:

- Use tiny shell shims for early bootstrap where Node/pnpm may not exist yet.
- Use TypeScript for the real CLI logic once the toolchain is available.
- TypeScript CLI logic should be typed, tested, and able to share env/config helpers.
- Candidate shape:
  - `scripts/start`
  - `scripts/bootstrap`
  - `scripts/verify`
  - `scripts/provision`
  - `scripts/customize`
  - `tools/cli/src/*.ts`
- Avoid complex shell logic beyond initial toolchain detection and handoff.

### 81. CLI UX Contract

Question: Should every major script support machine-readable JSON output?

Answer: Support JSON where structured output matters most.

Decision:

- Script output should be clear, stable, and agent-friendly.
- Default output is human-readable.
- Structured `--json` output should be supported for:
  - `doctor`
  - `status`
  - `verify`
  - `provision`
- `start` may remain primarily human/process-log oriented.
- Major scripts should support relevant flags such as:
  - `--help`
  - `--json`
  - `--yes`
  - `--dry-run`
  - `--verbose`
  - `--ci`
- Failures should report:
  - what failed
  - why it matters
  - exact next command/action
  - where logs are
- Scripts should use clear phase headers, stable error codes, explicit skip reporting, and end summaries.

### 82. Convex Schema Evolution

Question: Should the template include a schema evolution playbook even though the initial schema is tiny?

Answer: Yes.

Decision:

- Include a Convex schema evolution playbook in backend docs.
- Schema changes require tests.
- Schema changes must regenerate `docs/generated/schema-summary.md`.
- Breaking schema changes require an execution plan or migration note.
- Backfills should live behind internal Convex functions or scripts.
- Backfills must be idempotent.
- Backfills must be environment-guarded.
- Agents should have explicit instructions for safely changing schema, indexes, and data shape.

### 83. Convex Index and Query Conventions

Question: Should the project list demonstrate pagination and indexed query patterns from day one?

Answer: Yes. Strong query best practices should be visible in the seed app.

Decision:

- Define indexes intentionally for the seed domain.
- Candidate project indexes:
  - `by_owner_status_updatedAt`
  - `by_owner_createdAt`
- Index names should describe query shape.
- User-facing queries should avoid broad table scans where cardinality can grow.
- Query helpers should use indexes deliberately.
- Document pagination early.
- Include pagination in the Convex query/helper pattern.
- Keep the UI simple, but include a lightweight "load more" or equivalent pattern if it does not clutter the seed app.
- The starter should teach scalable Convex query habits even with tiny seed data.

### 84. Optimistic UI Scope

Question: Should the seed app include or document optimistic UI patterns?

Answer: No. Leave optimistic UI out of scope for the baseline.

Decision:

- Do not include an optimistic UI example in the seed app.
- Do not spend documentation surface on optimistic UI at baseline.
- Focus the seed app on Convex live updates, clear pending states, and normal mutation flows.

### 85. Shared Route and Screen Manifest

Question: Should the starter include a shared route/screen manifest for conceptual parity?

Answer: Yes.

Decision:

- Add a shared route/screen manifest package, likely `@starter/routes`.
- The manifest should define conceptual route/screen names without forcing one router implementation.
- Candidate route/screen keys:
  - `auth.signIn`
  - `auth.signUp`
  - `app.home`
  - `app.projects.index`
  - `app.projects.detail`
  - `app.profile`
- Use the manifest for:
  - docs
  - telemetry route/screen labels
  - test helpers
  - navigation conventions
- Web still uses TanStack Router.
- Mobile still uses Expo Router.

### 86. Shared Test ID Registry

Question: Should web and mobile share typed test IDs/selectors?

Answer: Yes.

Decision:

- Add a shared typed test ID registry, likely `@starter/test-ids`.
- Use shared IDs for stable web and mobile E2E selectors.
- Web maps test IDs to `data-testid`.
- Mobile maps test IDs to `testID`.
- E2E tests should prefer test IDs for controls over brittle text, class, or structure selectors.
- Test IDs should describe user intent, not implementation details.
- Test IDs must not be used for styling.

### 87. Product Analytics Scope

Question: Should the seed app include product analytics events?

Answer: No. Include operational telemetry only at baseline.

Decision:

- Operational telemetry is primary.
- Product analytics is deferred until a real product needs it.
- Do not add a product analytics vendor by default.
- Do not add a product analytics dashboard by default.
- Keep telemetry focused on trace/session/span/error/state snapshots for debugging user journeys.
- Product analytics may later reuse shared context plumbing, but it should remain conceptually separate from operational telemetry.

### 88. Telemetry Privacy and Redaction

Question: Should telemetry allow arbitrary event payloads?

Answer: No. Use schema-driven telemetry events with explicit redaction rules.

Decision:

- Telemetry payloads must use typed event builders.
- Arbitrary raw payload logging is forbidden.
- Event schemas should mark fields as allowed, sensitive, hashed, or disallowed where needed.
- Safe state snapshots must be explicitly shaped per operation.
- PII capture should be opt-in and minimized.
- Secrets, tokens, and credentials are never allowed in telemetry.
- Prefer derived safe fields over raw values, such as `nameLength` instead of a project name when the raw value is not needed.
- Example allowed pattern: `recordProjectCreated({ projectId, nameLength, source })`.
- Example disallowed pattern: `recordEvent("project_created", formValues)`.

### 89. Privacy Documentation

Question: Should the starter include privacy documentation?

Answer: Yes, but as engineering privacy guidance, not legal policy boilerplate.

Decision:

- Add `docs/PRIVACY.md`.
- Focus on engineering rules and template boundaries.
- Cover:
  - telemetry redaction rules
  - PII handling conventions
  - safe state snapshot rules
  - storage policies
  - auth/session boundaries
  - public template limitations
- Do not include a legal privacy policy template at baseline.
- Real products must provide their own legal/user-facing privacy policy when needed.

### 90. Mobile Permission Baseline

Question: Should the seed mobile app request any sensitive permissions by default?

Answer: No.

Decision:

- The seed mobile app should request zero sensitive permissions by default.
- Do not request:
  - camera
  - location
  - contacts
  - notifications
  - microphone
  - photo library
- Future permissions require:
  - docs
  - user-facing rationale
  - tests or smoke coverage where practical
  - explicit app config review
- Permission additions should be treated as privacy/security changes.

### 91. Push Notification Scope

Question: Should push notifications be included in the mobile baseline?

Answer: No.

Decision:

- Do not include push notifications at baseline.
- Push notifications require platform config, credentials, permission prompts, product semantics, and background/state complexity.
- Document push notifications as a future mobile specialization only.
- Future push notification support should cover:
  - Expo Notifications
  - permission rationale
  - token registration
  - Convex user/device mapping
  - notification telemetry
  - staging/production credentials

### 92. Build Metadata and Diagnostics

Question: Should the seed app expose safe build/config status?

Answer: Yes. Include safe build metadata and a small diagnostics/about surface.

Decision:

- Capture safe build metadata:
  - app name
  - app version
  - git SHA
  - branch
  - environment
  - build time
  - platform
  - runtime/build profile
- Include build metadata in telemetry context.
- Web build metadata should be injected through typed public config.
- Mobile build metadata should use Expo app version/build/runtime metadata where appropriate.
- Add a small diagnostics/about surface to help verify environment and build identity.
- The diagnostics surface must show only safe, non-secret information.
- Keep it small and practical, not a bloated settings page.

### 93. Environment Indicators

Question: Should non-production environments have visible UI indicators?

Answer: Yes.

Decision:

- Show visible environment indicators in non-production web and mobile builds.
- Local should show a local/dev badge.
- Test-rendered UI should show a test badge where applicable.
- Staging should show a staging badge.
- Production should not show noisy dev overlays.
- Staging must not look identical to production.
- Local/test auth mode must be visibly obvious.
- Badges must use safe public config only.

### 94. Auth UX Baseline

Question: Should the starter use Clerk defaults/prebuilt auth UI or custom auth screens?

Answer: Use Clerk defaults for now.

Decision:

- Use Clerk recommended/default/prebuilt auth flows where practical.
- Do not hand-roll custom auth UI at baseline.
- Customize auth UI later only if a product needs it.
- Baseline auth UX should include:
  - signed-out route/screen
  - sign in
  - sign up
  - sign out
  - profile/account summary
- Keep auth implementation aligned with Clerk guidance for web and Expo/mobile.

### 95. Profile Data Ownership

Question: Should safe profile display fields be denormalized into Convex or read only from Clerk client-side?

Answer: Denormalize safe display fields into Convex while keeping Clerk as the auth/account source of truth.

Decision:

- Clerk owns authentication identity and account-level auth state.
- Convex owns internal app identity and product-specific profile fields.
- Store safe denormalized display fields in Convex for app/backend convenience:
  - `email`
  - `displayName`
  - `imageUrl`
  - `lastSeenAt` if useful
- Keep the internal user model mapped to external Clerk/test identities.
- Update/sync safe profile fields during user bootstrap/session initialization or another documented sync point.
- Do not treat Convex-denormalized profile fields as the auth source of truth.

### 96. User Bootstrap Flow

Question: How should the internal Convex user row be created or updated?

Answer: Use an explicit client bootstrap call after authentication. Do not add Clerk webhooks at baseline.

Decision:

- Add an explicit `users.ensureCurrentUser` style Convex mutation.
- The protected app shell calls the bootstrap mutation after Clerk/auth state is ready.
- Protected app content renders only after the internal user bootstrap succeeds.
- Avoid lazy writes inside read queries.
- Do not add Clerk webhook sync at baseline.
- Clerk webhook sync can be added later if a product needs richer account lifecycle handling.

### 97. Deterministic Auth Identities

Question: Should deterministic local/test auth include a user switcher?

Answer: Yes, visible only in local/test modes.

Decision:

- Define deterministic local/test users.
- Candidate users:
  - `test-user-a`
  - `test-user-b`
- Each deterministic user should map into the internal Convex user model with:
  - `externalAuthProvider: "test"`
  - stable `externalAuthId`
  - safe `.example.test` email
  - display name
- Add a local/test-only user switcher.
- User switcher helps test:
  - ownership rules
  - forbidden paths
  - multi-session local behavior
  - web/mobile same-user live update
  - web/mobile different-user isolation
- User switcher must be impossible to include in staging or production builds.

### 98. Dev-Only Boundary

Question: Should dev/test-only helpers live behind an explicit package boundary?

Answer: Yes. Add an explicit `@starter/dev-only` style boundary and document the rationale.

Decision:

- Add a dedicated dev-only package or boundary for local/test utilities.
- Candidate package: `@starter/dev-only`.
- Dev-only surfaces include:
  - deterministic auth helpers
  - local/test user switcher helpers
  - local trace viewer links
  - seed/reset helpers
  - local diagnostics helpers
- Rationale:
  - Dev helpers are valuable for fast agent workflows.
  - They are only safe if containment is mechanically provable.
  - Relying only on convention or tree-shaking is not enough.
- Use dependency-cruiser, ESLint rules, env checks, and build checks to prevent dev-only imports in staging/production paths.
- Staging/production builds must fail if dev-only code or local/test auth bypasses are included.
- Dev-only UI should be visibly marked in local/test.

### 99. Web/Mobile Parity Checks

Question: Should web/mobile parity checks be part of verification from day one?

Answer: Yes, for structural and contract parity.

Decision:

- Add web/mobile parity checks to `./scripts/verify`.
- Do not attempt visual equality or pixel matching.
- Check structural/contract parity such as:
  - shared route/screen manifest coverage
  - shared project fields and validation constraints
  - loading/empty/error state coverage
  - telemetry event coverage for key flows
  - shared test IDs for core controls
  - non-production badge behavior
  - form copy/error key coverage
- Consider generating `docs/generated/parity-report.md`.
- The parity check should reinforce consistency without forcing identical platform UI.

### 100. Generated State Split

Question: Should real provisioning state be committed under `docs/generated`?

Answer: No. Keep real provisioning state local/ignored and commit only template-safe generated docs.

Decision:

- Committed generated docs live under `docs/generated/`.
- Committed generated docs must be template-safe and sanitized.
- Machine-specific generated state lives under ignored local paths such as `.local/generated/`.
- Real provisioning state should live under `.local/generated/provisioning-state.md` or equivalent.
- A template-safe provisioning-state schema/example may be committed if useful.
- Public-release checks must prevent real provisioning IDs, URLs, account details, local machine details, and LAN addresses from entering committed generated docs.

### 101. Public Release Verification

Question: Should public release checks be a separate script or a mode of the main verify command?

Answer: Use a mode of the main verify command.

Decision:

- Add `./scripts/verify --public-release`.
- Keep `verify` as the one primary gate.
- Public release verification should include normal verification plus public-safety checks.
- Candidate public-safety checks:
  - secret scan
  - dependency/license inventory
  - no personal paths
  - no real vendor IDs
  - no private URLs
  - no LAN IPs
  - no committed local traces/logs/screenshots
  - no machine-specific generated state
  - Apache-2.0 license present
  - README public-safe
  - AGENTS/docs links valid
- Public release mode exists because publishing has stricter safety requirements than ordinary local development.

### 102. GitHub Actions Workflow Shape

Question: Should public-release checks run automatically on `prod`?

Answer: Yes.

Decision:

- Use explicit GitHub Actions workflows.
- Candidate workflows:
  - `.github/workflows/ci.yml`
  - `.github/workflows/public-release.yml`
  - `.github/workflows/mobile-e2e.yml`
- `ci.yml` should run on pull requests to `main`/`prod` and pushes to `main`/`prod`.
- `public-release.yml` should run on `prod` and support manual `workflow_dispatch`.
- `mobile-e2e.yml` should run manually, on a schedule, and for release/prod flows as stability allows.
- Public-release checks should run on `prod` so the public-grade branch remains publish-safe.

### 103. GitHub Template Repository Mode

Question: Should the repo be designed as a GitHub template repository?

Answer: Yes.

Decision:

- Publish the starter as a GitHub template repository.
- README should support the "Use this template" flow.
- Clone flow should still be supported.
- `./scripts/customize` handles project identity after a template copy or clone.
- `./scripts/start` should remain the first command for users who want immediate local startup.

### 104. Package Publishing Policy

Question: Should workspace packages be publishable npm packages at baseline?

Answer: No. Keep all workspace packages private/non-publishable.

Decision:

- Mark workspace packages private.
- The template is meant to be cloned/copied, not consumed as published npm packages.
- Do not publish `@starter/*` packages at baseline.
- Avoid npm publishing maintenance, naming, support, and versioning overhead.

### 105. Dependency Update Automation

Question: Should the public template include dependency update automation?

Answer: Yes.

Decision:

- Add dependency update automation.
- Prefer Dependabot with grouped updates at baseline because it is GitHub-native and sufficient for the template.
- Candidate dependency groups:
  - Convex and Clerk
  - Expo and React Native
  - testing tools
  - linting/formatting tools
  - GitHub Actions
  - Vercel/build tooling
- Keep update automation scoped to reduce noise.
- Security updates should remain visible.

### 106. Version Pinning and Supply Chain Posture

Question: Should dependencies use exact versions or loose semver ranges?

Answer: Use exact pinning for important dependencies, especially core/platform/runtime packages.

Decision:

- Treat version pinning as both a reproducibility and supply-chain control.
- Commit `pnpm-lock.yaml`.
- Pin `packageManager` in root `package.json`.
- Pin Node and pnpm through `mise` or equivalent tool config.
- Avoid `latest`, `*`, and broad unconstrained ranges.
- Use exact versions for core/platform/runtime dependencies.
- Allow normal semver ranges only when explicitly justified.
- Dependency automation should propose updates through reviewed PRs rather than allowing silent upgrades.
- Security update PRs should remain visible and easy to verify.
- `./scripts/verify` and CI should be the gate for dependency updates.

### 107. Dependency Install Hardening

Question: Should dependency install/build scripts require explicit approval?

Answer: Yes.

Decision:

- Dependencies should not run arbitrary lifecycle/build scripts silently.
- Configure pnpm/install policy to require explicit approval for dependency build scripts where supported.
- Document approved build-script dependencies and why they are needed.
- Treat new install/build script approvals as supply-chain-sensitive changes.
- Include dependency inventory, license checks, secret scans, and security checks in verification.
- Accept occasional setup friction in exchange for stronger supply-chain safety.

### 108. Lockfile Integrity

Question: Should CI require frozen lockfile installs?

Answer: Yes.

Decision:

- CI should run installs with a frozen lockfile.
- `pnpm-lock.yaml` must be committed.
- CI fails if package manifests and lockfile are out of sync.
- Verification should catch manifest changes without lockfile updates.
- Local bootstrap should not silently rewrite lockfiles except during explicit dependency update/customization actions.
- Dependency updates must be deliberate and reviewable.

### 109. Dependency License Policy

Question: Should dependency licenses be enforced in verification?

Answer: Yes.

Decision:

- Add dependency license checks to `./scripts/verify`.
- Generally allowed licenses:
  - MIT
  - Apache-2.0
  - BSD-2-Clause
  - BSD-3-Clause
  - ISC
  - 0BSD
- Licenses needing explicit review/approval:
  - MPL-2.0
  - LGPL variants
  - EPL variants
  - Creative Commons variants
- Block by default for runtime dependencies:
  - GPL variants
  - AGPL variants
  - unknown/unlicensed packages
  - custom restrictive licenses
- "Needs review" should fail verification until explicitly approved in dependency docs or a license allowlist.
- Public/commercial template users should not inherit ambiguous dependency license risk silently.

### 110. Secret Scanning Tool

Question: Should the starter use one secret scanner or multiple?

Answer: Use one scanner at baseline: `gitleaks`.

Decision:

- Use `gitleaks` as the main secret scanner.
- Run `gitleaks` in pre-commit for staged changes.
- Run `gitleaks` in CI.
- Public-release verification should run stronger secret scanning.
- False positives require an allowlist entry with a clear comment.
- Do not add `detect-secrets` or a second scanner at baseline to reduce noise and maintenance.

### 111. Public Release History Scanning

Question: Should public-release verification scan full Git history for secrets?

Answer: Yes.

Decision:

- `./scripts/verify --public-release` should include full Git history secret scanning.
- Normal local/PR loops can use faster working-tree or staged scans.
- Public release mode can be slower because publishing has stricter safety requirements.
- Public release checks should scan both current tree and reachable history.

### 112. Commit Message Policy

Question: Should the starter enforce Conventional Commits or commitlint?

Answer: No.

Decision:

- Do not enforce Conventional Commits at baseline.
- Do not add commitlint at baseline.
- Keep commit messages flexible.
- Revisit only if formal changelog/versioning automation is added later.

### 113. Branch Naming Policy

Question: Should the starter enforce feature branch naming?

Answer: No.

Decision:

- Do not add branch-name linting at baseline.
- Reserve `main` for staging and `prod` for production.
- Enforce branch/environment consistency for deployment.
- Let feature branches use any reasonable names.

### 114. Code Ownership Metadata

Question: Should the starter include `CODEOWNERS`?

Answer: No.

Decision:

- Do not add `CODEOWNERS` at baseline.
- Public contribution workflow is out of scope for the initial template.
- Add ownership metadata later only if a real team or contribution process needs it.

### 115. Editor Metadata

Question: Should the starter include editor metadata?

Answer: Yes, but keep it minimal and non-invasive.

Decision:

- Add `.editorconfig`.
- Add `.vscode/extensions.json` with recommended extensions.
- Keep `.vscode/settings.json` very small or omit it.
- Do not impose excessive editor behavior.
- Recommended extensions should support TypeScript, ESLint, Prettier, and relevant project tooling.

### 116. File Encoding and Line Endings

Question: Should encoding and line endings be enforced?

Answer: Yes.

Decision:

- Use UTF-8.
- Use LF line endings.
- Require final newlines.
- Trim trailing whitespace.
- Enforce through `.editorconfig`, Prettier, and CI checks.

### 117. File Naming Conventions

Question: Should component files use PascalCase and most other source files use kebab-case?

Answer: Yes.

Decision:

- Use PascalCase for component files.
- Use kebab-case for most non-component source files.
- Use colocated `*.test.ts` and `*.test.tsx` files.
- Candidate examples:
  - `Button.tsx`
  - `FormField.tsx`
  - `project-form.schema.ts`
  - `project-list.test.ts`

### 118. Export and Import Style

Question: Should packages use named exports and explicit public APIs?

Answer: Yes.

Decision:

- Prefer named exports.
- Avoid default exports except where a framework requires them.
- Use package-level public exports through `src/index.ts`.
- Do not allow deep imports across packages unless explicitly exported.
- Use package `exports` fields to enforce public API boundaries.
- Consider separate explicit exports for test helpers, such as `./testing`.

### 119. Barrel File Policy

Question: Should arbitrary nested barrel files be allowed?

Answer: No. Allow package-root barrels only.

Decision:

- Package root `src/index.ts` files are allowed for public APIs.
- Arbitrary nested barrel files are discouraged or forbidden unless explicitly justified.
- Nested barrels can obscure dependency direction and increase accidental bundle pulls.
- Package `exports` fields should define what other packages/apps may import.

### 120. React Component Conventions

Question: Should React components use explicit props types and avoid `React.FC`?

Answer: Yes.

Decision:

- Use function declarations for components.
- Use explicit props types.
- Do not use `React.FC`.
- Make `children` explicit when a component supports children.
- Component files should export one primary component.
- Small private helpers may be colocated when they do not obscure component purpose.

### 121. Runtime Boundary Markers

Question: Should client/server/platform boundaries be marked through pervasive filename suffixes?

Answer: No. Prefer folder and package boundaries, with suffixes only where genuinely useful.

Decision:

- Use package and folder structure as the primary boundary marker.
- Candidate boundaries:
  - `convex/`: backend only
  - `packages/domain`: pure TypeScript only
  - `packages/ui-web`: web UI only
  - `packages/ui-mobile`: mobile UI only
  - `apps/web`: web runtime
  - `apps/mobile`: mobile runtime
  - `tools/*`: local/dev tooling
- Do not add `.client.ts` or `.server.ts` suffixes everywhere.
- Use suffixes only for files with boundary-sensitive behavior where clarity improves.

### 122. Baseline Package Inventory

Question: Should every small concern be its own package from day one?

Answer: No. Consolidate small pure concerns where separate package boundaries do not add enough value.

Decision:

- Keep high-value boundaries as separate packages.
- Combine smaller pure utilities into a shared core package initially.
- Candidate separate packages:
  - `@starter/domain`
  - `@starter/env`
  - `@starter/tokens`
  - `@starter/ui-contracts`
  - `@starter/ui-web`
  - `@starter/ui-mobile`
  - `@starter/telemetry`
  - `@starter/feature-flags`
  - `@starter/dev-only`
  - `@starter/test`
- Candidate `@starter/core` contents:
  - routes/screen manifest
  - test IDs
  - copy keys
  - date helpers
  - typed errors
  - small platform-neutral helpers
- Split concerns out of `@starter/core` later if they grow or need stronger independent boundaries.

### 123. Domain Package Responsibility

Question: Should `@starter/domain` stay pure and product/domain-focused?

Answer: Yes.

Decision:

- `@starter/domain` owns seed product/domain concepts.
- Candidate contents:
  - project form schemas
  - project types shared by UI/tests
  - project validation helpers
  - domain constants
- `@starter/domain` may depend on `zod` and `@starter/core`.
- `@starter/domain` must not import:
  - Convex runtime
  - React
  - React Native
  - UI packages
  - env packages
  - telemetry packages
  - app code
- Keep domain logic portable and easy to test.

### 124. Core Package Guardrails

Question: How should `@starter/core` avoid becoming a dumping ground?

Answer: Keep it pure, small, and platform-neutral.

Decision:

- `@starter/core` is pure TypeScript only.
- `@starter/core` must not import:
  - React
  - React Native
  - Convex runtime
  - env readers
  - telemetry side effects
  - platform APIs
  - app code
- `@starter/core` should contain small stable primitives only.
- If a concern grows, needs significant dependencies, or becomes platform-aware, split it into its own package.
- Boundary checks should enforce these constraints.

### 125. Test Helper Package Boundary

Question: Should test helpers live in a separate package with production imports forbidden?

Answer: Yes.

Decision:

- Add `@starter/test` for shared test helpers.
- Candidate contents:
  - factories
  - deterministic users
  - test clocks
  - render helpers
  - Convex test helpers
  - fixture builders
- Production code must not import `@starter/test`.
- Test code may import `@starter/test`.
- Dev-only code may import it only if explicitly allowed.
- Enforce this with ESLint and dependency-cruiser.

### 126. Build Outputs and Deployment Targets

Question: Should `apps/trace-viewer` be deployed to Vercel by default?

Answer: No. Keep trace viewer and telemetry collector local-only by default.

Decision:

- Web app:
  - Vite static build.
  - Deployed to Vercel.
  - `main` maps to staging/preview.
  - `prod` maps to production.
- Mobile app:
  - Expo development builds for local/dev.
  - EAS profiles for staging and production.
  - Local EAS supported.
  - EAS cloud provisioned when needed.
- Trace viewer:
  - local/dev/test tooling only.
  - not deployed by default.
  - excluded from Vercel production.
- Telemetry collector:
  - local/dev/test tooling only.
  - not deployed by default.

### 127. Vercel Project Configuration

Question: Should the template include root `vercel.json` or rely entirely on Vercel project settings?

Answer: Include repo-safe Vercel configuration and let provisioning handle project-specific settings.

Decision:

- Include root `vercel.json` for safe static settings where useful.
- Vercel should deploy only `apps/web` by default.
- Candidate Vercel settings:
  - root directory: `apps/web`
  - build command: `pnpm --filter @starter/web build`
  - output directory: `apps/web/dist`
  - install command: `pnpm install --frozen-lockfile`
- `./scripts/provision` should handle project-specific settings and environment variables.
- Do not commit real Vercel project IDs or env values.

### 128. Convex Deployment Mapping

Question: Should staging use a personal Convex dev deployment or a dedicated staging deployment/project?

Answer: Use dedicated staging resources.

Decision:

- Map environments explicitly:
  - `local`: local Convex deployment.
  - `test`: isolated local/test backend through Convex test tooling.
  - `staging`: dedicated Convex staging deployment/project.
  - `production`: dedicated Convex production deployment/project.
- `main` should represent shared staging, not a personal developer deployment.
- Do not couple staging to one person's local/dev state.
- Provisioning should create or link staging and production Convex resources where possible.

### 129. Clerk Instance Mapping

Question: Should staging and production use separate Clerk applications/instances?

Answer: Yes.

Decision:

- Local/test use deterministic auth by default.
- Staging uses a dedicated Clerk staging/development instance.
- Production uses a dedicated Clerk production instance.
- Staging should not share production users, secrets, or auth configuration by default.
- Provisioning should create or guide creation/linking of Clerk staging and production resources.
- Environment validation should ensure Clerk keys match the active environment.

### 130. Environment Variable Propagation

Question: Should provisioning be driven from a typed env matrix?

Answer: Yes.

Decision:

- The env package should define a typed env matrix.
- The matrix should include:
  - variable name
  - description
  - required environments
  - optionality
  - public/private classification
  - destination surfaces such as web, mobile, Convex, CI, Vercel, and EAS
  - validation rules
- Provisioning should use this matrix rather than ad hoc prompts.
- Env examples should be generated from this matrix.
- `docs/generated/env-contract.md` should be generated from this matrix.
- Scripts must not print secret values in logs.
- Local generated provisioning state records presence/status, not secret values.

### 131. Local Env File Policy

Question: Should real staging/production env files ever be committed?

Answer: No.

Decision:

- Real env files are ignored.
- Commit examples and generated schemas only.
- `.env.local` and `.env.*.local` are ignored.
- Real `.env.staging` and `.env.production` files are forbidden in git.
- Staging/production secrets must live in provider secret stores such as Vercel, EAS, Convex, GitHub Actions, or local ignored files when needed for operator workflows.
- Verification and public-release checks must fail if real env files are tracked.

### 132. App Environment Naming

Question: Should app behavior use `NODE_ENV` or an explicit app environment variable?

Answer: Use an explicit app environment variable.

Decision:

- Use an explicit app environment variable such as `APP_ENV`.
- Allowed values:
  - `local`
  - `test`
  - `staging`
  - `production`
- Do not use `NODE_ENV` for app environment decisions.
- `NODE_ENV` remains a bundler/runtime optimization signal only.
- Environment validation should reject ambiguous or missing app environment values.

### 133. Public Env Prefix Policy

Question: Should app code read public env prefixes such as `VITE_*` or `EXPO_PUBLIC_*` directly?

Answer: No.

Decision:

- Public env prefixes are implementation details.
- Only env boundary modules may read raw prefixed variables.
- Web env boundary may read `VITE_*` where required by Vite.
- Mobile env boundary may read `EXPO_PUBLIC_*` where required by Expo.
- Application code imports typed config objects.
- No direct raw env access in components, domain logic, or UI packages.

### 134. Expo Config Strategy

Question: Should mobile use static `app.json` or typed `app.config.ts`?

Answer: Use typed `app.config.ts`.

Decision:

- Use `app.config.ts` for Expo mobile configuration.
- Validate mobile build/runtime config at build time.
- Expo config should draw from typed env/config modules where practical.
- Mobile config should cover:
  - app name
  - slug
  - scheme
  - iOS bundle identifier
  - Android package name
  - public extra config
  - EAS project ID when provisioned
- Do not keep critical mobile config as untyped JSON.

### 135. Mobile URL Scheme and Deep Link Baseline

Question: Should the starter include a custom URL scheme from day one?

Answer: Yes.

Decision:

- Include a custom mobile URL scheme from day one.
- Default placeholder scheme can be based on the starter identity.
- `./scripts/customize` should update the scheme for the target project.
- The scheme should be documented in mobile config docs.
- The scheme may be used by auth redirect config where needed.
- Config checks should verify the scheme is present and valid.

### 136. Web Route Shape

Question: Should authenticated web routes live under `/app/...` or top-level paths?

Answer: Use `/app/...` for protected routes.

Decision:

- Protected web routes should live under `/app/...`.
- Candidate routes:
  - `/`
  - `/sign-in`
  - `/sign-up`
  - `/app`
  - `/app/projects`
  - `/app/projects/$projectId`
  - `/app/profile`
- `/app/...` makes the auth boundary obvious.
- Top-level public/marketing routes remain available for future products.

### 137. Protected Shell Readiness

Question: Should protected app routes wait for both Clerk auth and Convex internal-user bootstrap?

Answer: Yes, with clear loading states.

Decision:

- Protected app shell should block protected content until auth and internal user bootstrap are ready.
- Protected shell states:
  - auth loading
  - signed-out redirect
  - internal user bootstrap loading
  - bootstrap error
  - ready app
- Show clear loading and error states.
- Avoid rendering partially authenticated screens.
- Emit telemetry spans for auth/bootstrap timing and failures.

### 138. Root Route Behavior

Question: Should the root route be a marketing homepage?

Answer: No. Keep it minimal and practical.

Decision:

- `/` should be a minimal practical entry route.
- Signed-out users see a minimal welcome/sign-in/sign-up entry.
- Signed-in users redirect to `/app`.
- Do not build an elaborate marketing homepage at baseline.
- The starter is infrastructure/product-foundation oriented, not marketing-first.

### 139. App Shell Navigation

Question: Should the baseline web app use a sidebar or simple top navigation?

Answer: Use simple top navigation for web and tabs for mobile.

Decision:

- Keep baseline navigation lean.
- Web app uses a simple top nav.
- Mobile app uses tabs for core protected screens.
- Candidate sections:
  - Home
  - Projects
  - Profile/Diagnostics
- Add a denser sidebar pattern later only when a product has enough sections to justify it.

### 140. Signed-In Home Content

Question: Should `/app` redirect straight to projects or show a lightweight home?

Answer: Use a lightweight signed-in home.

Decision:

- `/app` should show a small practical home screen.
- Keep it lean, not a dashboard product.
- Candidate content:
  - current user summary
  - environment/build badge
  - recent projects summary
  - local/test trace viewer link
  - diagnostics/about link
- The home screen should demonstrate state and layout primitives without becoming a feature showcase.

### 141. Profile and Diagnostics Placement

Question: Should diagnostics be a separate route or part of profile/about?

Answer: Keep diagnostics as a section inside profile/about at baseline.

Decision:

- Use `/app/profile` for profile/account summary and safe diagnostics/about information.
- Do not create a separate diagnostics route at baseline.
- Split diagnostics into its own route later only if it grows.

### 142. Project Detail Route

Question: Should the seed app include a project detail/edit route?

Answer: Yes.

Decision:

- Include `/app/projects/$projectId` on web and equivalent mobile detail screen.
- Use detail/edit to demonstrate:
  - route params
  - ownership checks
  - not-found handling
  - form reuse
  - typed Convex queries/mutations
- Keep the detail route lean and focused on reference implementation value.

### 143. Project Form Sharing

Question: Should create/edit project forms share rendered components or only schema/field model?

Answer: Share schema and field model, but keep rendered form components platform-specific.

Decision:

- Use shared project form schema and field metadata.
- Web and mobile render their own platform-specific form components.
- Both forms should follow the same behavior:
  - field-level validation
  - submit-level error
  - pending state
  - cancel/back action
  - typed mutation calls
- Avoid forcing a single rendered form abstraction across React DOM and React Native.

### 144. Component Gallery

Question: Should the starter include Storybook or a lighter component gallery?

Answer: Include a local/test-only component gallery and do not add Storybook at baseline.

Decision:

- Add a lightweight component gallery for in-house UI primitives.
- Keep the gallery local/test-only.
- Use the actual app providers, tokens, and UI packages.
- Exclude gallery routes/screens from staging and production builds.
- Use dev-only boundary checks to prevent gallery leakage.
- Do not add Storybook at baseline.
- Rationale:
  - Storybook setup is front-loaded but adds ongoing dependency/config maintenance.
  - A local gallery gives agents practical examples with less tooling surface.

### 145. Component Gallery Placement

Question: Should the component gallery live in a separate app or inside each app?

Answer: Put dev-only galleries inside each app.

Decision:

- Web should expose a local/test-only component gallery route, such as `/app/dev/components`.
- Mobile should expose a local/test-only dev component gallery screen.
- Galleries should render inside the real app runtime and providers.
- This proves primitives work in real platform contexts.
- Galleries must be excluded from staging and production builds.

### 146. Theme Switching

Question: Should the seed app include theme switching from day one?

Answer: Yes.

Decision:

- Support theme modes:
  - system
  - light
  - dark
- Include a theme toggle/control in the app shell, profile/settings, or another small practical location.
- Persist theme preference through approved storage wrappers.
- Include theme examples in the component gallery.
- Include tests for theme behavior where practical.

### 147. Responsive Web Baseline

Question: Should web smoke tests cover desktop and mobile viewport widths?

Answer: Yes.

Decision:

- Web seed routes must work responsively.
- Playwright smoke tests should cover at least:
  - desktop viewport
  - mobile viewport
- Responsive quality still matters even though the template includes a native mobile app.
- Key routes should avoid layout overflow, clipped text, and unusable controls at supported widths.

### 148. Mobile Platform Baseline

Question: Should day-one mobile verification target both iOS and Android?

Answer: Yes. Both platforms should be scaffolded and smoke-tested from day one.

Decision:

- iOS and Android are both first-class mobile targets.
- Include smoke coverage for both platforms.
- Use Expo development builds, not Expo Go.
- Use Expo prebuild/native generation workflows where they improve reproducibility, determinism, and optimization.
- Treat generated native projects/config as controlled build artifacts rather than ad hoc local state.
- Local macOS setup should support iOS simulator and Android emulator/device paths.
- CI/manual mobile workflows should cover both iOS and Android as runner stability allows.
- Mobile smoke flows should prove the seed app starts, authenticates through deterministic local/test auth where applicable, loads projects, creates/edits/archives a project, and emits required telemetry.

### 149. Expo Prebuild Native Folder Policy

Question: Should generated `ios/` and `android/` folders be committed at baseline?

Answer: No, not initially.

Decision:

- Do not commit generated `ios/` and `android/` folders at baseline.
- Use Expo prebuild/native generation where useful, but keep generated native folders out of git initially.
- Make prebuild deterministic and verified.
- Commit native folders later only when a product intentionally owns native customizations.
- Documentation should explain when and why to switch to committed native projects.

### 150. Prebuild Verification Scope

Question: Should Expo prebuild verification run in normal CI or only mobile/release workflows?

Answer: Run lightweight config/prebuild checks in normal CI and full native builds in mobile/release workflows.

Decision:

- Add lightweight mobile config/prebuild verification to normal CI.
- Full native iOS/Android builds belong in mobile/release workflows where runner requirements are appropriate.
- Candidate check: `pnpm mobile:prebuild:check`.
- Prebuild checks should validate that generated native config can be produced deterministically enough for the baseline.
- Avoid making every ordinary PR depend on slow full native builds until the workflow is proven stable.

### 151. Android Tooling Prerequisite

Question: Should bootstrap try to install/configure Android Studio and SDK automatically?

Answer: No. Document Android tooling as required and detect/report it.

Decision:

- Android Studio/SDK/emulator tooling is required for Android local development and smoke testing.
- Bootstrap should detect whether Android tooling appears available.
- If missing, bootstrap should report that Android tooling is required.
- Do not attempt deep automatic Android Studio/SDK installation at baseline.
- Keep installation guidance concise and link to official docs where appropriate.

### 152. iOS Tooling Prerequisite

Question: Should bootstrap try to install Xcode automatically?

Answer: No. Detect/report Xcode requirements.

Decision:

- Xcode is required for iOS local development and smoke testing.
- Bootstrap should detect Xcode command-line availability where practical.
- Candidate checks:
  - `xcode-select`
  - `xcrun simctl`
  - CocoaPods if needed
- If missing, bootstrap should report that Xcode/iOS tooling is required.
- Do not attempt to install Xcode automatically.
- Keep installation guidance concise and link to official docs where appropriate.

### 153. Maestro Installation Policy

Question: Should bootstrap install Maestro in guided mode?

Answer: Yes, and Maestro should be treated as required baseline tooling.

Decision:

- Maestro is a discrete CLI tool and should be installed in guided bootstrap mode.
- Bootstrap and doctor should detect Maestro availability as a required tool.
- In diagnose-only mode, print exact installation guidance.
- In guided-install mode, install Maestro where safe and supported.
- This differs from Xcode/Android Studio, which are full native toolchains and should only be detected/reported.

### 154. Playwright Browser Installation

Question: Should guided bootstrap install Playwright browsers?

Answer: Yes.

Decision:

- Web E2E depends on Playwright browsers.
- Bootstrap should detect whether Playwright browsers are installed.
- In guided-install mode, run the project-approved Playwright browser installation command.
- In diagnose-only mode, print the exact command.
- Use project-local Playwright tooling rather than unmanaged global installs.

### 155. CLI Auth Checks

Question: Should `doctor` check CLI authentication or should only `provision` handle it?

Answer: `doctor` should check read-only status; `provision` should perform login/create/link flows.

Decision:

- `doctor` checks whether required CLIs are installed and authenticated.
- `doctor` remains read-only.
- `provision` performs action-taking flows such as login, create, link, configure, and verify.
- Candidate CLI auth checks:
  - GitHub CLI
  - Vercel CLI
  - Convex CLI
  - EAS CLI
  - Clerk tooling if applicable
- If unauthenticated, scripts should print exact login commands.
- Guided provisioning may run login commands when safe, then verify auth state afterward.

### 156. Doctor Scope and Start Integration

Question: Should `start` always run `doctor` first?

Answer: Run a fast required subset before start. Full doctor remains manual.

Decision:

- Add `./scripts/doctor`.
- `doctor` should check:
  - OS/support level
  - git
  - Homebrew on macOS
  - mise
  - Node/pnpm versions
  - dependency install state
  - Xcode/Android prerequisites
  - CLI availability/auth status
  - ports
  - env/config validity
  - local generated state
  - secret scanner availability
- `./scripts/start` should run a fast required doctor subset first.
- Full doctor can be run manually when deeper diagnosis is needed.

### 157. README Shape

Question: Should README stay concise?

Answer: Yes.

Decision:

- README is the short human-facing entrypoint.
- Target roughly 150-200 lines or less.
- README should cover:
  - what this is
  - quickstart
  - core stack
  - primary commands
  - what gets created
  - docs map
  - license
- Avoid turning README into the architecture manual.
- Deeper guidance belongs in `AGENTS.md` and `docs/`.

### 158. Documentation Structure Standing Rule

Question: How should future documentation-structure decisions be handled?

Answer: Use the `document-codebase` skill guidance as the standing rule.

Decision:

- For documentation structure, follow `document-codebase` without re-asking every file-shape question.
- README remains the short human entrypoint.
- `AGENTS.md` remains the concise agent map.
- `docs/` remains the source of truth.
- Committed generated docs must be sanitized and template-safe.
- Machine-specific generated state belongs under ignored local paths such as `.local/`.
- Re-open documentation decisions only when there is a real product or architecture tradeoff.

### 159. First Implementation Milestone

Question: Should the first build target be tooling/docs/verification skeleton before app code?

Answer: Yes.

Decision:

- Build guardrails before growing app code.
- First implementation milestone should create the repo skeleton, docs foundation, strict TypeScript/tooling, and verification shell.
- Candidate implementation phases:
  - Phase 1: repo skeleton, tooling, docs, strict TypeScript, verify shell.
  - Phase 2: shared contracts and foundation packages: env, core, tokens, UI contracts, errors, feature flags, telemetry contracts.
  - Phase 3: Convex local backend, deterministic auth, seed projects.
  - Phase 4: web app with Vite, TanStack Router, Clerk, and Convex.
  - Phase 5: mobile app with Expo development builds, Clerk, and Convex.
  - Phase 6: telemetry collector and trace viewer.
  - Phase 7: CI, security, and public-release gates.
  - Phase 8: cloud provisioning for Clerk, Convex, Vercel, and EAS.

### 160. Shared Foundation Phase Order

Question: Should shared contracts and UI foundation come before full app implementation?

Answer: Yes.

Decision:

- Shared contracts and foundation packages should be built before full web/mobile vertical slices.
- Web and mobile should consume the correct primitives from the beginning rather than retrofitting them later.
- Phase 2 should include env, core, tokens, UI contracts, errors, feature flags, telemetry contracts, and related foundation pieces.

### 161. Telemetry Phase Split

Question: Should telemetry wait until the collector/viewer phase?

Answer: No. Split telemetry contracts from telemetry tooling.

Decision:

- Telemetry contracts, context, event builders, redaction helpers, and adapter interfaces belong in the shared foundation phase.
- The local SQLite collector and trace viewer can come later as a dedicated tooling phase.
- This keeps trace-first instrumentation available while apps are built, without requiring the viewer to exist immediately.

### 162. Public v0 Scope

Question: Must the first public release fully implement cloud provisioning?

Answer: No. Public v0 should be local-first, with cloud provisioning as the immediate next milestone.

Decision:

- Public v0 focuses on local-first excellence.
- v0 acceptance should include:
  - one-command local start on macOS
  - web app runnable
  - mobile app runnable through development builds
  - local Convex working
  - deterministic auth working
  - seed project flow working
  - verification gate passing
  - docs foundation present
  - basic CI present
  - public-release check passing
- Cloud provisioning should exist as a planned next milestone and follow the decisions in this log.
- The milestone immediately after v0 should focus on fleshing out Clerk, Convex, Vercel, and EAS provisioning.

### 163. Local Maestro And EAS Workflow Reality

Question: Can the starter run mobile Maestro checks locally and also rely on EAS workflow support?

Answer: Use local Maestro directly for the v0 loop, and treat EAS Workflows as hosted CI/release infrastructure.

Decision:

- Local mobile E2E scripts should run Maestro CLI directly against installed Expo development builds.
- The local Maestro wrapper should start LAN mode, inject the Expo dev-client URL, and pin the requested platform so iOS flows cannot run on Android when both simulators are available.
- Android clean-state smoke runs must handle Expo dev-client first-run sheets explicitly.
- EAS supports local native builds through `eas build --local`.
- EAS Workflows support Maestro jobs in hosted workflows, but `eas workflow:run` executes on EAS rather than as a purely local workflow runner.
- Cloud EAS workflow files remain a later specialization after the local-first v0 loop is solid.

### 164. Phase 7 Completion Criteria

Question: What changed when Phase 7 landed?

Answer: Phase 7 added hardened local hooks, verification modes, supply-chain checks, public-release scans, CI split jobs, mobile E2E workflow wiring, Vercel repository config, and docs updates.

Decision:

- Keep `./scripts/verify` as the single primary gate with `--fast`, `--changed`, `--ci`, `--public-release`, and JSON output modes.
- Keep gitleaks, dependency inventory, license policy, forbidden dependency policy, branch/environment policy, Lighthouse 100, mobile scorecard, and public-release scans mechanically enforced.
- Keep the trace viewer integrated into `apps/web` for local/test only; do not deploy it by default.
- Phase 8 remains the next milestone and focuses on guided cloud provisioning for Clerk, Convex, Vercel, EAS, and GitHub secrets.

### 165. Web Loading Boundary Performance Pass

Question: Which Lighthouse diagnostics should the starter address immediately?

Answer: Address the structural loading issues, not the harmless small CSS warning.

Decision:

- Keep the small render-blocking CSS file as-is while Lighthouse estimates no savings.
- Lazy-load sign-in, sign-up, protected app, project, profile, telemetry, and component-gallery routes from the route tree.
- Keep Clerk and Convex out of the root public shell; load them only through auth/protected app boundaries.
- Defer and coalesce startup telemetry sends so instrumentation does not sit on the initial render critical path.
- Add mechanical web-performance checks so future agents cannot accidentally reintroduce eager protected-provider or deep-route imports.
- Leave precise route-level byte budgets as a later specialization once the seed app grows beyond the starter baseline.
