# Phase 7 CI Security Public Release Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> Implementation status: Implemented locally. Phase 7 hook tooling, verification modes, supply-chain checks, public-release scans, performance/mobile gates, split CI, mobile E2E workflow wiring, and Vercel repository config are implemented.

**Goal:** Harden verification, local hooks, CI, supply-chain checks, dependency/license policy, Lighthouse/mobile score gates, Vercel config, and public-release safety checks.

**Architecture:** `./scripts/verify` remains the single primary gate and gains explicit modes. Local hooks stay fast and staged. CI runs split jobs for precise failure surfaces. Public-release mode adds bounded gitleaks, reachable-history, and current-tree publish-safety scans. This phase prepares the public template for safe publication without adding community contribution workflow files.

**Tech Stack:** GitHub Actions, gitleaks, lefthook 2.1.9, lint-staged 17.0.7, pnpm licenses, npm advisory bulk API, Playwright, Lighthouse CI, Maestro, Vercel static config.

---

## Scope

This plan implements Phase 7 from the approved design. It does not provision Clerk, Convex, Vercel, or EAS cloud resources. It does not add `CODEOWNERS`, contribution workflow files, issue templates, PR templates, code of conduct, or formal package versioning.

## File Structure

Create or modify:

```txt
package.json
pnpm-lock.yaml
lefthook.yml
lint-staged.config.ts
.gitleaks.toml
vercel.json

.github/dependabot.yml
.github/workflows/ci.yml
.github/workflows/public-release.yml
.github/workflows/mobile-e2e.yml

tools/cli/src/checks/
  branch-environment.ts
  dependency-inventory.ts
  forbidden-dependencies.ts
  generated-docs.ts
  license-policy.ts
  public-release.ts
  secret-scan.ts
  verification-mode.ts
  web-performance.ts

tools/cli/src/commands/doctor.ts
tools/cli/src/commands/verify.ts

docs/DEPENDENCIES.md
docs/DEPLOYMENT.md
docs/QUALITY.md
docs/RELEASES.md
docs/SECURITY.md
docs/TESTING.md
docs/generated/dependency-inventory.md
```

## Task 1: Add Local Hook Tooling

**Files:**

- Modify: `package.json`
- Modify: `pnpm-lock.yaml`
- Create: `lefthook.yml`
- Create: `lint-staged.config.ts`
- Create: `.gitleaks.toml`
- Modify: `docs/SECURITY.md`
- Modify: `docs/QUALITY.md`

- [ ] **Step 1: Add exact hook dependencies**

Run:

```bash
mise exec -- pnpm add -w -D lefthook@2.1.9 lint-staged@17.0.7
```

Add scripts:

```json
{
  "hooks:install": "lefthook install",
  "lint:staged": "lint-staged"
}
```

- [ ] **Step 2: Configure fast hooks**

Create `lefthook.yml`:

```yaml
pre-commit:
  commands:
    gitleaks:
      run: gitleaks protect --staged --redact
    lint-staged:
      run: pnpm lint:staged
    source-policy:
      run: pnpm exec tsx tools/cli/src/main.ts verify --fast

pre-push:
  commands:
    changed:
      run: pnpm exec tsx tools/cli/src/main.ts verify --changed
```

Create `lint-staged.config.ts`:

```ts
const config = {
  "*.{ts,tsx,md,json,yml,yaml,css}": ["prettier --write"],
  "*.{ts,tsx}": ["eslint --max-warnings=0"],
};

export default config;
```

- [ ] **Step 3: Configure gitleaks**

Create `.gitleaks.toml` with:

```toml
title = "agent-first-starter"

[allowlist]
description = "Template-safe example allowlist"
paths = [
  '''docs/superpowers/.*''',
]
```

False positives require a comment explaining why the sample is template-safe. Do not allowlist real secrets.

- [ ] **Step 4: Update docs**

Document hook expectations:

- pre-commit is fast and staged.
- pre-push is a changed/affected gate.
- CI remains the full authority.
- `gitleaks` must be installed by bootstrap/doctor before hooks are considered fully active.

- [ ] **Step 5: Verify and commit**

Run:

```bash
./scripts/verify
git add package.json pnpm-lock.yaml lefthook.yml lint-staged.config.ts .gitleaks.toml docs/SECURITY.md docs/QUALITY.md
git commit -m "chore: add local quality hooks"
```

## Task 2: Add Verification Modes

**Files:**

- Create: `tools/cli/src/checks/verification-mode.ts`
- Modify: `tools/cli/src/commands/verify.ts`
- Modify: `scripts/verify`
- Modify: `docs/QUALITY.md`
- Modify: `docs/TESTING.md`

- [ ] **Step 1: Define verification modes**

Implement:

```ts
export type VerificationMode = "default" | "fast" | "changed" | "ci" | "public-release";
```

Parse flags:

```txt
./scripts/verify
./scripts/verify --fast
./scripts/verify --changed
./scripts/verify --ci
./scripts/verify --public-release
```

Behavior:

```txt
fast             docs/source/forbidden/env checks and staged-friendly lint
changed          changed/affected checks for pre-push
default          full local gate
ci               full CI gate with frozen assumptions
public-release   ci plus publish safety/history scans
```

- [ ] **Step 2: Update shell shim**

`scripts/verify` must pass mode flags through to the TypeScript CLI, then run mode-appropriate package manager commands. Avoid duplicating mode logic in shell.

- [ ] **Step 3: Add JSON output**

`verify --json` must include:

```txt
mode
ok
checks
startedAt
finishedAt
durationMs
```

No secrets or raw env values may appear in JSON output.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/verify --fast
./scripts/verify --changed
./scripts/verify --json
./scripts/verify
git add tools/cli scripts/verify docs/QUALITY.md docs/TESTING.md
git commit -m "chore: add verification modes"
```

## Task 3: Add Supply Chain and Dependency Checks

**Files:**

- Create: `tools/cli/src/checks/dependency-inventory.ts`
- Create: `tools/cli/src/checks/forbidden-dependencies.ts`
- Create: `tools/cli/src/checks/license-policy.ts`
- Modify: `tools/cli/src/commands/verify.ts`
- Modify: `docs/DEPENDENCIES.md`
- Replace: `docs/generated/dependency-inventory.md`

- [ ] **Step 1: Generate dependency inventory**

Implement `dependency-inventory.ts` to read:

```txt
package.json files
pnpm-lock.yaml
pnpm licenses list --json
```

Generate `docs/generated/dependency-inventory.md` with:

```txt
dependency name
version
workspace owner
dependency type
license
runtime/dev classification
approved build script status
```

- [ ] **Step 2: Enforce license policy**

Allowed by default:

```txt
MIT
Apache-2.0
BSD-2-Clause
BSD-3-Clause
ISC
0BSD
```

Review-required and failing until documented:

```txt
MPL-2.0
LGPL*
EPL*
CC*
```

Blocked by default for runtime dependencies:

```txt
GPL*
AGPL*
unknown
UNLICENSED
custom restrictive licenses
```

License allowlist entries must live in `docs/DEPENDENCIES.md` with package, version, license, reason, and date.

- [ ] **Step 3: Enforce forbidden dependency policy**

Checks must fail baseline additions of:

```txt
TanStack Query
SWR
Redux
Apollo
MobX
styled-components
Emotion
Tailwind
NativeWind
Storybook
OpenTelemetry packages
product analytics SDKs
```

The failure message must explain the approved alternative or future-adapter path.

- [ ] **Step 4: Add audit**

`verify --ci` and `verify --public-release` must run the bounded dependency advisory audit generated from `pnpm-lock.yaml`:

```txt
pnpm-lock.yaml -> npm bulk advisory API -> fail on high/critical advisories
```

Audit exceptions require a documented entry in `docs/DEPENDENCIES.md` and must expire.

- [ ] **Step 5: Verify and commit**

Run:

```bash
./scripts/verify
git add tools/cli docs/DEPENDENCIES.md docs/generated/dependency-inventory.md
git commit -m "chore: add dependency supply chain checks"
```

## Task 4: Add Secret, Public-Release, and Branch/Env Checks

**Files:**

- Create: `tools/cli/src/checks/secret-scan.ts`
- Create: `tools/cli/src/checks/public-release.ts`
- Create: `tools/cli/src/checks/branch-environment.ts`
- Modify: `tools/cli/src/commands/doctor.ts`
- Modify: `tools/cli/src/commands/verify.ts`
- Modify: `docs/SECURITY.md`
- Modify: `docs/DEPLOYMENT.md`
- Modify: `docs/RELEASES.md`

- [ ] **Step 1: Add gitleaks checks**

Implement:

```txt
verify --fast             no gitleaks unless running as hook
verify                    gitleaks detect --source . --redact
verify --ci               gitleaks detect --source . --redact
verify --public-release   bounded gitleaks latest scan plus reachable-history/current-tree publish scan
```

If `gitleaks` is missing, `doctor` fails in hardened phases with the exact install guidance. `verify` must fail with an actionable error instead of silently skipping.

- [ ] **Step 2: Add public release safety scan**

`public-release.ts` must fail on committed:

```txt
personal machine paths such as /Users/
real Clerk keys or project IDs
real Convex deployment names/URLs except template example values
real Vercel project IDs
real EAS project IDs
private URLs
LAN IPs
local traces/logs/screenshots
.local or .convex state
tracked env files other than examples
machine-specific generated state
missing Apache-2.0 license
README/AGENTS broken links
```

Scan current tree and verify Git history reachability in `--public-release`. Full historical content scanning is a future hardening option if a bounded implementation can avoid non-terminating local runs on large generated-doc histories.

- [ ] **Step 3: Add branch/environment policy**

`branch-environment.ts` must enforce:

```txt
main -> staging
prod -> production
local/test auth only in local/test
Vercel production only from prod
staging must not use production Clerk/Convex identifiers
production must not use staging Clerk/Convex identifiers
```

CI uses explicit branch refs. Local runs may warn when branch data is unavailable, but public-release mode must fail on ambiguity.

- [ ] **Step 4: Update release docs**

Document:

```txt
feature branch -> PR -> main
main -> staging
validated main -> PR -> prod
prod -> production/public-release checks
mobile release manual approval allowed
```

Do not add commitlint or Conventional Commit enforcement.

- [ ] **Step 5: Verify and commit**

Run:

```bash
./scripts/verify --public-release
git add tools/cli docs/SECURITY.md docs/DEPLOYMENT.md docs/RELEASES.md
git commit -m "chore: add public release safety checks"
```

## Task 5: Add Web Performance and Mobile Score Gates

**Files:**

- Create: `tools/cli/src/checks/web-performance.ts`
- Modify: `apps/web/lighthouserc.cjs`
- Modify: `tools/cli/src/commands/verify.ts`
- Modify: `docs/QUALITY.md`
- Modify: `docs/TESTING.md`

- [ ] **Step 1: Enforce Lighthouse baseline**

`verify` must run the web Lighthouse baseline after a production build/preview is available.

Required categories:

```txt
performance: 100
accessibility: 100
best practices: 100
seo: 100
```

If a product-specific change later lowers this, the change requires a documented quality decision. The starter baseline must be clean.

- [ ] **Step 2: Add bundle and page-size reporting**

Generate a report under ignored `.local/generated/web-performance.json` and a template-safe summary in docs only when no local/private URLs are included.

Fail on:

```txt
forbidden heavy dependencies
obvious uncompressed page bloat from accidental imports
trace viewer included in Vercel production build
dev-only gallery reachable in staging/production
```

Precise byte budgets may warn until the seed app stabilizes, but the Lighthouse category target is blocking.

- [ ] **Step 3: Add mobile scorecard check**

Verification must report:

```txt
Expo config valid
prebuild check passes
Hermes enabled where appropriate
zero sensitive permissions
Maestro flows configured for iOS and Android
startup smoke threshold documented
no direct SecureStore imports outside wrapper
no obvious runtime warning allowlist entries
```

Full Maestro execution remains CI manual/scheduled/release-gated until stable.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/verify
git add tools/cli apps/web/lighthouserc.cjs docs/QUALITY.md docs/TESTING.md
git commit -m "chore: add performance quality gates"
```

## Task 6: Expand GitHub Actions

**Files:**

- Modify: `.github/workflows/ci.yml`
- Modify: `.github/workflows/public-release.yml`
- Create: `.github/workflows/mobile-e2e.yml`
- Modify: `.github/dependabot.yml`
- Modify: `docs/QUALITY.md`
- Modify: `docs/TESTING.md`

- [ ] **Step 1: Split CI failure surfaces**

Update `.github/workflows/ci.yml` jobs:

```txt
structure
quality
test
e2e-web
security
build
```

Use:

```txt
macos-latest
actions/checkout@v5
jdx/mise-action@v3
pnpm install --frozen-lockfile
```

Each job should run the narrowest command that produces a clear failure surface. `verify --ci` must remain available as the full aggregate.

- [ ] **Step 2: Public release workflow**

`.github/workflows/public-release.yml` runs on:

```txt
workflow_dispatch
push to prod
```

It must checkout with `fetch-depth: 0` and run:

```bash
./scripts/verify --public-release
```

- [ ] **Step 3: Mobile E2E workflow**

Create `.github/workflows/mobile-e2e.yml` with:

```txt
workflow_dispatch
schedule
push to prod
```

Start with prebuild/config checks and Maestro flow wiring. Full simulator/emulator execution may be guarded behind runner capability checks, but skipped runs must be explicit in logs.

- [ ] **Step 4: Expand Dependabot groups**

Groups:

```txt
Convex and Clerk
Expo and React Native
React and Vite web
testing tools
linting and formatting
GitHub Actions
Vercel/build tooling
telemetry collector tooling
```

Security updates remain visible.

- [ ] **Step 5: Verify and commit**

Run:

```bash
./scripts/verify --ci
git add .github docs/QUALITY.md docs/TESTING.md
git commit -m "ci: split verification workflows"
```

## Task 7: Add Vercel Repository Config

**Files:**

- Create: `vercel.json`
- Modify: `docs/DEPLOYMENT.md`
- Modify: `docs/RELEASES.md`

- [ ] **Step 1: Add repo-safe Vercel config**

Create `vercel.json`:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "buildCommand": "pnpm --filter @starter/web build",
  "devCommand": "pnpm --filter @starter/web dev",
  "framework": null,
  "installCommand": "pnpm install --frozen-lockfile",
  "outputDirectory": "apps/web/dist"
}
```

Do not commit `.vercel/` or project IDs.

- [ ] **Step 2: Add deployment docs**

Document:

```txt
Vercel deploys apps/web only
main maps to staging/preview
prod maps to production
trace viewer is not deployed by default
project-specific Vercel env/config comes in Phase 8 provisioning
```

- [ ] **Step 3: Verify and commit**

Run:

```bash
./scripts/verify --public-release
git add vercel.json docs/DEPLOYMENT.md docs/RELEASES.md
git commit -m "chore: add vercel deployment config"
```

## Completion Criteria

Phase 7 is complete when:

- Fast hooks are configured and documented.
- `./scripts/verify` supports default, fast, changed, ci, and public-release modes.
- Secret scanning, dependency inventory, license policy, runtime dependency audit, branch/env policy, and public-release scans run in the correct modes.
- Lighthouse baseline is blocking at clean 100 category scores.
- Mobile scorecard/prebuild checks are in verification.
- CI is split into clear jobs and public-release runs on `prod`.
- Mobile E2E workflow exists for manual/scheduled/release-gated runs.
- Vercel config deploys only `apps/web` and commits no project IDs.
- No public contribution workflow files are added.
- `./scripts/verify --public-release` exits 0.
