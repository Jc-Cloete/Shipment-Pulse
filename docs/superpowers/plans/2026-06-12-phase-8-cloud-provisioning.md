# Phase 8 Cloud Provisioning Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> Implementation status: Implemented locally as a guided provisioning baseline. Phases 1-8 are complete locally; cloud provisioning remains opt-in and does not block local startup.

**Goal:** Add guided cloud provisioning and customization for Clerk, Convex, Vercel, EAS, GitHub secrets, typed env examples, and provider verification while preserving the local-first default path.

**Architecture:** Provisioning is a separate opt-in command path. `./scripts/start` remains local-first and does not require cloud accounts. `./scripts/provision` reads the typed env matrix, checks CLI availability/auth, performs reliable CLI/API automation, guides unavoidable manual steps, verifies provider state, and records only sanitized local provisioning state under `.local/generated/`.

**Tech Stack:** Convex CLI from `convex` 1.41.0, Vercel CLI 54.12.2, EAS CLI 20.1.0, GitHub CLI, Clerk dashboard/API guided flow, TypeScript CLI commands.

## Implementation Outcome

Status: Verified against repository source and `./scripts/verify --public-release --json` on 2026-06-16.

The task checklist below is preserved as the original implementation plan. The current baseline implements Phase 8 as guided, local-first automation:

- `./scripts/customize` exposes dry-run, JSON, and apply modes for project identity replacement and writes only ignored local customization state on apply.
- `./scripts/provision` supports `local`, `cloud-dev`, `staging`, `production`, and `all` targets with dry-run/JSON/guided modes and writes sanitized provisioning state only under `.local/generated/`.
- Clerk remains explicit guided setup because no reliable Clerk CLI is assumed.
- Convex, Vercel, EAS, and GitHub steps are CLI-first where reliable, using pinned workspace Vercel/EAS CLIs.
- Env examples and `docs/generated/env-contract.md` are generated from the typed env matrix.
- `./scripts/seed`, `./scripts/reset-local`, and `./scripts/stop` are local/test guarded lifecycle commands.
- `./scripts/start` remains local-first; its customization prompt is TTY-only and skips non-interactive automation.
- Full unattended provider provisioning remains intentionally out of scope for this baseline and can be specialized after the template is cloned for a concrete product.

---

## Scope

This plan implements Phase 8 from the approved design. It is the immediate post-v0 cloud milestone. It does not make cloud provisioning required for local startup. It does not add a docs website, contribution workflow, organization/team SaaS model, webhook example, production telemetry vendor, or push notifications.

## File Structure

Create or modify:

```txt
package.json
pnpm-lock.yaml

scripts/provision
scripts/customize
scripts/stop
scripts/reset-local
scripts/seed

tools/cli/src/commands/
  provision.ts
  customize.ts
  stop.ts
  reset-local.ts
  seed.ts

tools/cli/src/provisioning/
  clerk.ts
  convex.ts
  env-writer.ts
  eas.ts
  github.ts
  plan.ts
  provisioning-state.ts
  vercel.ts

tools/cli/src/customize/
  identity.ts
  replacements.ts
  customize-state.ts

packages/env/src/
  env-examples.ts
  env-matrix.ts

.env.example
apps/web/.env.example
apps/mobile/.env.example
convex/.env.example

docs/CONFIGURATION.md
docs/DEPLOYMENT.md
docs/MOBILE.md
docs/RELEASES.md
docs/SECURITY.md
docs/generated/env-contract.md
docs/generated/provisioning-state.example.md
```

## Task 1: Add Provisioning CLI Dependencies and Shims

**Files:**

- Modify: `package.json`
- Modify: `pnpm-lock.yaml`
- Create: `scripts/provision`
- Create: `scripts/customize`
- Create: `scripts/stop`
- Create: `scripts/reset-local`
- Create: `scripts/seed`
- Modify: `tools/cli/src/main.ts`

- [ ] **Step 1: Add exact CLI dependencies**

Run:

```bash
mise exec -- pnpm add -w -D vercel@54.12.2 eas-cli@20.1.0
```

Convex CLI is already available through `convex@1.41.0`. GitHub CLI, gitleaks, Maestro, Xcode, and Android tooling remain system tools checked by `doctor`.

- [ ] **Step 2: Add root scripts**

Update root `package.json`:

```json
{
  "customize": "tsx tools/cli/src/main.ts customize",
  "provision": "tsx tools/cli/src/main.ts provision",
  "reset-local": "tsx tools/cli/src/main.ts reset-local",
  "seed": "tsx tools/cli/src/main.ts seed",
  "stop": "tsx tools/cli/src/main.ts stop"
}
```

- [ ] **Step 3: Add shell shims**

Create shims matching existing script style:

```txt
scripts/provision
scripts/customize
scripts/stop
scripts/reset-local
scripts/seed
```

Each shim must prefer `mise exec -- pnpm exec tsx ...` when `mise` exists and fall back to `pnpm exec tsx ...`.

- [ ] **Step 4: Extend command dispatcher**

`tools/cli/src/main.ts` must dispatch:

```txt
customize
provision
stop
reset-local
seed
```

All commands must support `--help`. Commands with structured state must support `--json`.

- [ ] **Step 5: Verify and commit**

Run:

```bash
./scripts/verify
git add package.json pnpm-lock.yaml scripts tools/cli/src/main.ts
git commit -m "chore: add provisioning command shims"
```

## Task 2: Expand Typed Env Matrix and Generate Env Examples

**Files:**

- Modify: `packages/env/src/env-matrix.ts`
- Create: `packages/env/src/env-examples.ts`
- Modify: `packages/env/src/index.ts`
- Create/replace: `.env.example`
- Create/replace: `apps/web/.env.example`
- Create/replace: `apps/mobile/.env.example`
- Create/replace: `convex/.env.example`
- Replace: `docs/generated/env-contract.md`
- Modify: `docs/CONFIGURATION.md`

- [ ] **Step 1: Expand env matrix**

The env matrix must include:

```txt
APP_ENV
PUBLIC_CONVEX_URL
PUBLIC_CLERK_PUBLISHABLE_KEY
CLERK_SECRET_KEY
CLERK_JWT_ISSUER_DOMAIN
CLERK_JWT_APPLICATION_ID
LOCAL_AUTH_ISSUER
LOCAL_AUTH_JWKS_URL
LOCAL_AUTH_URL
PUBLIC_TELEMETRY_COLLECTOR_URL
VERCEL_PROJECT_ID
VERCEL_ORG_ID
EAS_PROJECT_ID
MOBILE_APP_SCHEME
MOBILE_IOS_BUNDLE_IDENTIFIER
MOBILE_ANDROID_PACKAGE
GIT_SHA
BUILD_TIME
```

Each variable definition must specify:

```txt
name
description
visibility: public | secret
requiredIn
optional
surfaces
fake example value
validation rule
provider destination
```

No code outside env boundary modules may read raw env values.

- [ ] **Step 2: Generate env examples**

Implement `packages/env/src/env-examples.ts` to generate:

```txt
.env.example
apps/web/.env.example
apps/mobile/.env.example
convex/.env.example
```

Examples must contain fake values only. Secret examples must be visibly fake, for example:

```txt
CLERK_SECRET_KEY=replace-with-clerk-secret-key
```

Do not use real-looking keys.

- [ ] **Step 3: Enforce env example freshness**

Update generated-doc/env checks so `./scripts/verify` fails if env examples or `docs/generated/env-contract.md` drift from `envMatrix`.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/verify
git add packages/env .env.example apps/web/.env.example apps/mobile/.env.example convex/.env.example docs/CONFIGURATION.md docs/generated/env-contract.md
git commit -m "feat: generate typed env examples"
```

## Task 3: Add Template Customization Command

**Files:**

- Create: `tools/cli/src/commands/customize.ts`
- Create: `tools/cli/src/customize/identity.ts`
- Create: `tools/cli/src/customize/replacements.ts`
- Create: `tools/cli/src/customize/customize-state.ts`
- Modify: `README.md`
- Modify: `docs/CONFIGURATION.md`
- Modify: `docs/DEPLOYMENT.md`

- [ ] **Step 1: Define identity schema**

Customization inputs:

```txt
project display name
package scope
web app title
mobile app name
mobile slug
mobile scheme
iOS bundle identifier
Android package name
Vercel project name
Convex project name
Clerk staging app name
Clerk production app name
README title
```

Validation:

```txt
package scope starts with @ and contains lowercase segments
mobile scheme is lowercase URL-safe
iOS bundle identifier is reverse-DNS
Android package is reverse-DNS lowercase
names contain no secrets
```

- [ ] **Step 2: Implement dry-run and apply**

Command forms:

```bash
./scripts/customize --dry-run
./scripts/customize --yes
./scripts/customize --json
```

Default behavior is interactive. Dry run prints a replacement plan without writing files. Apply mode writes files and records sanitized state in:

```txt
.local/generated/customize-state.json
```

Do not commit local customization state.

- [ ] **Step 3: Detect uncustomized template in start**

`./scripts/start` must detect obvious uncustomized values and offer:

```txt
run ./scripts/customize now
continue with default starter identity
exit
```

Skipping customization remains allowed for local evaluation.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/customize --dry-run --json
./scripts/verify
git add tools/cli README.md docs/CONFIGURATION.md docs/DEPLOYMENT.md scripts/start
git commit -m "feat: add template customization command"
```

## Task 4: Implement Provisioning State and Plan Engine

**Files:**

- Create: `tools/cli/src/commands/provision.ts`
- Create: `tools/cli/src/provisioning/plan.ts`
- Create: `tools/cli/src/provisioning/provisioning-state.ts`
- Create: `tools/cli/src/provisioning/env-writer.ts`
- Create: `docs/generated/provisioning-state.example.md`
- Modify: `docs/DEPLOYMENT.md`
- Modify: `docs/SECURITY.md`

- [ ] **Step 1: Define targets**

Provision targets:

```txt
local
cloud-dev
staging
production
all
```

Command forms:

```bash
./scripts/provision --target staging --dry-run
./scripts/provision --target staging
./scripts/provision --target production --yes
./scripts/provision --target all --json
```

Default target is `cloud-dev` if omitted.

- [ ] **Step 2: Define state model**

Sanitized local state path:

```txt
.local/generated/provisioning-state.json
```

State records:

```txt
target
provider
resource display name
resource status
required manual steps
verified timestamp
env variable presence only
links to provider dashboard
```

State must never store secret values, tokens, private keys, raw env values, or personal account details beyond provider/resource labels needed for follow-up.

- [ ] **Step 3: Add dry-run planning**

Dry-run must print:

```txt
what will be checked
what will be created or linked
what manual steps remain
what env variables will be set
what verification runs afterward
```

Do not mutate local files or provider state in dry-run.

- [ ] **Step 4: Add env writers**

Provisioning may write only:

```txt
ignored local env files
provider secret stores
.local/generated/provisioning-state.json
```

It must never write real staging/production secrets to committed files.

- [ ] **Step 5: Verify and commit**

Run:

```bash
./scripts/provision --target staging --dry-run --json
./scripts/verify
git add tools/cli docs/generated/provisioning-state.example.md docs/DEPLOYMENT.md docs/SECURITY.md
git commit -m "feat: add provisioning plan engine"
```

## Task 5: Implement Provider Provisioners

**Files:**

- Create: `tools/cli/src/provisioning/convex.ts`
- Create: `tools/cli/src/provisioning/vercel.ts`
- Create: `tools/cli/src/provisioning/eas.ts`
- Create: `tools/cli/src/provisioning/github.ts`
- Create: `tools/cli/src/provisioning/clerk.ts`
- Modify: `tools/cli/src/commands/doctor.ts`
- Modify: `docs/DEPLOYMENT.md`
- Modify: `docs/MOBILE.md`
- Modify: `docs/SECURITY.md`

- [ ] **Step 1: Convex provisioner**

Checks:

```txt
convex CLI available
convex auth status
local deployment selectable
staging deployment exists or can be created
production deployment exists or can be linked
deploy keys available for CI when needed
```

Automation:

```bash
convex deployment select local
convex deployment create staging --type prod --select
convex deployment token create github-staging --deployment staging
convex deployment token create github-production --prod
```

Verify with `convex function-spec --deployment <target>` where available.

- [ ] **Step 2: Vercel provisioner**

Checks:

```txt
vercel CLI available
vercel auth status
project linked
root/output/build settings match vercel.json
required env variables present for preview/staging/production
prod branch mapping documented
```

Automation:

```bash
vercel link
vercel env add <name> preview
vercel env add <name> production
vercel pull --environment=preview
```

Do not commit `.vercel/`.

- [ ] **Step 3: EAS provisioner**

Checks:

```txt
eas CLI available
eas auth status
Expo project linked
EAS project ID present only in typed config/provider state
development/staging/production profiles exist
local build prerequisites reported
```

Automation:

```bash
eas init
eas project:info
eas build --local --platform ios --profile development
eas build --local --platform android --profile development
```

Cloud builds and credentials are guided until the operator confirms platform-account readiness.

- [ ] **Step 4: GitHub provisioner**

Checks:

```txt
gh CLI available
gh auth status
repo exists
secret scanning/push protection guidance shown
required Actions secrets present
```

Automation:

```bash
gh secret set CONVEX_DEPLOY_KEY_STAGING
gh secret set CONVEX_DEPLOY_KEY_PRODUCTION
gh secret set VERCEL_TOKEN
gh secret set VERCEL_ORG_ID
gh secret set VERCEL_PROJECT_ID
```

Do not print secret values.

- [ ] **Step 5: Clerk provisioner**

No npm Clerk CLI package is assumed. Implement guided/manual flow by default, with optional API verification only when a Clerk secret key is provided through an ignored local env file.

Guided steps:

```txt
create Clerk staging application
create Clerk production application
enable Convex JWT template named convex
record publishable keys into provider env stores
record secret keys into provider secret stores
record issuer domain and application ID for Convex auth.config.ts
verify staging and production apps are separate
verify local/test deterministic auth remains separate
```

The script must pause with exact dashboard links/instructions, then verify required values are present before continuing.

- [ ] **Step 6: Verify and commit**

Run:

```bash
./scripts/provision --target staging --dry-run
./scripts/doctor --json
./scripts/verify
git add tools/cli docs/DEPLOYMENT.md docs/MOBILE.md docs/SECURITY.md
git commit -m "feat: add cloud provider provisioners"
```

## Task 6: Add Seed, Reset, Stop, and Local Resource Safety

**Files:**

- Create: `tools/cli/src/commands/seed.ts`
- Create: `tools/cli/src/commands/reset-local.ts`
- Create: `tools/cli/src/commands/stop.ts`
- Modify: `scripts/seed`
- Modify: `scripts/reset-local`
- Modify: `scripts/stop`
- Modify: `docs/RELIABILITY.md`
- Modify: `docs/TESTING.md`

- [ ] **Step 1: Seed command**

`./scripts/seed` runs the Convex local/test seed mutation and records sanitized seed status in `.local/generated/local-services.json`.

Allowed targets:

```txt
local
test
```

The command must refuse staging/production.

- [ ] **Step 2: Reset command**

`./scripts/reset-local` supports:

```bash
./scripts/reset-local
./scripts/reset-local --seed
./scripts/reset-local --yes --seed
```

It may delete:

```txt
.convex local state
.local/telemetry
.local/generated local state
local generated mobile prebuild copies
```

It must print targets before deletion and require interactive confirmation unless `--yes` is present after proving the target is local/test.

- [ ] **Step 3: Stop command**

`./scripts/stop` stops repo-managed services:

```txt
local-auth
Convex dev process
telemetry collector
trace viewer
web app
Expo dev server
tmux session if used
```

It must not kill unrelated user processes. It uses repo-managed pid/session metadata under `.local/generated/`.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/seed --help
./scripts/reset-local --help
./scripts/stop --help
./scripts/verify
git add tools/cli scripts docs/RELIABILITY.md docs/TESTING.md
git commit -m "chore: add local lifecycle commands"
```

## Task 7: Final Provisioning Verification

**Files:**

- Modify only if verification exposes a concrete defect.

- [ ] **Step 1: Dry-run all targets**

Run:

```bash
./scripts/provision --target local --dry-run --json
./scripts/provision --target cloud-dev --dry-run --json
./scripts/provision --target staging --dry-run --json
./scripts/provision --target production --dry-run --json
```

Expected:

```txt
valid JSON
no secret values
clear manual Clerk steps
provider actions listed
verification actions listed
```

- [ ] **Step 2: Public release safety**

Run:

```bash
./scripts/verify --public-release
```

Expected:

```txt
no real provider IDs committed
no local provisioning state committed
env examples use fake values only
```

- [ ] **Step 3: Commit stabilization fixes if required**

If verification required changes:

```bash
git add .
git commit -m "chore: stabilize provisioning flow"
```

## Completion Criteria

Phase 8 is complete when:

- [x] `./scripts/start` remains fully local-first.
- [x] `./scripts/customize` handles project identity with dry-run/apply modes.
- [x] `./scripts/provision` supports local, cloud-dev, staging, production, all, dry-run, JSON, and guided mode.
- [x] Clerk is handled through explicit guided steps and verified values; no unreliable Clerk CLI assumption exists.
- [x] Convex, Vercel, EAS, and GitHub provisioning are CLI-first where reliable.
- [x] Env examples and generated env docs come from the typed env matrix.
- [x] Real env values, provider IDs, secrets, and local provisioning state are not committed.
- [x] `./scripts/seed`, `./scripts/reset-local`, and `./scripts/stop` are safe and local/test guarded.
- [x] `./scripts/verify --public-release` exits 0 after the final Phase 8 documentation/status pass.
