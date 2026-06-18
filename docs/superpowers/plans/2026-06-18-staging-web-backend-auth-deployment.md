# Staging Web Backend Auth Deployment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deploy Shipment Pulse web plus backend/auth to a first staging environment from pushed `main`.

**Architecture:** Clerk provides real staging authentication, Convex provides the staging backend and verifies Clerk JWTs, and Vercel serves the Vite web app. This pass is intentionally web/backend/auth only; EAS/mobile staging is deferred.

**Tech Stack:** GitHub, Vercel CLI `54.12.2`, Convex CLI `1.41.0`, Clerk dashboard, pnpm `11.6.0`, Vite React web app, Convex TypeScript backend.

---

## File Structure

- `docs/superpowers/specs/2026-06-18-staging-web-backend-auth-design.md`: approved design source for this plan.
- `docs/superpowers/plans/2026-06-18-staging-web-backend-auth-deployment.md`: this executable plan.
- `docs/DEPLOYMENT.md`: existing deployment contract; do not edit unless execution reveals a durable behavior change.
- `docs/CONFIGURATION.md`: existing env contract; do not edit unless execution reveals a durable behavior change.
- `vercel.json`: existing Vercel build contract for `apps/web`; no planned edit.
- `apps/web/src/config/env.ts`: current Vite env reader; no planned edit. Vercel must set `VITE_*` build env names for the web bundle.
- `convex/auth.config.ts` and `convex/env.ts`: current Convex auth env boundary; no planned edit.
- `.vercel/`, `.env.local`, `.local/generated/provisioning-state.json`: ignored local/provider state only; never commit.

## References

- Convex multiple deployments: https://docs.convex.dev/production/multiple-deployments
- Convex deploy keys: https://docs.convex.dev/cli/deploy-key-types
- Convex Clerk auth: https://docs.convex.dev/auth/clerk
- Vercel Git production branch and preview behavior: https://vercel.com/docs/git
- Vercel staging environment options: https://vercel.com/kb/guide/set-up-a-staging-environment-on-vercel

### Task 1: Confirm Deployment Source

**Files:**

- Read: `docs/superpowers/specs/2026-06-18-staging-web-backend-auth-design.md`
- Read: `docs/DEPLOYMENT.md`
- Read: `docs/CONFIGURATION.md`
- Modify: none

- [ ] **Step 1: Confirm local branch and remote tracking state**

Run:

```bash
git status --short --branch
git rev-parse main
git rev-parse origin/main
git log --oneline --decorate -3
```

Expected:

- Branch is `main`.
- `main` and `origin/main` resolve to the same SHA.
- No tracked app/config changes are staged or unstaged.
- If this plan file is still uncommitted, it is the only docs change and must not be included in a local Vercel source upload.

- [ ] **Step 2: Confirm repo provisioning plan shape**

Run:

```bash
./scripts/provision --target staging --dry-run --json
```

Expected:

- JSON contains `"ok": true`.
- JSON contains `"target": "staging"`.
- Planned providers include Clerk, Convex, Vercel, EAS, and GitHub.
- EAS steps are ignored for this pass because mobile staging is out of scope.

- [ ] **Step 3: Confirm pushed commit remains the deployment source**

Run:

```bash
DEPLOY_SHA="$(git rev-parse origin/main)"
printf 'DEPLOY_SHA=%s\n' "$DEPLOY_SHA"
```

Expected:

- The printed SHA matches the `origin/main` SHA from Step 1.
- Use this value when comparing Vercel deployment metadata or GitHub deployment state.

### Task 2: Verify Provider Access

**Files:**

- Modify: none
- Ignored local state may change: `.vercel/`, `.env.local`, `.local/generated/provisioning-state.json`

- [ ] **Step 1: Verify GitHub CLI auth**

Run:

```bash
gh auth status
```

Expected:

- GitHub CLI is authenticated for `github.com`.
- The authenticated account can access `Jc-Cloete/Shipment-Pulse`.

- [ ] **Step 2: Verify Vercel CLI auth**

Run:

```bash
pnpm exec vercel whoami
```

Expected:

- Command prints the Vercel user or team scope.
- If the command asks for login, complete `pnpm exec vercel login` and rerun this step.

- [ ] **Step 3: Verify Convex CLI auth**

Run:

```bash
pnpm exec convex dashboard
```

Expected:

- Command opens or prints a Convex dashboard URL.
- If the command asks for login or browser authorization, complete it and rerun this step.

- [ ] **Step 4: Confirm provider access is enough to continue**

Run:

```bash
pnpm exec vercel project list >/tmp/shipment-pulse-vercel-projects.txt
test -s /tmp/shipment-pulse-vercel-projects.txt
pnpm exec convex function-spec --deployment staging >/tmp/shipment-pulse-convex-staging-spec.txt || true
```

Expected:

- Vercel projects command writes non-empty output.
- Convex function spec may fail if staging does not exist yet; that is acceptable before Task 4.

### Task 3: Configure Clerk Staging

**Files:**

- Modify: none
- Provider state: Clerk staging application

- [ ] **Step 1: Open Clerk dashboard**

Run:

```bash
open https://dashboard.clerk.com/
```

Expected:

- Clerk dashboard opens in the browser.
- Use or create a separate application named `Shipment Pulse Staging`.

- [ ] **Step 2: Enable web sign-in for staging**

In the Clerk dashboard for `Shipment Pulse Staging`:

- Enable email-based sign-in.
- Keep OAuth providers disabled unless they are already configured for the same staging app.
- Copy the publishable key.
- Copy the secret key.
- Copy the issuer/frontend API URL used as the JWT issuer domain.

Expected:

- You have a publishable key for Vercel web env.
- You have a secret key for provider-side secret storage.
- You have a Clerk issuer domain beginning with `https://`.

- [ ] **Step 3: Enable Convex JWT token**

In the Clerk dashboard for `Shipment Pulse Staging`:

- Activate the Convex integration if Clerk offers it.
- Ensure the JWT token/template name is exactly `convex`.
- Ensure the Convex application ID/audience is `convex`.

Expected:

- Clerk can issue the token that `ConvexProviderWithClerk` requests as `convex`.
- The `aud` value expected by Convex is `convex`.

- [ ] **Step 4: Capture values only in shell memory**

Run each command and paste the requested provider value at the prompt:

```bash
read -r SP_CLERK_PUBLISHABLE_KEY
read -r -s SP_CLERK_SECRET_KEY
printf '\n'
read -r SP_CLERK_JWT_ISSUER_DOMAIN
SP_CLERK_JWT_APPLICATION_ID="convex"
```

Expected:

- `SP_CLERK_PUBLISHABLE_KEY`, `SP_CLERK_SECRET_KEY`, `SP_CLERK_JWT_ISSUER_DOMAIN`, and `SP_CLERK_JWT_APPLICATION_ID` exist only in the active shell.
- No secret is written to a tracked file.

### Task 4: Provision Convex Staging

**Files:**

- Read: `convex/auth.config.ts`
- Read: `convex/env.ts`
- Ignored local state may change: `.env.local`
- Modify: none

- [ ] **Step 1: Create or select Convex staging deployment**

Run:

```bash
pnpm exec convex deployment create staging --type prod --select
```

Expected:

- Command creates and selects a deployment referenced as `staging`.
- If Convex reports that `staging` already exists, run:

```bash
pnpm exec convex deployment select staging
```

Expected after fallback:

- Staging deployment is selected for subsequent Convex commands.

- [ ] **Step 2: Set Convex staging auth env**

Run:

```bash
pnpm exec convex env set --deployment staging APP_ENV staging
pnpm exec convex env set --deployment staging CLERK_JWT_ISSUER_DOMAIN "$SP_CLERK_JWT_ISSUER_DOMAIN"
pnpm exec convex env set --deployment staging CLERK_JWT_APPLICATION_ID "$SP_CLERK_JWT_APPLICATION_ID"
pnpm exec convex env set --deployment staging PUBLIC_DEMO_MODE true
```

Expected:

- Each command exits 0.
- No secret value is printed into tracked files.

- [ ] **Step 3: Verify Convex staging env**

Run:

```bash
pnpm exec convex env list --deployment staging
```

Expected:

- Output includes `APP_ENV=staging`.
- Output includes `CLERK_JWT_ISSUER_DOMAIN=` with the Clerk staging issuer.
- Output includes `CLERK_JWT_APPLICATION_ID=convex`.
- Output includes `PUBLIC_DEMO_MODE=true`.

- [ ] **Step 4: Deploy Convex functions to staging**

Run:

```bash
mkdir -p .local/generated
pnpm exec convex deployment token create shipment-pulse-staging-local --deployment staging --save-env .local/generated/convex-staging.env
CONVEX_DEPLOY_KEY="$(awk -F= '$1 == "CONVEX_DEPLOY_KEY" { sub(/^[^=]*=/, ""); print; exit }' .local/generated/convex-staging.env)" pnpm exec convex deploy --message "staging deploy from origin/main"
```

Expected:

- A deployment-scoped key is saved only under ignored `.local/generated/`.
- `convex deploy` typechecks, bundles, and pushes functions to staging.
- Generated Convex files remain unchanged or are intentionally regenerated by the CLI.

- [ ] **Step 5: Verify Convex function spec**

Run:

```bash
pnpm exec convex function-spec --deployment staging >/tmp/shipment-pulse-convex-staging-spec.txt
test -s /tmp/shipment-pulse-convex-staging-spec.txt
```

Expected:

- Function spec command exits 0.
- The output file is non-empty.

- [ ] **Step 6: Seed staging demo data**

Run:

```bash
pnpm exec convex run --deployment staging internal/seed:seedLocalData
```

Expected:

- Command exits 0.
- Seed is idempotent; rerunning does not create broken duplicate app state.

### Task 5: Configure Vercel Staging

**Files:**

- Read: `vercel.json`
- Read: `apps/web/src/config/env.ts`
- Ignored local state may change: `.vercel/`, `.vercel/project.json`, `.env.local`
- Modify: none

- [ ] **Step 1: Derive Convex staging URL**

Run:

```bash
pnpm exec convex env get --deployment staging APP_ENV >/tmp/shipment-pulse-convex-env-check.txt
pnpm exec convex dashboard
```

Expected:

- Env get confirms staging deployment access.
- Dashboard provides the staging deployment client URL.

- [ ] **Step 2: Capture Convex and telemetry URLs**

Run each command and paste the requested value at the prompt:

```bash
read -r SP_CONVEX_STAGING_URL
read -r SP_TELEMETRY_COLLECTOR_URL
```

Expected:

- `SP_CONVEX_STAGING_URL` is the Convex staging client URL.
- `SP_TELEMETRY_COLLECTOR_URL` is the explicit staging telemetry collector or adapter URL.
- Neither value is committed.

- [ ] **Step 3: Link Vercel project**

Run:

```bash
pnpm exec vercel link
```

Expected:

- Project is linked to the Shipment Pulse web deployment.
- `.vercel/` may be created locally and must remain ignored.

- [ ] **Step 4: Configure Vercel production branch**

In Vercel dashboard for the linked project:

- Open Project Settings.
- Open Environments.
- Set Production branch to `prod`.
- Leave `main` as the staging/preview branch.

Expected:

- Pushes to `prod` create production deployments.
- Pushes to `main` create preview/staging deployments.

- [ ] **Step 5: Set Vercel preview env for `main`**

Run:

```bash
printf '%s' staging | pnpm exec vercel env add VITE_APP_ENV preview main --force --yes
printf '%s' "$SP_CONVEX_STAGING_URL" | pnpm exec vercel env add VITE_PUBLIC_CONVEX_URL preview main --force --yes
printf '%s' "$SP_CLERK_PUBLISHABLE_KEY" | pnpm exec vercel env add VITE_PUBLIC_CLERK_PUBLISHABLE_KEY preview main --force --yes
printf '%s' "$SP_TELEMETRY_COLLECTOR_URL" | pnpm exec vercel env add VITE_PUBLIC_TELEMETRY_COLLECTOR_URL preview main --force --yes
printf '%s' true | pnpm exec vercel env add VITE_PUBLIC_DEMO_MODE preview main --force --yes
printf '%s' "$SP_CLERK_SECRET_KEY" | pnpm exec vercel env add CLERK_SECRET_KEY preview main --force --yes --sensitive
```

Expected:

- Each command exits 0.
- Vite-prefixed web env values are branch-scoped to preview `main`.
- Clerk secret is stored as a Vercel sensitive value.

- [ ] **Step 6: Set optional canonical provider env values**

Run:

```bash
printf '%s' staging | pnpm exec vercel env add APP_ENV preview main --force --yes
printf '%s' "$SP_CONVEX_STAGING_URL" | pnpm exec vercel env add PUBLIC_CONVEX_URL preview main --force --yes
printf '%s' "$SP_CLERK_PUBLISHABLE_KEY" | pnpm exec vercel env add PUBLIC_CLERK_PUBLISHABLE_KEY preview main --force --yes
printf '%s' "$SP_TELEMETRY_COLLECTOR_URL" | pnpm exec vercel env add PUBLIC_TELEMETRY_COLLECTOR_URL preview main --force --yes
printf '%s' true | pnpm exec vercel env add PUBLIC_DEMO_MODE preview main --force --yes
```

Expected:

- Canonical names exist for provider inventory and future scripts.
- Current web build still depends on the `VITE_*` names from Step 5.

- [ ] **Step 7: Pull Vercel preview env for validation**

Run:

```bash
pnpm exec vercel pull --environment=preview --git-branch=main --yes
```

Expected:

- Command exits 0.
- `.vercel/` and `.env.local` may be updated locally.
- No provider state is staged for git.

### Task 6: Deploy Web Staging

**Files:**

- Read: `vercel.json`
- Read: `apps/web/package.json`
- Modify: none

- [ ] **Step 1: Build web with Vercel preview env**

Run:

```bash
pnpm exec vercel env run -e preview --git-branch main -- pnpm --filter @starter/web build
```

Expected:

- Build exits 0.
- The build uses Vercel preview env values for `main`.

- [ ] **Step 2: Trigger Vercel deployment from Git**

Use Vercel dashboard deployment creation or Git integration:

- Ensure the project is connected to `Jc-Cloete/Shipment-Pulse`.
- Create a deployment from Git ref `main` at `DEPLOY_SHA`.
- Confirm the deployment uses Preview environment for branch `main`.

Expected:

- Vercel deployment completes successfully.
- Deployment URL is available.
- Deployment commit matches `DEPLOY_SHA`.

- [ ] **Step 3: Capture deployed URL**

Run:

```bash
read -r SP_STAGING_WEB_URL
printf 'SP_STAGING_WEB_URL=%s\n' "$SP_STAGING_WEB_URL"
```

Expected:

- URL starts with `https://`.
- URL is a Vercel deployment or assigned staging domain.

### Task 7: Smoke-Test Live Staging

**Files:**

- Modify: none

- [ ] **Step 1: Check public URL responds**

Run:

```bash
curl -I "$SP_STAGING_WEB_URL"
```

Expected:

- HTTP status is `200`, `301`, or `308`.
- Response is from Vercel.

- [ ] **Step 2: Open staging web app**

Run:

```bash
open "$SP_STAGING_WEB_URL"
```

Expected:

- App loads in browser.
- Clerk sign-in/sign-up renders for staging routes instead of deterministic local auth.

- [ ] **Step 3: Verify demo role onboarding**

In the browser:

- Sign in with a staging Clerk user.
- Open `/app/demo-access`.
- Select a customer demo role.
- Open `/app/shipments`.

Expected:

- Demo access route is visible because `VITE_PUBLIC_DEMO_MODE=true`.
- Customer shipment list loads Convex-backed seed data.

- [ ] **Step 4: Verify admin route**

In the browser:

- Return to `/app/demo-access`.
- Select an admin demo role.
- Open `/app/admin/operations`.

Expected:

- Admin operations screen loads Convex-backed seed data.
- No local/test trace viewer route appears in staging navigation.

- [ ] **Step 5: Verify access-denied behavior**

In the browser:

- Select a customer role.
- Open `/app/admin/operations`.

Expected:

- Access-denied recovery UI renders.
- Convex authorization remains the enforcement boundary.

### Task 8: Record Outcome Safely

**Files:**

- Modify: `docs/DEPLOYMENT.md` only if deployment produced durable instructions not already documented.
- Modify: `docs/CONFIGURATION.md` only if env behavior differs from existing docs.
- Ignored local state may change: `.local/generated/provisioning-state.json`

- [ ] **Step 1: Check git state**

Run:

```bash
git status --short
```

Expected:

- No secrets, provider IDs, `.vercel/`, `.env.local`, or `.local/` files are staged.
- Any tracked docs changes are intentional and reviewed.

- [ ] **Step 2: Record sanitized deployment result**

If docs need an update, write only sanitized information:

- Staging provider names, not provider IDs.
- Staging URL if it is intended to be shared.
- Verification commands and outcomes.
- No Clerk keys, Convex deploy keys, Vercel IDs, org IDs, logs, traces, or screenshots.

Expected:

- Documentation remains safe to publish.

- [ ] **Step 3: Run verification for any tracked docs change**

Run:

```bash
./scripts/verify --changed
```

Expected:

- Command exits 0.

- [ ] **Step 4: Commit any intentional docs updates**

Run:

```bash
git add docs/DEPLOYMENT.md docs/CONFIGURATION.md docs/superpowers/plans/2026-06-18-staging-web-backend-auth-deployment.md
git commit -m "docs: record staging deployment plan"
```

Expected:

- Commit succeeds if there are tracked docs changes.
- If there are no tracked docs changes beyond an already committed plan, skip this step.

- [ ] **Step 5: Push intentional docs commit**

Run:

```bash
git push origin main
```

Expected:

- Push exits 0.
- `git rev-parse main` and `git rev-parse origin/main` match after push.
