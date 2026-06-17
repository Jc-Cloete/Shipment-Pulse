# Phase 3 Convex Auth Backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> Implementation status: Completed in this repository as of 2026-06-13. The unchecked boxes below are preserved historical plan text, not live task state.

**Goal:** Add the Convex backend, deterministic local/test auth, internal user identity model, seed `projects` domain, backend tests, and generated schema documentation.

**Architecture:** Convex becomes the canonical backend boundary. Real environments authenticate through Clerk JWTs. Local/test environments authenticate through a deterministic local JWT issuer that Convex trusts only in local/test mode. Domain rows reference internal Convex user IDs, not provider IDs.

**Tech Stack:** Convex 1.41.0, convex-test 0.0.53, jose 6.2.3, @edge-runtime/vm 5.0.0, Vitest, TypeScript project references.

---

## Scope

This plan implements Phase 3 from the approved design. It creates backend runtime code and deterministic auth infrastructure only. It does not create the web app, mobile app, telemetry collector/viewer, CI hardening, or cloud provisioning flows.

## File Structure

Create or modify:

```txt
package.json
pnpm-lock.yaml
tsconfig.json
eslint.config.mjs
.prettierignore
.gitignore

convex/
  tsconfig.json
  auth.config.ts
  env.ts
  schema.ts
  users.ts
  projects.ts
  test.setup.ts
  users.test.ts
  projects.test.ts
  _generated/
  model/projects.ts
  model/users.ts
  validators/projects.ts
  validators/users.ts
  internal/seed.ts

tools/local-auth/
  package.json
  tsconfig.json
  src/issuer.ts
  src/server.ts
  src/issuer.test.ts

tools/cli/src/checks/forbidden-files.ts
tools/cli/src/checks/source-policy.ts
tools/cli/src/checks/schema-summary.ts
tools/cli/src/commands/status.ts
tools/cli/src/commands/verify.ts

docs/BACKEND.md
docs/CONFIGURATION.md
docs/RELIABILITY.md
docs/SECURITY.md
docs/TESTING.md
docs/generated/schema-summary.md
```

## Task 1: Install Backend Dependencies

**Files:**

- Modify: `package.json`
- Modify: `pnpm-lock.yaml`

- [ ] **Step 1: Add exact dependencies**

Run:

```bash
mise exec -- pnpm add -w convex@1.41.0 jose@6.2.3
mise exec -- pnpm add -w -D convex-test@0.0.53 @edge-runtime/vm@5.0.0
```

- [ ] **Step 2: Add backend scripts**

Update root `package.json` scripts:

```json
{
  "convex:codegen": "convex codegen",
  "convex:dev": "convex dev",
  "local-auth": "tsx tools/local-auth/src/server.ts"
}
```

Keep existing scripts unchanged.

- [ ] **Step 3: Verify install**

Run:

```bash
./scripts/verify
```

- [ ] **Step 4: Commit dependencies**

Run:

```bash
git add package.json pnpm-lock.yaml
git commit -m "chore: add convex backend dependencies"
```

## Task 2: Add Convex Project Boundary

**Files:**

- Modify: `tsconfig.json`
- Modify: `eslint.config.mjs`
- Modify: `.prettierignore`
- Modify: `.gitignore`
- Create: `convex/tsconfig.json`
- Create: `convex/env.ts`
- Create: `convex/auth.config.ts`

- [ ] **Step 1: Add the Convex TypeScript project**

Add this reference to root `tsconfig.json` before `tools/cli`:

```json
{ "path": "./convex" }
```

Create `convex/tsconfig.json`:

```json
{
  "extends": "../tsconfig.node.json",
  "compilerOptions": {
    "composite": true,
    "outDir": "dist",
    "rootDir": ".",
    "tsBuildInfoFile": "dist/tsconfig.tsbuildinfo"
  },
  "include": ["**/*.ts"],
  "exclude": ["_generated/**", "dist/**"]
}
```

- [ ] **Step 2: Allow approved generated Convex files**

Update `.gitignore` so `convex/_generated/` is not ignored and local Convex state is ignored:

```gitignore
.convex/
```

Keep build output ignored.

Update `.prettierignore` and `eslint.config.mjs` to ignore:

```txt
convex/_generated/**
```

Update `tools/cli/src/checks/forbidden-files.ts` so generated Convex JavaScript files are allowed only under `convex/_generated/`:

```ts
const approvedGeneratedJsPattern = /^convex\/_generated\/.*\.js$/u;
```

The forbidden JS source check must fail all other `.js` or `.jsx` files under `apps`, `packages`, `tools`, and `convex`.

- [ ] **Step 3: Add Convex env boundary**

Create `convex/env.ts`. This file is the only Convex backend file allowed to read `process.env`.

```ts
import { appEnvSchema, type AppEnv } from "@starter/env";

export type ConvexAuthEnv = {
  readonly appEnv: AppEnv;
  readonly clerkIssuerDomain?: string;
  readonly clerkApplicationId?: string;
  readonly localAuthIssuer?: string;
  readonly localAuthJwksUrl?: string;
};

export function readConvexAuthEnvFromProcess(): ConvexAuthEnv {
  return readConvexAuthEnv(process.env);
}

export function readConvexAuthEnv(rawEnv: Record<string, string | undefined>): ConvexAuthEnv {
  const appEnv = appEnvSchema.parse(rawEnv["APP_ENV"] ?? "local");

  return {
    appEnv,
    clerkIssuerDomain: rawEnv["CLERK_JWT_ISSUER_DOMAIN"],
    clerkApplicationId: rawEnv["CLERK_JWT_APPLICATION_ID"],
    localAuthIssuer: rawEnv["LOCAL_AUTH_ISSUER"],
    localAuthJwksUrl: rawEnv["LOCAL_AUTH_JWKS_URL"],
  };
}
```

- [ ] **Step 4: Add auth config**

Create `convex/auth.config.ts`:

```ts
import type { AuthConfig } from "convex/server";
import { readConvexAuthEnvFromProcess } from "./env.js";

const authEnv = readConvexAuthEnvFromProcess();

const providers: AuthConfig["providers"] = [];

if (authEnv.appEnv === "local" || authEnv.appEnv === "test") {
  if (authEnv.localAuthIssuer === undefined || authEnv.localAuthJwksUrl === undefined) {
    throw new Error(
      "LOCAL_AUTH_ISSUER and LOCAL_AUTH_JWKS_URL are required in local/test Convex auth",
    );
  }

  providers.push({
    type: "customJwt",
    applicationID: "agent-starter-local",
    issuer: authEnv.localAuthIssuer,
    jwks: authEnv.localAuthJwksUrl,
    algorithm: "RS256",
  });
}

if (authEnv.appEnv === "staging" || authEnv.appEnv === "production") {
  if (authEnv.clerkIssuerDomain === undefined || authEnv.clerkApplicationId === undefined) {
    throw new Error("Clerk JWT issuer and application id are required outside local/test");
  }

  providers.push({
    domain: authEnv.clerkIssuerDomain,
    applicationID: authEnv.clerkApplicationId,
  });
}

export default { providers } satisfies AuthConfig;
```

- [ ] **Step 5: Update source policy**

Update `tools/cli/src/checks/source-policy.ts` so raw env access is allowed only in:

```txt
packages/env/
convex/env.ts
```

Raw env access in `convex/auth.config.ts` must fail unless routed through `convex/env.ts`.

- [ ] **Step 6: Verify and commit**

Run:

```bash
./scripts/verify
git add tsconfig.json eslint.config.mjs .prettierignore .gitignore convex/tsconfig.json convex/env.ts convex/auth.config.ts tools/cli/src/checks
git commit -m "chore: add convex backend boundary"
```

## Task 3: Implement Deterministic Local Auth Issuer

**Files:**

- Create: `tools/local-auth/package.json`
- Create: `tools/local-auth/tsconfig.json`
- Create: `tools/local-auth/src/issuer.ts`
- Create: `tools/local-auth/src/server.ts`
- Create: `tools/local-auth/src/issuer.test.ts`
- Modify: `tsconfig.json`

- [ ] **Step 1: Create local-auth package**

Create `tools/local-auth/package.json`:

```json
{
  "name": "@starter/local-auth",
  "version": "0.0.0",
  "private": true,
  "license": "Apache-2.0",
  "type": "module",
  "scripts": {
    "test": "vitest run",
    "typecheck": "tsc -b"
  },
  "dependencies": {
    "@starter/test": "workspace:*",
    "jose": "6.2.3"
  }
}
```

Create `tools/local-auth/tsconfig.json` with references to `../../packages/test`.

Add `{ "path": "./tools/local-auth" }` to root `tsconfig.json`.

- [ ] **Step 2: Add signed deterministic tokens**

Create `tools/local-auth/src/issuer.ts` with:

```ts
export const localAuthIssuer = "http://127.0.0.1:4522";
export const localAuthAudience = "agent-starter-local";
export const localAuthKeyId = "agent-starter-local-key-1";
```

Implement:

```ts
export type LocalAuthUserId = "test-user-a" | "test-user-b";
export function isLocalAuthUserId(value: string): value is LocalAuthUserId;
export async function createLocalAuthToken(userId: LocalAuthUserId): Promise<string>;
export async function createLocalAuthJwks(): Promise<JsonWebKeySet>;
```

Use a deterministic development RSA key pair stored as public constants in source. The key is for local/test only and must be visibly documented as unsafe for real environments. Do not read secrets from disk or env for local deterministic auth.

- [ ] **Step 3: Add local auth HTTP service**

Create `tools/local-auth/src/server.ts` with endpoints:

```txt
GET /.well-known/jwks.json
POST /token
GET /health
```

`POST /token` accepts:

```json
{ "userId": "test-user-a" }
```

It returns:

```json
{ "token": "<jwt>", "expiresAt": 1787446800000 }
```

Reject unknown users. Do not support arbitrary claims.

- [ ] **Step 4: Add tests**

Tests must assert:

- JWKS contains `agent-starter-local-key-1`.
- Tokens include issuer `http://127.0.0.1:4522`.
- Unknown user IDs are rejected.
- No secret values are logged.

- [ ] **Step 5: Verify and commit**

Run:

```bash
./scripts/verify
git add tools/local-auth tsconfig.json package.json pnpm-lock.yaml
git commit -m "feat: add deterministic local auth issuer"
```

## Task 4: Add Convex Schema and Validators

**Files:**

- Create: `convex/schema.ts`
- Create: `convex/validators/users.ts`
- Create: `convex/validators/projects.ts`

- [ ] **Step 1: Create schema**

Create `convex/schema.ts` with `users` and `projects` tables:

```ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    externalAuthProvider: v.union(v.literal("clerk"), v.literal("test")),
    externalAuthId: v.string(),
    email: v.optional(v.string()),
    displayName: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    lastSeenAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_external_auth", ["externalAuthProvider", "externalAuthId"]),

  projects: defineTable({
    ownerUserId: v.id("users"),
    name: v.string(),
    description: v.optional(v.string()),
    status: v.union(v.literal("active"), v.literal("archived")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_owner_status_updatedAt", ["ownerUserId", "status", "updatedAt"])
    .index("by_owner_createdAt", ["ownerUserId", "createdAt"]),
});
```

- [ ] **Step 2: Create validators**

Create `convex/validators/users.ts` for external provider and safe profile fields.

Create `convex/validators/projects.ts` for:

```txt
projectName: 1-80 characters after trim
projectDescription: optional, max 500 characters after trim
projectStatus: active | archived
pagination args: cursor optional, numItems 1-50
```

Backend validators are canonical for trust boundaries. Do not import Zod into Convex validators.

- [ ] **Step 3: Generate Convex code**

Run:

```bash
mise exec -- pnpm convex codegen
```

Expected:

```txt
convex/_generated exists and is committed
generated JavaScript exists only under convex/_generated
```

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/verify
git add convex/schema.ts convex/validators convex/_generated
git commit -m "feat: add convex schema"
```

## Task 5: Add Internal User Model and Bootstrap Mutation

**Files:**

- Create: `convex/model/users.ts`
- Create: `convex/users.ts`
- Create: `convex/users.test.ts`

- [ ] **Step 1: Implement user model helpers**

Create `convex/model/users.ts` with:

```ts
export async function getCurrentUser(ctx: QueryCtx | MutationCtx): Promise<UserDoc | null>;
export async function requireCurrentUser(ctx: QueryCtx | MutationCtx): Promise<UserDoc>;
export async function ensureUserForIdentity(
  ctx: MutationCtx,
  input: SafeIdentityProfile,
): Promise<Id<"users">>;
```

Rules:

- `ctx.auth.getUserIdentity()` is the only auth source.
- Clerk identities map to `externalAuthProvider: "clerk"`.
- Local issuer identities map to `externalAuthProvider: "test"`.
- Domain code never stores raw Clerk IDs outside the user mapping.

- [ ] **Step 2: Add public user functions**

Create `convex/users.ts`:

```txt
ensureCurrentUser mutation
current query
```

`ensureCurrentUser` upserts safe profile fields and updates `lastSeenAt`.

- [ ] **Step 3: Add tests**

Use `convex-test` with `withIdentity` to assert:

- Signed-out `current` returns `null`.
- Signed-in `ensureCurrentUser` creates a user.
- Repeated bootstrap updates the existing user instead of duplicating.
- Test and Clerk providers map separately.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/verify
git add convex/model/users.ts convex/users.ts convex/users.test.ts
git commit -m "feat: add internal user bootstrap"
```

## Task 6: Add Project Model, Queries, Mutations, and Seed Data

**Files:**

- Create: `convex/model/projects.ts`
- Create: `convex/projects.ts`
- Create: `convex/internal/seed.ts`
- Create: `convex/projects.test.ts`

- [ ] **Step 1: Implement model helpers**

Create `convex/model/projects.ts` with helpers:

```txt
listActiveProjectsByOwner
getProjectForOwner
createProjectForOwner
updateProjectForOwner
archiveProjectForOwner
requireProjectOwner
```

All list queries must use defined indexes. Do not scan the whole table.

- [ ] **Step 2: Implement public API**

Create `convex/projects.ts` exposing:

```txt
list query with pagination
get query by projectId
create mutation
update mutation
archive mutation
```

Mutation errors:

- validation issues return structured field errors when useful.
- auth required, forbidden, not found, conflict, and unexpected failures throw safe typed errors.
- hard delete is not implemented.

- [ ] **Step 3: Add idempotent seed**

Create `convex/internal/seed.ts` with `seedLocalData` internal mutation.

Seed data:

```txt
test-user-a@example.test
test-user-b@example.test
one active project for user A
one archived project for user A
no projects for user B
```

The seed mutation must be idempotent and local/test guarded.

- [ ] **Step 4: Add backend tests**

Tests must cover:

- auth required for mutations.
- user A cannot read/archive user B projects.
- list returns active projects only by default.
- archive hides a project from the active list.
- pagination uses the indexed query path.
- seed can run twice without duplicate records.

- [ ] **Step 5: Verify and commit**

Run:

```bash
./scripts/verify
git add convex/model/projects.ts convex/projects.ts convex/internal/seed.ts convex/projects.test.ts
git commit -m "feat: add project backend slice"
```

## Task 7: Update CLI Start, Status, and Generated Schema Docs

**Files:**

- Modify: `scripts/start`
- Modify: `scripts/status`
- Modify: `tools/cli/src/commands/status.ts`
- Modify: `tools/cli/src/checks/schema-summary.ts`
- Modify: `tools/cli/src/commands/verify.ts`
- Modify: `docs/BACKEND.md`
- Modify: `docs/CONFIGURATION.md`
- Modify: `docs/RELIABILITY.md`
- Modify: `docs/SECURITY.md`
- Modify: `docs/TESTING.md`
- Replace: `docs/generated/schema-summary.md`

- [ ] **Step 1: Extend local start**

Update `./scripts/start` so Phase 3 local start launches:

```txt
local-auth issuer on 127.0.0.1:4522
Convex local deployment after `convex deployment select local`
seedLocalData on first run
```

Write local generated state to:

```txt
.local/generated/local-services.json
```

Do not commit `.local/`.

- [ ] **Step 2: Extend status**

`./scripts/status` must print:

```txt
local auth issuer URL
Convex local URL if running
seed state
LAN mode unavailable until app phases
```

`./scripts/status --json` must include the same data without secrets.

- [ ] **Step 3: Generate schema summary**

Add a CLI check/generator that rewrites `docs/generated/schema-summary.md` from `convex/schema.ts` metadata.

The committed output must list:

```txt
users table
projects table
indexes
seed functions
auth model summary
```

- [ ] **Step 4: Update docs**

Update canonical docs with:

- `docs/BACKEND.md`: Convex module layout, schema evolution playbook, indexes, archive-only behavior, background jobs documented as future pattern only.
- `docs/CONFIGURATION.md`: local auth env, Clerk env, Convex env boundary, no raw env.
- `docs/RELIABILITY.md`: deterministic seed and reset expectations.
- `docs/SECURITY.md`: auth trust boundary and local deterministic auth containment.
- `docs/TESTING.md`: convex-test coverage and local-backend manual smoke.

- [ ] **Step 5: Verify and commit**

Run:

```bash
./scripts/verify
git add scripts tools/cli docs convex
git commit -m "docs: document convex backend foundation"
```

## Task 8: Final Phase 3 Verification

- [ ] **Step 1: Run full verification**

Run:

```bash
./scripts/verify
```

- [ ] **Step 2: Run backend focused tests**

Run:

```bash
mise exec -- pnpm vitest run convex
```

- [ ] **Step 3: Run generated-code safety scan**

Run:

```bash
find apps packages tools convex -type f \( -name "*.js" -o -name "*.jsx" \) 2>/dev/null | grep -v '^convex/_generated/' || true
```

Expected: no output.

- [ ] **Step 4: Commit stabilization fixes if required**

If verification required changes:

```bash
git add .
git commit -m "chore: stabilize convex backend"
```

## Completion Criteria

Phase 3 is complete when:

- Convex schema, functions, validators, model helpers, and generated API exist.
- Deterministic local/test auth issuer exists and is local/test only.
- Internal `users` table maps provider identities to app users.
- `projects` supports list, get, create, update, archive, ownership checks, indexes, and pagination.
- Seed data is deterministic and idempotent.
- `./scripts/start` launches local auth and Convex backend.
- Backend tests pass.
- `./scripts/verify` exits 0.
- Generated schema docs are current and template-safe.
