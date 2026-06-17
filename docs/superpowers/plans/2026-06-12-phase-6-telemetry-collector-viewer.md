# Phase 6 Telemetry Collector Viewer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> Implementation status: Implemented locally. Phase 6 dependency, typed telemetry contract, collector, instrumentation, integrated trace viewer, startup/status, and policy-check slices are implemented. Full `./scripts/verify` passed on 2026-06-15 before the Phase 6 checkpoint commit.

**Goal:** Add the local SQLite telemetry collector, trace viewer app, typed telemetry adapters, and trace/journey assertions for critical web and mobile flows.

**Architecture:** The template owns a typed telemetry model in `@starter/telemetry`. Local/test telemetry flows to a local HTTP collector backed by SQLite under `.local/`. The current baseline hosts the local trace viewer inside the web app at `/app/telemetry` so the starter keeps one frontend app surface; a separate `apps/trace-viewer` app remains a possible future specialization if the viewer grows beyond baseline needs. Production telemetry remains adapter-based and vendor-neutral.

**Tech Stack:** Hono 4.12.25, @hono/node-server 2.0.4, better-sqlite3 12.10.0, @types/better-sqlite3 7.6.13, Drizzle ORM 0.45.2, Vite React, Vitest, Playwright.

---

## Scope

This plan implements Phase 6 from the approved design. It adds telemetry tooling and integrates local/test telemetry across web, mobile, and backend-adjacent flows. It does not add production observability vendors, OpenTelemetry, CI hardening, or cloud provisioning.

## File Structure

Create or modify:

```txt
package.json
pnpm-lock.yaml
pnpm-workspace.yaml
tsconfig.json

packages/telemetry/src/
  adapters.ts
  context.ts
  events.ts
  redaction.ts
  spans.ts
  snapshots.ts
  trace-ids.ts
  *.test.ts

tools/telemetry-collector/
  package.json
  tsconfig.json
  src/
    app.ts
    database.ts
    ingest.ts
    queries.ts
    schema.ts
    server.ts
    redaction.test.ts
    ingest.test.ts

apps/trace-viewer/
  package.json
  tsconfig.json
  vite.config.ts
  index.html
  src/
    main.tsx
    api/
    components/
    routes/
    styles/
  e2e/trace-viewer.spec.ts

apps/web/src/telemetry/
apps/mobile/src/telemetry/
convex/telemetry.ts

scripts/start
scripts/status
tools/cli/src/checks/telemetry-policy.ts
tools/cli/src/commands/status.ts

docs/PRIVACY.md
docs/RELIABILITY.md
docs/TESTING.md
docs/QUALITY.md
docs/generated/parity-report.md
```

Implementation note: the approved baseline implementation keeps the trace viewer inside `apps/web` at `/app/telemetry` instead of creating `apps/trace-viewer`. This keeps the starter smaller while preserving the collector query API and viewer workflow. A separate viewer app remains a documented specialization path.

## Task 1: Install Collector Dependencies

**Files:**

- Modify: `package.json`
- Modify: `pnpm-lock.yaml`
- Modify: `pnpm-workspace.yaml`
- Modify: `docs/DEPENDENCIES.md`

- [ ] **Step 1: Add exact dependencies**

Run:

```bash
mise exec -- pnpm add -w hono@4.12.25 @hono/node-server@2.0.4 better-sqlite3@12.10.0 drizzle-orm@0.45.2
mise exec -- pnpm add -w -D @types/better-sqlite3@7.6.13
```

- [ ] **Step 2: Approve required native build**

Update `pnpm-workspace.yaml` `allowBuilds`:

```yaml
allowBuilds:
  better-sqlite3: true
  esbuild: true
  unrs-resolver: true
```

- [ ] **Step 3: Document runtime dependency rationale**

Update `docs/DEPENDENCIES.md`:

```txt
hono: local collector HTTP service with small surface area.
@hono/node-server: Node runtime adapter for the local collector.
better-sqlite3: local SQLite store for trace/session querying.
drizzle-orm: typed SQL/schema helpers for collector storage.
```

Make clear that the collector is local/dev/test tooling, not production infrastructure.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/verify
git add package.json pnpm-lock.yaml pnpm-workspace.yaml docs/DEPENDENCIES.md
git commit -m "chore: add telemetry collector dependencies"
```

## Task 2: Expand Typed Telemetry Contracts

**Files:**

- Modify: `packages/telemetry/src/index.ts`
- Modify: `packages/telemetry/src/context.ts`
- Modify: `packages/telemetry/src/events.ts`
- Modify: `packages/telemetry/src/redaction.ts`
- Create: `packages/telemetry/src/adapters.ts`
- Create: `packages/telemetry/src/spans.ts`
- Create: `packages/telemetry/src/snapshots.ts`
- Create: `packages/telemetry/src/trace-ids.ts`
- Create: `packages/telemetry/src/*.test.ts`

- [ ] **Step 1: Add trace and span model**

Implement these exported types:

```txt
TraceId
SessionId
TelemetryContext
TelemetrySpan
TelemetryEvent
TelemetryError
SafeStateSnapshot
TelemetryEnvelope
TelemetryAdapter
```

Context fields must include:

```txt
traceId
sessionId
internalUserId optional
environment
platform
routeOrScreen
operationName
appVersion
gitSha
startedAtMs
```

- [ ] **Step 2: Add event builders**

Create named builders for critical seed flows:

```txt
recordRouteViewed
recordAuthBootstrapStarted
recordAuthBootstrapCompleted
recordProjectListLoaded
recordProjectCreated
recordProjectUpdated
recordProjectArchived
recordMutationFailed
recordUiErrorShown
```

Builders must accept shaped safe fields only. Example:

```ts
recordProjectCreated({ projectId, nameLength, source });
```

Do not accept arbitrary `Record<string, unknown>` payloads.

- [ ] **Step 3: Add redaction and snapshot rules**

Redaction must reject blocked field names case-insensitively:

```txt
password
token
secret
authorization
cookie
set-cookie
clerk
```

Safe state snapshots must be explicitly shaped. Do not allow raw form values or unrestricted app state.

- [ ] **Step 4: Add tests**

Tests must cover:

- trace/session ID shape.
- event builder output.
- blocked attribute names.
- safe project snapshots use `nameLength`, not raw project name.
- adapter interface can be implemented by no-op and HTTP adapters without unsafe payloads.

- [ ] **Step 5: Verify and commit**

Run:

```bash
./scripts/verify
git add packages/telemetry
git commit -m "feat: expand typed telemetry contracts"
```

## Task 3: Implement Local SQLite Collector

**Files:**

- Create: `tools/telemetry-collector/package.json`
- Create: `tools/telemetry-collector/tsconfig.json`
- Create: `tools/telemetry-collector/src/app.ts`
- Create: `tools/telemetry-collector/src/server.ts`
- Create: `tools/telemetry-collector/src/database.ts`
- Create: `tools/telemetry-collector/src/schema.ts`
- Create: `tools/telemetry-collector/src/ingest.ts`
- Create: `tools/telemetry-collector/src/queries.ts`
- Create: `tools/telemetry-collector/src/*.test.ts`
- Modify: `tsconfig.json`

- [ ] **Step 1: Create collector package**

Create `tools/telemetry-collector/package.json`:

```json
{
  "name": "@starter/telemetry-collector",
  "version": "0.0.0",
  "private": true,
  "license": "Apache-2.0",
  "type": "module",
  "scripts": {
    "dev": "tsx src/server.ts",
    "test": "vitest run",
    "typecheck": "tsc -b"
  },
  "dependencies": {
    "@hono/node-server": "2.0.4",
    "@starter/telemetry": "workspace:*",
    "better-sqlite3": "12.10.0",
    "drizzle-orm": "0.45.2",
    "hono": "4.12.25"
  }
}
```

Add `tools/telemetry-collector/tsconfig.json` extending `../../tsconfig.node.json` with reference to `../../packages/telemetry`.

Add `./tools/telemetry-collector` to root `tsconfig.json`.

- [ ] **Step 2: Add SQLite schema**

SQLite file:

```txt
.local/telemetry/traces.sqlite
```

Tables:

```txt
telemetry_traces(trace_id, session_id, started_at_ms, environment, platform, app_version, git_sha)
telemetry_spans(span_id, trace_id, parent_span_id, name, route_or_screen, started_at_ms, ended_at_ms, status)
telemetry_events(event_id, trace_id, span_id, name, timestamp_ms, status, attributes_json)
telemetry_errors(error_id, trace_id, span_id, name, timestamp_ms, safe_message, code)
telemetry_snapshots(snapshot_id, trace_id, span_id, name, timestamp_ms, snapshot_json)
```

Indexes:

```txt
by_trace_id
by_session_id
by_timestamp
by_event_name
```

- [ ] **Step 3: Add HTTP API**

Implement Hono endpoints:

```txt
GET /health
POST /v1/telemetry
GET /v1/traces
GET /v1/traces/:traceId
GET /v1/sessions/:sessionId
DELETE /v1/local-data
```

`DELETE /v1/local-data` is local/test only and requires an explicit `confirm=delete-local-telemetry` query string.

- [ ] **Step 4: Add ingest validation**

Ingest must:

- validate envelope shape.
- reject unsafe attributes.
- reject unknown event names.
- reject payloads above a documented local limit.
- never print secrets.
- preserve high-cardinality safe IDs.
- store only sanitized JSON.

- [ ] **Step 5: Add collector tests**

Tests must cover:

- health endpoint.
- valid batch ingest.
- unsafe field rejection.
- trace query returns spans/events in timeline order.
- session query groups traces.
- destructive local delete guard.

- [ ] **Step 6: Verify and commit**

Run:

```bash
./scripts/verify
git add tools/telemetry-collector tsconfig.json package.json pnpm-lock.yaml
git commit -m "feat: add local telemetry collector"
```

## Task 4: Add Local Trace Viewer App

**Files:**

- Create: `apps/trace-viewer/package.json`
- Create: `apps/trace-viewer/tsconfig.json`
- Create: `apps/trace-viewer/vite.config.ts`
- Create: `apps/trace-viewer/index.html`
- Create: `apps/trace-viewer/src/main.tsx`
- Create: `apps/trace-viewer/src/api/*.ts`
- Create: `apps/trace-viewer/src/components/*.tsx`
- Create: `apps/trace-viewer/src/routes/*.tsx`
- Create: `apps/trace-viewer/e2e/trace-viewer.spec.ts`
- Modify: `tsconfig.json`

- [ ] **Step 1: Create viewer package**

Create `apps/trace-viewer/package.json`:

```json
{
  "name": "@starter/trace-viewer",
  "version": "0.0.0",
  "private": true,
  "license": "Apache-2.0",
  "type": "module",
  "scripts": {
    "build": "vite build",
    "dev": "vite --host 127.0.0.1 --port 5174",
    "dev:lan": "vite --host 0.0.0.0 --port 5174",
    "test": "vitest run",
    "typecheck": "tsc -b",
    "e2e": "playwright test apps/trace-viewer/e2e"
  },
  "dependencies": {
    "@starter/telemetry": "workspace:*",
    "@starter/ui-web": "workspace:*",
    "react": "19.2.3",
    "react-dom": "19.2.3"
  }
}
```

Add `./apps/trace-viewer` to root `tsconfig.json`.

- [ ] **Step 2: Build viewer UI**

The viewer must include:

```txt
trace/session search
recent traces list
timeline/waterfall view
span details
event details
error details
safe state snapshot details
empty/loading/error states
```

Use `@starter/ui-web`. Do not deploy this app to Vercel by default.

- [ ] **Step 3: Add viewer tests**

Tests must cover:

- empty state.
- trace list rendering.
- waterfall ordering.
- safe snapshot rendering.
- no raw secret values rendered when collector rejects unsafe payloads.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/verify
git add apps/trace-viewer tsconfig.json
git commit -m "feat: add local trace viewer"
```

## Task 5: Integrate Web, Mobile, and Convex-Adjacent Telemetry

**Files:**

- Modify: `apps/web/src/telemetry/*`
- Modify: `apps/mobile/src/telemetry/*`
- Create: `convex/telemetry.ts`
- Modify: `apps/web/src/features/projects/*`
- Modify: `apps/mobile/src/features/projects/*`
- Modify: `convex/projects.ts`
- Modify: `convex/users.ts`

- [ ] **Step 1: Add HTTP and no-op adapters**

Web and mobile must use:

```txt
local/test     HTTP adapter to telemetry collector
staging/prod   no-op vendor adapter boundary unless configured later
```

Do not add OpenTelemetry, Honeycomb, Sentry, PostHog, or any paid/vendor SDK in this phase.

- [ ] **Step 2: Instrument critical flows**

Emit typed telemetry for:

```txt
route/screen viewed
auth bootstrap started/completed/failed
project list loaded
project create attempted/succeeded/failed
project update attempted/succeeded/failed
project archive attempted/succeeded/failed
UI error displayed
offline/unreachable state shown
```

Events must include correlation context and safe domain IDs. Use safe derived fields such as name length.

- [ ] **Step 3: Add Convex-adjacent helpers**

Create `convex/telemetry.ts` with typed helpers that normalize backend operation names and safe error metadata. In local/test, client-side mutation wrappers should attach these backend operation names to spans around Convex calls.

Do not store telemetry in Convex application tables by default.

- [ ] **Step 4: Add telemetry assertions**

Add tests asserting:

- create/archive web flow emits required telemetry.
- create/archive mobile flow emits required telemetry.
- forbidden ownership attempt emits safe error telemetry.
- no telemetry event contains raw project name, auth token, Clerk key, or password.

- [ ] **Step 5: Verify and commit**

Run:

```bash
./scripts/verify
git add apps/web apps/mobile convex packages/telemetry
git commit -m "feat: instrument seed flows with telemetry"
```

## Task 6: Wire Local Startup, Status, and Policy Checks

**Files:**

- Modify: `scripts/start`
- Modify: `scripts/status`
- Modify: `tools/cli/src/checks/telemetry-policy.ts`
- Modify: `tools/cli/src/commands/status.ts`
- Modify: `docs/PRIVACY.md`
- Modify: `docs/RELIABILITY.md`
- Modify: `docs/TESTING.md`
- Modify: `docs/QUALITY.md`
- Modify: `docs/generated/parity-report.md`

- [ ] **Step 1: Start collector and viewer**

`./scripts/start` must launch:

```txt
local-auth
Convex local deployment
seed data
telemetry collector on 127.0.0.1:4510
trace viewer on 127.0.0.1:5174
web app
mobile dev-client server
```

`./scripts/start --lan` must print LAN URLs for:

```txt
web app
mobile dev server
telemetry collector
trace viewer
```

Warn that collector/viewer are local development tools and must not be exposed outside trusted LAN testing.

- [ ] **Step 2: Add telemetry policy check**

`tools/cli/src/checks/telemetry-policy.ts` must fail on:

- `console.log` in production app/backend code.
- direct vendor telemetry SDK imports.
- `recordEvent("name", rawObject)` style arbitrary telemetry calls.
- blocked attribute names in telemetry builder tests/fixtures.
- telemetry collector configured outside local/test without an explicit adapter.

- [ ] **Step 3: Update docs**

Update docs with:

- Privacy redaction and safe snapshot rules.
- Reliability trace/journey workflow.
- Testing telemetry assertions.
- Quality policy for local trace viewer and low-volume high-cardinality telemetry.

- [ ] **Step 4: Verify and commit**

Run:

```bash
./scripts/status --json
./scripts/verify
git add scripts tools/cli docs apps packages tools/telemetry-collector convex
git commit -m "chore: wire local telemetry tooling"
```

## Completion Criteria

Phase 6 is complete when:

- `@starter/telemetry` exposes typed trace, span, event, redaction, snapshot, and adapter APIs.
- Local telemetry collector ingests and stores sanitized telemetry in SQLite.
- Trace viewer displays trace/session timelines and waterfalls.
- Web and mobile seed flows emit required operational telemetry.
- Telemetry rejects unsafe fields and arbitrary raw payloads.
- Collector/viewer run through `./scripts/start` and appear in `./scripts/status`.
- LAN URLs are available through explicit LAN mode.
- Telemetry policy checks run through `./scripts/verify`.
- `./scripts/verify` exits 0.

Completion evidence on 2026-06-15:

- `./scripts/start --fresh` starts local-auth, telemetry collector, Convex, web, integrated trace viewer, and Expo dev-client.
- `./scripts/status` reports telemetry collector and trace viewer as running.
- Browser verification opened `http://127.0.0.1:5173/app/telemetry` with no console errors.
- Collector API returned a local web trace with multiple appended timeline items.
- `./scripts/verify` passed through custom checks, formatting, lint, typecheck, unit/component tests, mobile prebuild, web build, Playwright, axe, and Lighthouse.
