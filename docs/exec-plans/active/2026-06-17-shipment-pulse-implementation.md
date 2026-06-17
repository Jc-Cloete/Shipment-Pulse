# Shipment Pulse Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the starter demo slice with Shipment Pulse, a compact logistics control-tower demo spanning Convex, customer/admin web routes, a driver mobile companion, deterministic seed data, and trace-first telemetry.

**Architecture:** Convex owns persistence, authorization, live updates, and deterministic derived shipment state. Shared packages own route keys, test IDs, shipment status/risk constants, validation schemas, and telemetry contracts; web and mobile render thin typed clients over Convex API wrappers. Documentation moves from starter-template descriptions to Shipment Pulse descriptions at each checkpoint before the checkpoint can be committed.

**Tech Stack:** TypeScript 6, Convex 1.41.0, React 19, Vite 8, TanStack Router, Expo 56 development builds, Expo Router, Clerk, Zod, React Hook Form, Vitest, Jest Expo, Playwright, Maestro, Lighthouse, in-house UI primitives, deterministic SVG/CSS visualizations.

---

## Status

- Status: Active
- Spec: `docs/product-specs/shipment-pulse.md`
- Created: 2026-06-17
- Owner: active feature implementer
- Execution style: checkpointed, docs-first, frequent focused commits

## Scope

Build the v0 baseline from the spec:

- Customer web shipment portal at `/app/shipments`
- Customer web shipment detail at `/app/shipments/$shipmentId`
- Admin web operations board at `/app/admin/operations`
- Admin web shipment console at `/app/admin/shipments/$shipmentId`
- Driver mobile companion for today's assigned shipments and shipment detail/actions
- Convex logistics data model, role-aware authorization, deterministic derived state, local/test seed scenario, and public API wrappers
- Shipment telemetry events, safe snapshots, and a trace-viewer demo journey
- Tooling checks and generated docs updated so `./scripts/verify` enforces Shipment Pulse instead of the starter demo app

## Non-Goals

- Real carrier integrations
- External map providers, map API keys, geocoding, or route optimization
- Push notifications
- Billing, marketplace/carrier bidding, document upload storage, or customer mobile tracking
- Machine-learning or fake-AI risk scoring
- Production telemetry vendor integration

## Documentation Rule For Every Checkpoint

Every checkpoint must update docs in the same commit as the behavior it changes. Do not close a checkpoint while affected docs still describe the starter demo slice.

For each checkpoint, update these files when their topic changes:

| Area changed                         | Required docs                                                                                    |
| ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Domain, routes, package boundaries   | `ARCHITECTURE.md`, `docs/generated/route-map.md`, `docs/generated/parity-report.md`              |
| Convex schema/API/authorization/seed | `docs/BACKEND.md`, `docs/generated/schema-summary.md`, `docs/SECURITY.md`, `docs/RELIABILITY.md` |
| Web routes/components/visual modules | `docs/FRONTEND.md`, `docs/QUALITY.md`, `docs/TESTING.md`                                         |
| Mobile driver flow                   | `docs/MOBILE.md`, `docs/QUALITY.md`, `docs/TESTING.md`                                           |
| Telemetry snapshots/events/privacy   | `docs/PRIVACY.md`, `docs/TESTING.md`, `docs/RELIABILITY.md`                                      |
| Dependencies or policy checks        | `docs/DEPENDENCIES.md`, `docs/QUALITY.md`, `docs/TESTING.md`                                     |
| Spec or plan status                  | `docs/product-specs/index.md`, `docs/exec-plans/active/README.md`, this plan                     |

Each checkpoint commit message should include the product layer, for example `feat: add shipment domain contracts` or `docs: specialize backend docs for shipments`.

## Evidence From Current Repo

| Claim                                                                                   | Evidence                                                                                                             | Confidence | Planning impact                                                                         |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------- |
| The repo began as a starter baseline with a demo vertical slice.                        | `ARCHITECTURE.md`, `docs/BACKEND.md`, previous web/mobile demo route files, previous Convex demo API files           | High       | Replace starter behavior and docs rather than layering shipments beside the demo slice. |
| Convex is the backend boundary and already has user identity bootstrap.                 | `convex/users.ts`, `convex/model/users.ts`, `convex/schema.ts`                                                       | High       | Keep `users` and add logistics tables/memberships around internal user IDs.             |
| Generated schema docs drift is enforced.                                                | `tools/cli/src/checks/schema-summary.ts`                                                                             | High       | Update `docs/generated/schema-summary.md` after schema changes.                         |
| Route/performance/parity checks currently name project routes and mobile project files. | `tools/cli/src/checks/parity.ts`, `tools/cli/src/checks/web-performance.ts`, `tools/cli/src/checks/mobile-config.ts` | High       | Update tooling checks as part of the implementation, not after verification fails.      |
| Telemetry snapshots intentionally avoid raw names/notes.                                | `packages/telemetry/src/snapshots.ts`, `docs/PRIVACY.md`, `docs/SECURITY.md`                                         | High       | Shipment snapshots must use safe IDs/status/counts, not addresses, notes, or POD media. |

## Target File Structure

Create or replace:

```txt
packages/domain/src/shipments.ts
packages/domain/src/shipments.test.ts

convex/shipments.ts
convex/shipments.test.ts
convex/model/shipments.ts
convex/model/shipments.test.ts
convex/validators/shipments.ts
convex/internal/seed.ts

apps/web/src/features/shipments/
  CustomerShipmentDetail.tsx
  CustomerShipmentDetail.test.tsx
  CustomerShipmentPortal.tsx
  CustomerShipmentPortal.test.tsx
  ShipmentForm.tsx
  ShipmentMap.tsx
  ShipmentMetrics.tsx
  ShipmentTimeline.tsx
  shipment-components.module.css
  shipment-types.ts
  index.ts

apps/web/src/features/admin-operations/
  AdminOperationsBoard.tsx
  AdminOperationsBoard.test.tsx
  AdminShipmentConsole.tsx
  AdminShipmentConsole.test.tsx
  ExceptionQueue.tsx
  DriverWorkloadBoard.tsx
  index.ts

apps/web/src/routes/app/shipments/index.tsx
apps/web/src/routes/app/shipments/detail.tsx
apps/web/src/routes/app/admin/operations.tsx
apps/web/src/routes/app/admin/shipments/detail.tsx

apps/mobile/src/features/driver/
  DriverShipmentDetail.tsx
  DriverShipmentDetail.test.tsx
  DriverShipmentList.tsx
  DriverShipmentList.test.tsx
  IssueReportForm.tsx
  ProofOfDeliveryForm.tsx
  driver-types.ts
  index.ts

apps/mobile/app/(app)/driver/index.tsx
apps/mobile/app/(app)/driver/[shipmentId].tsx
apps/mobile/maestro/ios-driver-smoke.yaml
apps/mobile/maestro/android-driver-smoke.yaml
```

Modify:

```txt
README.md
ARCHITECTURE.md
docs/BACKEND.md
docs/FRONTEND.md
docs/MOBILE.md
docs/TESTING.md
docs/SECURITY.md
docs/PRIVACY.md
docs/QUALITY.md
docs/RELIABILITY.md
docs/DEPENDENCIES.md
docs/generated/route-map.md
docs/generated/parity-report.md
docs/generated/schema-summary.md
docs/product-specs/index.md
docs/exec-plans/active/README.md

packages/core/src/copy.ts
packages/core/src/routes.ts
packages/core/src/routes.test.ts
packages/core/src/test-ids.ts
packages/telemetry/src/events.ts
packages/telemetry/src/events.test.ts
packages/telemetry/src/snapshots.ts
packages/telemetry/src/snapshots.test.ts
packages/telemetry/src/viewer.ts
packages/test/src/deterministic-users.ts
packages/test/src/test-fixtures.test.ts

convex/schema.ts
convex/users.test.ts
convex/_generated/*

apps/web/src/convex/api.ts
apps/web/src/route-tree.tsx
apps/web/src/routes/home.tsx
apps/web/src/routes/app/index.tsx
apps/web/src/routes/app/layout.tsx
apps/web/src/auth/local-auth.tsx
apps/web/src/auth/LocalUserSwitcher.tsx

apps/mobile/src/convex/api.ts
apps/mobile/src/auth/local-auth.tsx
apps/mobile/src/auth/LocalUserSwitcher.tsx
apps/mobile/app/(app)/_layout.tsx
apps/mobile/app/(app)/home.tsx

tools/local-auth/src/issuer.ts
tools/local-auth/src/issuer.test.ts
tools/cli/src/checks/mobile-config.ts
tools/cli/src/checks/parity.ts
tools/cli/src/checks/schema-summary.ts
tools/cli/src/checks/schema-summary.test.ts
tools/cli/src/checks/web-performance.ts
tools/cli/src/checks/web-performance.test.ts
```

Delete after replacements are green:

```txt
Checkpoint 11 retires the starter demo backend API, web route/component files,
mobile route/component files, mobile smoke flows, and domain form schema after
the Shipment Pulse replacements are green.
```

If a deletion would temporarily break verification, keep the file until the replacing route/API/test is in place, then remove it in the same checkpoint.

## Shared Contracts

Use these names consistently across tasks.

```ts
export const shipmentStatuses = [
  "draft",
  "booked",
  "assigned",
  "in_transit",
  "delayed",
  "exception",
  "delivered",
  "archived",
] as const;

export const shipmentPriorities = ["standard", "expedited", "critical"] as const;
export const shipmentRiskLevels = ["none", "low", "medium", "high"] as const;
export const shipmentCheckpointStatuses = ["pending", "arrived", "completed", "missed"] as const;
export const shipmentExceptionSeverities = ["low", "medium", "high"] as const;
export const shipmentExceptionStatuses = ["open", "acknowledged", "resolved"] as const;

export const shipmentExceptionKinds = [
  "traffic_delay",
  "address_issue",
  "customer_unavailable",
  "customs_hold",
  "temperature_alert",
  "vehicle_issue",
  "proof_of_delivery_issue",
] as const;

export const shipmentEventKinds = [
  "shipment_created",
  "shipment_assigned",
  "checkpoint_completed",
  "exception_reported",
  "exception_acknowledged",
  "exception_resolved",
  "eta_adjusted",
  "status_updated",
  "internal_note_added",
  "proof_of_delivery_submitted",
] as const;
```

Route keys:

```ts
export const screenKeys = {
  authSignIn: "auth.signIn",
  authSignUp: "auth.signUp",
  appHome: "app.home",
  appShipmentsIndex: "app.shipments.index",
  appShipmentsDetail: "app.shipments.detail",
  appAdminOperations: "app.admin.operations",
  appAdminShipmentConsole: "app.admin.shipmentConsole",
  appProfile: "app.profile",
  appDriverToday: "app.driver.today",
  appDriverShipmentDetail: "app.driver.shipmentDetail",
} as const;
```

Telemetry names:

```ts
export const shipmentTelemetryEventNames = [
  "shipment.list.viewed",
  "shipment.detail.viewed",
  "shipment.created",
  "shipment.updated",
  "shipment.driver_assignment.changed",
  "shipment.checkpoint.completed",
  "shipment.exception.reported",
  "shipment.exception.acknowledged",
  "shipment.exception.resolved",
  "shipment.proof_of_delivery.submitted",
] as const;
```

Safe shipment snapshot:

```ts
export type SafeShipmentStateSnapshot = {
  readonly checkpointCount: number;
  readonly exceptionCount: number;
  readonly referenceCode: string;
  readonly riskLevel: "none" | "low" | "medium" | "high";
  readonly routeCheckpointCount: number;
  readonly shipmentId: string;
  readonly status:
    | "draft"
    | "booked"
    | "assigned"
    | "in_transit"
    | "delayed"
    | "exception"
    | "delivered"
    | "archived";
};
```

## Checkpoint 1: Documentation Baseline And Shared Domain Contracts

**Files:**

- Create: `packages/domain/src/shipments.ts`
- Create: `packages/domain/src/shipments.test.ts`
- Modify: `packages/domain/src/index.ts`
- Modify: `packages/core/src/copy.ts`
- Modify: `packages/core/src/routes.ts`
- Modify: `packages/core/src/routes.test.ts`
- Modify: `packages/core/src/test-ids.ts`
- Modify: `README.md`
- Modify: `ARCHITECTURE.md`
- Modify: `docs/FRONTEND.md`
- Modify: `docs/MOBILE.md`
- Modify: `docs/TESTING.md`
- Modify: `docs/QUALITY.md`
- Modify: `docs/product-specs/index.md`

- [x] **Step 1: Write domain contract tests**

Add tests that lock the shared vocabulary before app code uses it.

```ts
import { describe, expect, it } from "vitest";
import {
  shipmentCreateFormSchema,
  shipmentExceptionKinds,
  shipmentStatuses,
  type ShipmentStatus,
} from "./shipments.js";

describe("shipment domain contracts", () => {
  it("exposes the v0 shipment statuses in workflow order", () => {
    expect(shipmentStatuses).toEqual([
      "draft",
      "booked",
      "assigned",
      "in_transit",
      "delayed",
      "exception",
      "delivered",
      "archived",
    ] satisfies readonly ShipmentStatus[]);
  });

  it("normalizes safe customer create form values", () => {
    const result = shipmentCreateFormSchema.parse({
      contactReference: " PO-1942 ",
      deliveryWindowEnd: "2026-06-19T15:00:00.000Z",
      deliveryWindowStart: "2026-06-19T09:00:00.000Z",
      destinationName: "Stellenbosch Store",
      originName: "Cape Town Demo Depot",
      priority: "expedited",
    });

    expect(result).toMatchObject({
      contactReference: "PO-1942",
      destinationName: "Stellenbosch Store",
      originName: "Cape Town Demo Depot",
      priority: "expedited",
    });
  });

  it("keeps exception kinds aligned with the product spec", () => {
    expect(shipmentExceptionKinds).toContain("temperature_alert");
    expect(shipmentExceptionKinds).toContain("proof_of_delivery_issue");
  });
});
```

- [x] **Step 2: Run the failing tests**

Run:

```bash
mise exec -- pnpm --filter @starter/domain test
mise exec -- pnpm vitest run packages/core/src/routes.test.ts
```

Expected: domain tests fail because `shipments.ts` does not exist yet; core tests fail until route keys and test IDs are renamed.

- [x] **Step 3: Add shipment domain contracts**

Create `packages/domain/src/shipments.ts` with named exports for the constants in the Shared Contracts section plus Zod schemas:

```ts
import { z } from "zod";

export const shipmentStatuses = [
  "draft",
  "booked",
  "assigned",
  "in_transit",
  "delayed",
  "exception",
  "delivered",
  "archived",
] as const;

export type ShipmentStatus = (typeof shipmentStatuses)[number];

export const shipmentPriorities = ["standard", "expedited", "critical"] as const;
export type ShipmentPriority = (typeof shipmentPriorities)[number];

export const shipmentRiskLevels = ["none", "low", "medium", "high"] as const;
export type ShipmentRiskLevel = (typeof shipmentRiskLevels)[number];

export const shipmentExceptionKinds = [
  "traffic_delay",
  "address_issue",
  "customer_unavailable",
  "customs_hold",
  "temperature_alert",
  "vehicle_issue",
  "proof_of_delivery_issue",
] as const;
export type ShipmentExceptionKind = (typeof shipmentExceptionKinds)[number];

export const shipmentCreateFormSchema = z.object({
  contactReference: z.string().trim().max(80).optional(),
  deliveryWindowEnd: z.string().datetime(),
  deliveryWindowStart: z.string().datetime(),
  destinationName: z.string().trim().min(2).max(120),
  originName: z.string().trim().min(2).max(120),
  priority: z.enum(shipmentPriorities),
});

export type ShipmentCreateFormValues = z.infer<typeof shipmentCreateFormSchema>;
```

Also export `shipmentCheckpointStatuses`, `shipmentExceptionSeverities`, `shipmentExceptionStatuses`, and `shipmentEventKinds` from the Shared Contracts section.

- [x] **Step 4: Update core route, copy, and test ID contracts**

Update `packages/core/src/routes.ts` to the route keys in the Shared Contracts section.

Update `packages/core/src/copy.ts`:

```ts
export const copy = {
  appName: "Shipment Pulse",
  shipments: {
    adminBoardTitle: "Operations board",
    create: "Create shipment",
    customerPortalTitle: "Shipments",
    driverTodayTitle: "Today's stops",
    empty: "No active shipments.",
  },
  errors: {
    authRequired: "Sign in to continue.",
    forbidden: "You do not have access to this resource.",
    generic: "Something went wrong.",
    notFound: "The requested resource was not found.",
  },
} as const;
```

Update `packages/core/src/test-ids.ts` with stable IDs used by web, mobile, Playwright, and Maestro:

```ts
shipments: {
  createButton: "shipments.createButton",
  originInput: "shipments.originInput",
  destinationInput: "shipments.destinationInput",
  submitButton: "shipments.submitButton",
  list: "shipments.list",
  map: "shipments.map",
  timeline: "shipments.timeline",
},
adminOperations: {
  exceptionQueue: "adminOperations.exceptionQueue",
  operationsMap: "adminOperations.operationsMap",
  assignDriverButton: "adminOperations.assignDriverButton",
  resolveExceptionButton: "adminOperations.resolveExceptionButton",
},
driver: {
  todayList: "driver.todayList",
  completeCheckpointButton: "driver.completeCheckpointButton",
  reportIssueButton: "driver.reportIssueButton",
  podRecipientInput: "driver.podRecipientInput",
  submitPodButton: "driver.submitPodButton",
}
```

- [x] **Step 5: Update docs before committing**

Update docs to establish Shipment Pulse as the active product:

- `README.md`: keep short; rename the demo and point to the product spec.
- `ARCHITECTURE.md`: replace "starter template" purpose with "Shipment Pulse logistics control-tower demo"; keep package boundary list.
- `docs/FRONTEND.md`: record the four web routes and the driver-only mobile baseline.
- `docs/MOBILE.md`: replace the project slice section with the driver companion target.
- `docs/TESTING.md`: replace project test references with planned shipment coverage.
- `docs/QUALITY.md`: state that parity/performance checks will enforce shipment routes and driver smoke flows.
- `docs/product-specs/index.md`: mark `shipment-pulse.md` as the active implementation spec.

- [x] **Step 6: Verify and commit**

Run:

```bash
mise exec -- pnpm --filter @starter/domain test
mise exec -- pnpm vitest run packages/core/src/routes.test.ts
./scripts/verify --fast
git add packages/domain packages/core README.md ARCHITECTURE.md docs/FRONTEND.md docs/MOBILE.md docs/TESTING.md docs/QUALITY.md docs/product-specs/index.md
git commit -m "feat: add shipment domain contracts"
```

## Checkpoint 2: Local/Test Role Identities

**Files:**

- Modify: `packages/test/src/deterministic-users.ts`
- Modify: `packages/test/src/test-fixtures.test.ts`
- Modify: `tools/local-auth/src/issuer.ts`
- Modify: `tools/local-auth/src/issuer.test.ts`
- Modify: `apps/web/src/auth/local-auth.tsx`
- Modify: `apps/web/src/auth/LocalUserSwitcher.tsx`
- Modify: `apps/mobile/src/auth/local-auth.tsx`
- Modify: `apps/mobile/src/auth/LocalUserSwitcher.tsx`
- Modify: `apps/web/src/features/profile/ProfileDiagnostics.test.tsx`
- Modify: `apps/mobile/src/features/profile/ProfileDiagnostics.test.tsx`
- Modify: `docs/SECURITY.md`
- Modify: `docs/TESTING.md`

- [x] **Step 1: Write local identity tests**

Update `tools/local-auth/src/issuer.test.ts` to require three deterministic roles:

```ts
expect(isLocalAuthUserId("test-customer")).toBe(true);
expect(isLocalAuthUserId("test-admin")).toBe(true);
expect(isLocalAuthUserId("test-driver")).toBe(true);
expect(isLocalAuthUserId("test-user-a")).toBe(false);
```

Add token assertions for `test-driver` with email `driver@example.test`.

- [x] **Step 2: Run the failing tests**

Run:

```bash
mise exec -- pnpm --filter @starter/test test
mise exec -- pnpm --filter @starter/local-auth test
```

Expected: tests fail until deterministic users and issuer IDs are updated.

- [x] **Step 3: Replace local deterministic users**

Use these local/test identities:

```ts
export const deterministicUsers = {
  customer: {
    externalAuthProvider: "test",
    externalAuthId: "test-customer",
    email: "customer@example.test",
    displayName: "Riley Customer",
  },
  admin: {
    externalAuthProvider: "test",
    externalAuthId: "test-admin",
    email: "dispatcher@example.test",
    displayName: "Avery Dispatcher",
  },
  driver: {
    externalAuthProvider: "test",
    externalAuthId: "test-driver",
    email: "driver@example.test",
    displayName: "Maya Driver",
  },
} as const;
```

Update web and mobile local user switchers to expose Customer, Admin, and Driver. Default the web app to `test-customer` and the mobile app to `test-driver`.

- [x] **Step 4: Update docs before committing**

Update:

- `docs/SECURITY.md`: Clerk remains the real auth boundary; local/test identities are role fixtures only.
- `docs/TESTING.md`: focused local-auth tests now cover customer/admin/driver identities.

- [x] **Step 5: Verify and commit**

Run:

```bash
mise exec -- pnpm --filter @starter/test test
mise exec -- pnpm --filter @starter/local-auth test
mise exec -- pnpm --filter @starter/web test -- LocalUserSwitcher
mise exec -- pnpm --filter @starter/mobile test -- LocalUserSwitcher
./scripts/verify --fast
git add packages/test tools/local-auth apps/web/src/auth apps/mobile/src/auth apps/web/src/features/profile apps/mobile/src/features/profile docs/SECURITY.md docs/TESTING.md
git commit -m "feat: add local shipment roles"
```

## Checkpoint 3: Convex Schema, Authorization Model, And Derived State

**Files:**

- Modify: `convex/schema.ts`
- Create: `convex/validators/shipments.ts`
- Create: `convex/model/shipments.ts`
- Create: `convex/model/shipments.test.ts`
- Create: `convex/shipments.test.ts`
- Modify: `convex/users.test.ts`
- Modify: `tools/cli/src/checks/schema-summary.ts`
- Modify: `tools/cli/src/checks/schema-summary.test.ts`
- Modify: `docs/BACKEND.md`
- Modify: `docs/SECURITY.md`
- Modify: `docs/RELIABILITY.md`
- Modify: `docs/generated/schema-summary.md`

- [x] **Step 1: Write failing authorization and derived-state tests**

Create Convex tests covering:

- customer can list only shipments owned by their organization.
- admin can list all active shipments and assign drivers.
- driver can list only assigned shipments.
- customer cannot see internal notes.
- high severity open exception yields `riskLevel: "high"`.
- delivered shipment with proof of delivery yields `riskLevel: "none"`.
- resolving an exception writes an internal event and optional customer-visible event.

Use test names that describe the behavior:

```ts
it("blocks customers from reading other organizations shipments", async () => {});
it("allows admins to assign a driver and writes an assignment event", async () => {});
it("allows drivers to complete assigned checkpoints only", async () => {});
it("derives high risk from an open high severity exception", async () => {});
```

- [x] **Step 2: Run the failing backend tests**

Run:

```bash
mise exec -- pnpm vitest run convex/shipments.test.ts convex/model/shipments.test.ts
```

Expected: tests fail because schema/model/API files do not exist yet.

- [x] **Step 3: Add schema tables and indexes**

Replace the starter demo table with logistics tables in `convex/schema.ts` while keeping `users`.

Required tables:

- `organizations`
- `memberships`
- `shipments`
- `shipmentCheckpoints`
- `shipmentEvents`
- `shipmentExceptions`
- `proofsOfDelivery`

Required high-value indexes:

```ts
organizations.index("by_type", ["type"]);
memberships.index("by_user", ["userId"]);
memberships.index("by_organization_role", ["organizationId", "role"]);
shipments.index("by_owner_status_updatedAt", ["ownerOrganizationId", "status", "updatedAt"]);
shipments.index("by_assignedDriver_status_eta", ["assignedDriverUserId", "status", "currentEta"]);
shipments.index("by_status_risk_updatedAt", ["status", "riskLevel", "updatedAt"]);
shipmentCheckpoints.index("by_shipment_sequence", ["shipmentId", "sequence"]);
shipmentEvents.index("by_shipment_createdAt", ["shipmentId", "createdAt"]);
shipmentExceptions.index("by_status_severity_createdAt", ["status", "severity", "createdAt"]);
shipmentExceptions.index("by_shipment_status", ["shipmentId", "status"]);
proofsOfDelivery.index("by_shipment", ["shipmentId"]);
```

- [x] **Step 4: Add validators and model helpers**

Create `convex/validators/shipments.ts` with Convex validators for every public argument. Normalize strings with these limits:

- shipment reference/contact: max 80 chars
- origin/destination/lane labels: max 120 chars
- safe exception note: max 500 chars
- internal note: max 1000 chars
- recipient name: max 120 chars

Create `convex/model/shipments.ts` with named exports:

```ts
requireMembership(ctx, role);
requireCustomerShipmentAccess(ctx, userId, shipmentId);
requireAdminAccess(ctx, userId);
requireDriverShipmentAccess(ctx, userId, shipmentId);
deriveShipmentOperationalState(input);
deriveCurrentCheckpoint(input);
deriveExceptionCounts(input);
deriveDriverAssignmentWorkload(input);
listCustomerShipments(ctx, userId, input);
getCustomerShipment(ctx, userId, shipmentId);
getAdminShipment(ctx, userId, shipmentId);
listAdminOperations(ctx, userId);
listDriverShipmentsForToday(ctx, userId);
createShipmentForCustomer(ctx, userId, input);
assignShipmentDriver(ctx, userId, input);
completeShipmentCheckpoint(ctx, userId, input);
reportShipmentException(ctx, userId, input);
acknowledgeShipmentException(ctx, userId, input);
resolveShipmentException(ctx, userId, input);
submitProofOfDelivery(ctx, userId, input);
```

Risk rules:

- open high severity exception -> `high`
- missed checkpoint older than 2 hours -> `high`
- missed checkpoint up to 2 hours -> `medium`
- delivery window ends within 4 hours and shipment is not delivered -> `medium`
- delivered with proof of delivery -> `none`
- no active exception and no missed checkpoint -> `low` or `none` based on status

The query projections must also expose current checkpoint, latest event timestamp, exception counts by status/severity, and driver assignment workload because the spec names those as derived operational state.

- [x] **Step 5: Update generated schema docs and schema-summary wording**

Update `tools/cli/src/checks/schema-summary.ts` so the internal seed text says logistics users, organizations, shipments, checkpoints, exceptions, and proof of delivery.

Regenerate or manually update `docs/generated/schema-summary.md` from the new `convex/schema.ts` output shape.

- [x] **Step 6: Update docs before committing**

Update:

- `docs/BACKEND.md`: new tables, API modules, schema evolution playbook, indexes, role enforcement.
- `docs/SECURITY.md`: memberships and role checks are enforced in Convex model helpers.
- `docs/RELIABILITY.md`: derived state rules and idempotent logistics seed expectations.

- [x] **Step 7: Verify and commit**

Run:

```bash
mise exec -- pnpm vitest run convex/shipments.test.ts convex/model/shipments.test.ts tools/cli/src/checks/schema-summary.test.ts
./scripts/verify --fast
git add convex tools/cli/src/checks/schema-summary.ts tools/cli/src/checks/schema-summary.test.ts docs/BACKEND.md docs/SECURITY.md docs/RELIABILITY.md docs/generated/schema-summary.md
git commit -m "feat: add shipment backend model"
```

## Checkpoint 4: Convex Public API, Seed Scenario, And API Wrappers

**Files:**

- Create: `convex/shipments.ts`
- Modify: `convex/internal/seed.ts`
- Modify: `apps/web/src/convex/api.ts`
- Modify: `apps/mobile/src/convex/api.ts`
- Modify: `convex/_generated/*`
- Modify: `docs/BACKEND.md`
- Modify: `docs/RELIABILITY.md`
- Modify: `docs/TESTING.md`

- [x] **Step 1: Write public API tests**

Extend `convex/shipments.test.ts` to call public Convex functions by role:

```ts
await customer.mutation(api.shipments.create, shipmentCreateInput);
await admin.mutation(api.shipments.assignDriver, { shipmentId, driverUserId });
await driver.mutation(api.shipments.completeCheckpoint, { checkpointId, shipmentId });
await driver.mutation(api.shipments.reportException, issueInput);
await admin.mutation(api.shipments.resolveException, resolutionInput);
await driver.mutation(api.shipments.submitProofOfDelivery, podInput);
```

Assert customer/admin live query outputs reflect each mutation.

- [x] **Step 2: Run the failing tests**

Run:

```bash
mise exec -- pnpm vitest run convex/shipments.test.ts
```

Expected: tests fail until `api.shipments.*` exists.

- [x] **Step 3: Add `convex/shipments.ts` public functions**

Expose these query/mutation names exactly:

```ts
customerList;
customerGet;
adminOperations;
adminGet;
driverToday;
driverGet;
create;
archiveOrCancel;
updateMetadata;
assignDriver;
completeCheckpoint;
reportException;
acknowledgeException;
resolveException;
addInternalNote;
adjustEtaAndCustomerStatus;
submitProofOfDelivery;
```

Each handler must call `requireCurrentUser(ctx)` and then a model helper that enforces membership/role access.

- [x] **Step 4: Seed the deterministic demo scenario**

Update `convex/internal/seed.ts` to create:

- organizations: `Northstar Retail Demo` customer org and `Shipment Pulse Dispatch` internal org.
- memberships for `test-customer`, `test-admin`, and `test-driver`.
- one healthy in-transit shipment.
- one delayed shipment with a missed checkpoint.
- one shipment with an open high-severity exception.
- one recently delivered shipment with proof of delivery.
- two lanes: `Cape Town Depot to Stellenbosch Store` and `George DC to Knysna Waterfront`.

Seed labels and notes must be fictional and screenshot-safe.

- [x] **Step 5: Update web/mobile API wrappers**

Update `apps/web/src/convex/api.ts` and `apps/mobile/src/convex/api.ts` with `ShipmentId`, `ShipmentDoc`, `ShipmentExceptionDoc`, `ShipmentCheckpointDoc`, and typed function references for `api.shipments.*`.

- [x] **Step 6: Regenerate Convex API output**

Run:

```bash
mise exec -- pnpm convex dev --once --typecheck disable --tail-logs disable
```

If this command needs a running local Convex deployment, use:

```bash
./scripts/start
```

Then rerun the codegen command.

Checkpoint note: `convex dev --once` and `convex codegen` both failed in the sandbox because the Convex CLI attempted network/Sentry access without a configured local deployment. `convex/_generated/api.d.ts` was updated locally to match the generator's module import pattern; `convex/_generated/api.js` remains the generic generated runtime helper and `dataModel.d.ts` derives from local `schema.ts`.

- [x] **Step 7: Update docs before committing**

Update:

- `docs/BACKEND.md`: public API list and seed scenario.
- `docs/RELIABILITY.md`: seed reset expectations for logistics data.
- `docs/TESTING.md`: backend focused test commands and role coverage.

- [x] **Step 8: Verify and commit**

Run:

```bash
mise exec -- pnpm vitest run convex/shipments.test.ts
./scripts/verify --fast
git add convex apps/web/src/convex/api.ts apps/mobile/src/convex/api.ts docs/BACKEND.md docs/RELIABILITY.md docs/TESTING.md
git commit -m "feat: expose shipment convex api"
```

## Checkpoint 5: Telemetry Contracts And Safe Snapshots

**Files:**

- Modify: `packages/telemetry/src/events.ts`
- Modify: `packages/telemetry/src/events.test.ts`
- Modify: `packages/telemetry/src/snapshots.ts`
- Modify: `packages/telemetry/src/snapshots.test.ts`
- Modify: `packages/telemetry/src/viewer.ts`
- Modify: `tools/telemetry-collector/src/app.test.ts`
- Modify: `tools/telemetry-collector/src/database.ts`
- Modify: `tools/telemetry-collector/src/validation.ts`
- Modify: `docs/PRIVACY.md`
- Modify: `docs/RELIABILITY.md`
- Modify: `docs/TESTING.md`

- [x] **Step 1: Write telemetry tests**

Update tests to require the ten shipment events from the spec and safe snapshots.

```ts
const snapshot = createShipmentStateSnapshot({
  checkpointCount: 3,
  exceptionCount: 1,
  referenceCode: "SP-1003",
  riskLevel: "high",
  routeCheckpointCount: 4,
  shipmentId: "shipment_123",
  status: "exception",
});

expect(JSON.stringify(snapshot)).not.toContain("Raw Address");
expect(JSON.stringify(snapshot)).not.toContain("internal note");
```

- [x] **Step 2: Run the failing telemetry tests**

Run:

```bash
mise exec -- pnpm --filter @starter/telemetry test
```

Expected: tests fail until project event builders and snapshots are replaced or supplemented.

- [x] **Step 3: Add shipment event builders**

Add named builders:

```ts
recordShipmentListViewed;
recordShipmentDetailViewed;
recordShipmentCreated;
recordShipmentUpdated;
recordDriverAssignmentChanged;
recordCheckpointCompleted;
recordExceptionReported;
recordExceptionAcknowledged;
recordExceptionResolved;
recordProofOfDeliverySubmitted;
```

Allowed attributes:

- `shipmentId`
- `referenceCode`
- `status`
- `riskLevel`
- `exceptionCount`
- `checkpointCount`
- `source`
- `routeOrScreen`

Do not add customer contact details, raw notes, raw addresses, recipient signature/photo payloads, Clerk IDs, cookies, tokens, or unrestricted state.

- [x] **Step 4: Update trace viewer types**

Update `packages/telemetry/src/viewer.ts` so safe state snapshots can be rendered as `shipment.state` in addition to any generic event rows.

Checkpoint note: the local collector was also updated so `shipment.state` snapshots validate, store, and read back through the trace timeline instead of being typed but rejected at ingest time.

- [x] **Step 5: Update docs before committing**

Update:

- `docs/PRIVACY.md`: Shipment Pulse safe snapshot policy.
- `docs/RELIABILITY.md`: trace-first debugging journey for customer create -> admin assign -> driver exception -> admin resolve -> POD.
- `docs/TESTING.md`: telemetry package tests and trace viewer acceptance.

- [x] **Step 6: Verify and commit**

Run:

```bash
mise exec -- pnpm --filter @starter/telemetry test
./scripts/verify --fast
git add packages/telemetry docs/PRIVACY.md docs/RELIABILITY.md docs/TESTING.md
git commit -m "feat: add shipment telemetry contracts"
```

## Checkpoint 6: Verification Tooling And Generated Docs For Shipment Routes

**Files:**

- Modify: `tools/cli/src/checks/parity.ts`
- Modify: `tools/cli/src/checks/mobile-config.ts`
- Modify: `tools/cli/src/checks/web-performance.ts`
- Modify: `tools/cli/src/checks/web-performance.test.ts`
- Create: `tools/cli/src/checks/parity.test.ts`
- Create: `tools/cli/src/checks/mobile-config.test.ts`
- Create: `apps/web/src/routes/app/shipments/index.tsx`
- Create: `apps/web/src/routes/app/shipments/detail.tsx`
- Create: `apps/web/src/routes/app/admin/operations.tsx`
- Create: `apps/web/src/routes/app/admin/shipments/detail.tsx`
- Create: `apps/mobile/src/features/driver/DriverShipmentList.tsx`
- Create: `apps/mobile/src/features/driver/DriverShipmentDetail.tsx`
- Create: `apps/mobile/app/(app)/driver/index.tsx`
- Create: `apps/mobile/app/(app)/driver/[shipmentId].tsx`
- Create: `apps/mobile/maestro/ios-driver-smoke.yaml`
- Create: `apps/mobile/maestro/android-driver-smoke.yaml`
- Modify: `apps/web/src/route-tree.tsx`
- Modify: `apps/web/src/routes/app/layout.tsx`
- Modify: `apps/mobile/app/(app)/_layout.tsx`
- Modify: `scripts/maestro-mobile`
- Modify: `docs/generated/route-map.md`
- Modify: `docs/generated/parity-report.md`
- Modify: `docs/FRONTEND.md`
- Modify: `docs/MOBILE.md`
- Modify: `docs/QUALITY.md`
- Modify: `docs/TESTING.md`

- [x] **Step 1: Write failing tooling tests**

Update tests to require:

- web lazy routes for shipments and admin routes.
- mobile driver routes instead of mobile project routes.
- Maestro smoke files `ios-driver-smoke.yaml` and `android-driver-smoke.yaml`.
- test IDs under `testIds.shipments`, `testIds.adminOperations`, and `testIds.driver`.

- [x] **Step 2: Run the failing tooling tests**

Run:

```bash
mise exec -- pnpm vitest run tools/cli/src/checks/web-performance.test.ts
mise exec -- pnpm vitest run tools/cli/src/checks/verification-mode.test.ts
```

Expected: tests fail until check implementations are updated.

- [x] **Step 3: Update check implementations**

Update `routeTreeKeepsNonPublicRoutesLazy` expected modules:

```ts
"./routes/app/shipments/index.js";
"./routes/app/shipments/detail.js";
"./routes/app/admin/operations.js";
"./routes/app/admin/shipments/detail.js";
```

Update parity/mobile config checks from project routes/files to driver routes/files:

```ts
"apps/mobile/app/(app)/driver/index.tsx";
"apps/mobile/app/(app)/driver/[shipmentId].tsx";
"apps/mobile/src/features/driver/DriverShipmentList.tsx";
"apps/mobile/src/features/driver/DriverShipmentDetail.tsx";
```

- [x] **Step 4: Update generated docs before committing**

Update `docs/generated/route-map.md` with:

- `/app/shipments`
- `/app/shipments/$shipmentId`
- `/app/admin/operations`
- `/app/admin/shipments/$shipmentId`
- `/(app)/driver`
- `/(app)/driver/[shipmentId]`

Update `docs/generated/parity-report.md` so the parity rows describe Shipment Pulse routes, driver mobile smoke flows, shipment telemetry, and local trace viewer coverage.

Update `docs/QUALITY.md` and `docs/TESTING.md` with the new enforced check language.

Checkpoint note: minimal web shipment/admin and mobile driver placeholders were added in this checkpoint so the stricter guardrails pass on the real repo immediately. Later UI checkpoints must replace the placeholder content without weakening the checks.

- [x] **Step 5: Verify and commit**

Run:

```bash
mise exec -- pnpm vitest run tools/cli/src/checks/web-performance.test.ts tools/cli/src/checks/schema-summary.test.ts
./scripts/verify --fast
git add tools/cli/src/checks docs/generated/route-map.md docs/generated/parity-report.md docs/QUALITY.md docs/TESTING.md
git commit -m "chore: enforce shipment route checks"
```

## Checkpoint 7: Web Route Shell And Shared Shipment Visual Components

**Files:**

- Create: `apps/web/src/features/shipments/ShipmentMap.tsx`
- Create: `apps/web/src/features/shipments/ShipmentMetrics.tsx`
- Create: `apps/web/src/features/shipments/ShipmentTimeline.tsx`
- Create: `apps/web/src/features/shipments/ShipmentForm.tsx`
- Create: `apps/web/src/features/shipments/shipment-components.module.css`
- Create: `apps/web/src/features/shipments/shipment-types.ts`
- Create: `apps/web/src/features/shipments/index.ts`
- Create: component tests for each shared component
- Modify: `apps/web/src/route-tree.tsx`
- Modify: `apps/web/src/routes/home.tsx`
- Modify: `apps/web/src/routes/app/index.tsx`
- Modify: `apps/web/src/routes/app/layout.tsx`
- Modify: `docs/FRONTEND.md`
- Modify: `docs/QUALITY.md`

- [x] **Step 1: Write component tests**

Tests must cover:

- `ShipmentMap` renders route line, depot/customer/checkpoint markers, active driver marker, and exception marker.
- `ShipmentMetrics` renders active, in transit, at risk, and delivered-this-week counts.
- shipment chart fixtures render status distribution, exception mix, on-time rate, active shipments by status, and SLA risk without external chart libraries.
- `ShipmentTimeline` separates customer-visible and internal events when given both.
- `ShipmentForm` validates origin, destination, delivery window, priority, and contact reference.

- [x] **Step 2: Run failing component tests**

Run:

```bash
mise exec -- pnpm --filter @starter/web test -- ShipmentMap ShipmentMetrics ShipmentTimeline ShipmentForm
```

Expected: tests fail until components exist.

- [x] **Step 3: Implement deterministic visual components**

Implement `ShipmentMap` using SVG/CSS only. It must:

- compute bounds from seeded latitude/longitude values.
- render with stable `viewBox`.
- avoid external map/tile providers.
- expose `data-testid={testIds.shipments.map}`.
- render labels without overlapping primary action controls at 375px width.

Implement charts with CSS/SVG bars only. Do not add chart dependencies for v0.

- [x] **Step 4: Add route placeholders behind lazy route boundaries**

Create route modules for the four web routes with temporary component imports only from the new shipment/admin feature modules. Placeholder route modules must render loading/empty/product shell states that compile and are testable; they must not preserve starter demo links.

- [x] **Step 5: Update docs before committing**

Update:

- `docs/FRONTEND.md`: deterministic map/chart policy and four route modules.
- `docs/QUALITY.md`: visual components are dependency-light and tested.

- [x] **Step 6: Verify and commit**

Run:

```bash
mise exec -- pnpm --filter @starter/web test -- ShipmentMap ShipmentMetrics ShipmentTimeline ShipmentForm
mise exec -- pnpm --filter @starter/web typecheck
./scripts/verify --fast
git add apps/web/src/features/shipments apps/web/src/route-tree.tsx apps/web/src/routes docs/FRONTEND.md docs/QUALITY.md
git commit -m "feat: add shipment web visual foundation"
```

## Checkpoint 8: Customer Shipment Portal And Detail

**Files:**

- Create: `apps/web/src/features/shipments/CustomerShipmentPortal.tsx`
- Create: `apps/web/src/features/shipments/CustomerShipmentPortal.test.tsx`
- Create: `apps/web/src/features/shipments/CustomerShipmentDetail.tsx`
- Create: `apps/web/src/features/shipments/CustomerShipmentDetail.test.tsx`
- Modify: `apps/web/src/routes/app/shipments/index.tsx`
- Modify: `apps/web/src/routes/app/shipments/detail.tsx`
- Create: `apps/web/e2e/shipments.spec.ts`
- Modify: `docs/FRONTEND.md`
- Modify: `docs/TESTING.md`
- Modify: `docs/SECURITY.md`

- [x] **Step 1: Write customer component tests**

Cover loading, empty, error, populated, delayed, exception, and delivered-with-POD states. Assert internal notes are absent from customer detail.
Also cover status/risk filters, selected or highest-risk map preview, customer-visible exception state, and archive/cancel visibility only for safe pre-transit statuses.

- [x] **Step 2: Write Playwright customer smoke**

Create a Playwright test that:

1. Signs in as `test-customer`.
2. Opens `/app/shipments`.
3. Creates a shipment.
4. Opens the new detail page.
5. Confirms route map, customer-visible timeline, ETA, risk, and archive/cancel availability for safe pre-transit status.

- [x] **Step 3: Run failing tests**

Run:

```bash
mise exec -- pnpm --filter @starter/web test -- CustomerShipmentPortal CustomerShipmentDetail
mise exec -- pnpm --filter @starter/web e2e -- --grep "customer shipment"
```

Expected: tests fail until route containers call `webApi.shipments.*` and components render the workflow.

Checkpoint note: the component tests failed red on the missing customer components as expected. The Playwright command reached `./scripts/start --fresh` outside the sandbox but stopped because Convex cannot create/configure a deployment in anonymous mode on this machine.

- [x] **Step 4: Implement customer route containers**

Use:

- `webApi.shipments.customerList`
- `webApi.shipments.customerGet`
- `webApi.shipments.create`
- `webApi.shipments.archiveOrCancel`

Emit telemetry:

- `shipment.list.viewed`
- `shipment.detail.viewed`
- `shipment.created`
- `shipment.updated` for archive/cancel

- [x] **Step 5: Update docs before committing**

Update:

- `docs/FRONTEND.md`: customer portal/detail behavior and safe customer view.
- `docs/TESTING.md`: customer component and Playwright coverage.
- `docs/SECURITY.md`: customer view excludes internal notes, driver-only details, and raw telemetry.

- [x] **Step 6: Verify and commit**

Run:

```bash
mise exec -- pnpm --filter @starter/web test -- CustomerShipmentPortal CustomerShipmentDetail
mise exec -- pnpm --filter @starter/web e2e -- --grep "customer shipment"
./scripts/verify --fast
git add apps/web/src/features/shipments apps/web/src/routes/app/shipments apps/web/e2e/shipments.spec.ts docs/FRONTEND.md docs/TESTING.md docs/SECURITY.md
git commit -m "feat: add customer shipment portal"
```

## Checkpoint 9: Admin Operations Board And Shipment Console

**Files:**

- Create: `apps/web/src/features/admin-operations/AdminOperationsBoard.tsx`
- Create: `apps/web/src/features/admin-operations/AdminOperationsBoard.test.tsx`
- Create: `apps/web/src/features/admin-operations/AdminShipmentConsole.tsx`
- Create: `apps/web/src/features/admin-operations/AdminShipmentConsole.test.tsx`
- Create: `apps/web/src/features/admin-operations/ExceptionQueue.tsx`
- Create: `apps/web/src/features/admin-operations/DriverWorkloadBoard.tsx`
- Create: `apps/web/src/features/admin-operations/index.ts`
- Modify: `apps/web/src/routes/app/admin/operations.tsx`
- Modify: `apps/web/src/routes/app/admin/shipments/detail.tsx`
- Modify: `apps/web/e2e/shipments.spec.ts`
- Modify: `docs/FRONTEND.md`
- Modify: `docs/TESTING.md`
- Modify: `docs/SECURITY.md`

- [x] **Step 1: Write admin component tests**

Cover:

- exception queue ordering by severity, age, and SLA risk.
- assignment panel pending and success states.
- resolve exception panel with internal note and optional customer-visible update.
- admin console renders internal and customer-visible timeline rows.
- operations board renders SLA risk chart, throughput/on-time summary, driver workload board, and control-tower map.
- admin console renders route map, audit/event waterfall, risk breakdown, exception resolution panel, and assignment panel.
- customer users cannot see admin routes.

- [x] **Step 2: Extend Playwright smoke**

Add admin flow:

1. Switch to `test-admin`.
2. Open `/app/admin/operations`.
3. Assign the newly created shipment to `Maya Driver`.
4. Open `/app/admin/shipments/$shipmentId`.
5. Acknowledge and resolve an exception with an internal note.
6. Assert counters and queue update without a page reload.

- [x] **Step 3: Run failing tests**

Run:

```bash
mise exec -- pnpm --filter @starter/web test -- AdminOperationsBoard AdminShipmentConsole
mise exec -- pnpm --filter @starter/web e2e -- --grep "admin operations"
```

Expected: tests fail until admin components and route containers exist.

Checkpoint note: the component tests failed red on missing admin components as expected. The admin Playwright grep reached `./scripts/start --fresh` outside the sandbox but stopped because Convex cannot create/configure a deployment in anonymous mode on this machine.

- [x] **Step 4: Implement admin route containers**

Use:

- `webApi.shipments.adminOperations`
- `webApi.shipments.adminGet`
- `webApi.shipments.assignDriver`
- `webApi.shipments.acknowledgeException`
- `webApi.shipments.resolveException`
- `webApi.shipments.addInternalNote`
- `webApi.shipments.adjustEtaAndCustomerStatus`

Emit telemetry for assignment, exception acknowledged/resolved, shipment updated, and detail viewed.

- [x] **Step 5: Update docs before committing**

Update:

- `docs/FRONTEND.md`: admin board/console behavior and visual components.
- `docs/TESTING.md`: admin component and Playwright coverage.
- `docs/SECURITY.md`: admin-only routes and internal note handling.

- [x] **Step 6: Verify and commit**

Run:

```bash
mise exec -- pnpm --filter @starter/web test -- AdminOperationsBoard AdminShipmentConsole
mise exec -- pnpm --filter @starter/web e2e -- --grep "admin operations"
./scripts/verify --fast
git add apps/web/src/features/admin-operations apps/web/src/routes/app/admin apps/web/e2e/shipments.spec.ts docs/FRONTEND.md docs/TESTING.md docs/SECURITY.md
git commit -m "feat: add admin operations board"
```

## Checkpoint 10: Driver Mobile Companion

**Files:**

- Create: `apps/mobile/src/features/driver/DriverShipmentList.tsx`
- Create: `apps/mobile/src/features/driver/DriverShipmentList.test.tsx`
- Create: `apps/mobile/src/features/driver/DriverShipmentDetail.tsx`
- Create: `apps/mobile/src/features/driver/DriverShipmentDetail.test.tsx`
- Create: `apps/mobile/src/features/driver/IssueReportForm.tsx`
- Create: `apps/mobile/src/features/driver/ProofOfDeliveryForm.tsx`
- Create: `apps/mobile/src/features/driver/driver-types.ts`
- Create: `apps/mobile/src/features/driver/index.ts`
- Create: `apps/mobile/app/(app)/driver/index.tsx`
- Create: `apps/mobile/app/(app)/driver/[shipmentId].tsx`
- Modify: `apps/mobile/app/(app)/_layout.tsx`
- Modify: `apps/mobile/app/(app)/home.tsx`
- Create: `apps/mobile/maestro/ios-driver-smoke.yaml`
- Create: `apps/mobile/maestro/android-driver-smoke.yaml`
- Modify: `docs/MOBILE.md`
- Modify: `docs/TESTING.md`
- Modify: `docs/QUALITY.md`

- [x] **Step 1: Write mobile component tests**

Cover:

- today's assigned shipment list loading, empty, error, and populated states.
- stop detail current/next action rendering.
- checkpoint completion pending/error/success states.
- issue report kind/severity/safe note validation.
- proof-of-delivery recipient and confirmation validation.

- [x] **Step 2: Run failing mobile tests**

Run:

```bash
mise exec -- pnpm --filter @starter/mobile test -- DriverShipmentList DriverShipmentDetail
```

Expected: tests fail until driver components exist.

- [x] **Step 3: Implement driver route containers**

Use:

- `mobileApi.shipments.driverToday`
- `mobileApi.shipments.driverGet`
- `mobileApi.shipments.completeCheckpoint`
- `mobileApi.shipments.reportException`
- `mobileApi.shipments.submitProofOfDelivery`

Default mobile local auth to `test-driver`. Keep customer tracking out of mobile.

- [x] **Step 4: Add Maestro driver flows**

The iOS and Android flows must:

1. Open the driver tab.
2. Open an assigned shipment.
3. Complete a checkpoint.
4. Report a `traffic_delay` issue with safe text.
5. Assert the detail screen shows the updated state.

Do not request camera, location, microphone, or photo-library permissions for v0 POD.

- [x] **Step 5: Update docs before committing**

Update:

- `docs/MOBILE.md`: driver companion behavior, large touch targets, no customer tracking.
- `docs/TESTING.md`: mobile component and Maestro driver coverage.
- `docs/QUALITY.md`: mobile scorecard now validates driver routes/smokes.

- [x] **Step 6: Verify and commit**

Run:

```bash
mise exec -- pnpm --filter @starter/mobile test -- DriverShipmentList DriverShipmentDetail
pnpm --filter @starter/mobile prebuild:check
./scripts/verify --fast
git add apps/mobile/src/features/driver apps/mobile/app apps/mobile/maestro docs/MOBILE.md docs/TESTING.md docs/QUALITY.md
git commit -m "feat: add driver mobile companion"
```

## Checkpoint 11: Remove Starter Demo Slice And Complete Route Migration

**Files:**

- Delete: files listed in the Target File Structure delete list
- Modify: `apps/web/src/route-tree.tsx`
- Modify: `apps/mobile/app/(app)/_layout.tsx`
- Modify: `docs/generated/route-map.md`
- Modify: `docs/generated/parity-report.md`
- Modify: `ARCHITECTURE.md`
- Modify: `docs/BACKEND.md`
- Modify: `docs/FRONTEND.md`
- Modify: `docs/MOBILE.md`
- Modify: `docs/TESTING.md`
- Modify: `docs/QUALITY.md`

- [x] **Step 1: Search for starter demo references**

Run the retired-slice text scan across `apps`, `packages`, `convex`, `tools`, `docs`, `README.md`, and `ARCHITECTURE.md`.

Expected before cleanup: references remain only in files scheduled for deletion or docs being updated.

- [x] **Step 2: Remove starter routes, APIs, tests, and docs references**

Delete the old demo files after replacement routes are passing. Keep generic repository/provider wording when it refers to provider identifiers, not the retired demo product slice.

- [x] **Step 3: Update docs before committing**

Update every touched doc so remaining provider/repository wording is not confused with the retired demo app.

- [x] **Step 4: Verify and commit**

Run:

```bash
run the retired-slice text scan and review any non-product tooling matches
./scripts/verify --fast
git add apps packages convex tools docs README.md ARCHITECTURE.md
git commit -m "refactor: remove starter demo slice"
```

Expected scan result: no retired demo-slice references. Provider terms such as `VERCEL_PROJECT_ID`, EAS IDs, Playwright configuration keys, and docs about repository identity may remain.

Checkpoint 11 verification result: the retired-slice text scan reports only Playwright's required configuration key, `./scripts/verify --fast` passed, and focused lint/typecheck/package/backend tests passed before commit.

## Checkpoint 12: End-To-End Demo Journey And Full Verification

**Files:**

- Modify: `apps/web/e2e/shipments.spec.ts`
- Modify: `apps/mobile/maestro/ios-driver-smoke.yaml`
- Modify: `apps/mobile/maestro/android-driver-smoke.yaml`
- Modify: `docs/TESTING.md`
- Modify: `docs/RELIABILITY.md`
- Modify: `docs/QUALITY.md`
- Modify: this plan

- [x] **Step 1: Add full journey assertions**

The full journey must prove:

1. customer creates a shipment.
2. admin assigns driver.
3. driver reports exception.
4. admin resolves exception.
5. driver submits proof of delivery.
6. customer sees delivered state and POD summary.
7. local trace viewer shows the correlated journey.

- [x] **Step 2: Run focused full-stack checks**

Run:

```bash
./scripts/start --fresh
mise exec -- pnpm vitest run convex/shipments.test.ts
mise exec -- pnpm --filter @starter/web test
mise exec -- pnpm --filter @starter/mobile test
mise exec -- pnpm --filter @starter/web e2e
mise exec -- pnpm --filter @starter/web lighthouse
```

Checkpoint 12 result:

- `mise exec -- pnpm vitest run convex/shipments.test.ts`: passed, 7 tests.
- `mise exec -- pnpm --filter @starter/web test`: passed, 13 files and 29 tests.
- `mise exec -- pnpm --filter @starter/mobile test`: passed, 4 suites and 8 tests.
- `mise exec -- pnpm --filter @starter/web typecheck`: passed.
- `mise exec -- pnpm typecheck`: passed.
- `mise exec -- pnpm lint`: passed.
- `mise exec -- pnpm format`: passed.
- `mise exec -- pnpm --filter @starter/web e2e -- --grep "full shipment pulse journey"`: blocked during `./scripts/start --fresh` because Convex cannot create/configure a local deployment in anonymous mode on this machine.
- `mise exec -- pnpm --filter @starter/web lighthouse`: blocked during `./scripts/start` by the same Convex local deployment prerequisite.

- [x] **Step 3: Run optional local mobile smokes when a development build is installed**

Run when simulators/emulators have an installed development build:

```bash
./scripts/maestro-mobile ios
./scripts/maestro-mobile android
```

If a local development build is not installed, record that as a verification gap in `docs/TESTING.md` and this plan's progress log.

Checkpoint 12 result: `mise exec -- pnpm test:e2e:mobile:ios` reached the shared startup harness and stopped before Maestro launched because Convex cannot create/configure a local deployment in anonymous mode on this machine. The Android flow uses the same startup harness and remains pending behind that Convex setup prerequisite plus an installed development build.

- [x] **Step 4: Update docs before committing**

Update:

- `docs/TESTING.md`: final coverage and any local mobile smoke gap.
- `docs/RELIABILITY.md`: final demo journey and trace-first debugging notes.
- `docs/QUALITY.md`: Lighthouse, Playwright, backend, web, mobile, and policy gate results.
- this plan: add an outcome/progress entry with exact commands and results.

- [x] **Step 5: Run full verification and commit**

Run:

```bash
./scripts/verify
git add apps docs convex packages tools README.md ARCHITECTURE.md
git commit -m "test: verify shipment pulse demo journey"
```

Checkpoint 12 result: `./scripts/verify --fast` passed. Full `./scripts/verify` passed docs, source policy, mobile config, parity, schema summary, telemetry policy, dependency/license policies, secret scan, format, lint, typecheck, unit/component tests, mobile prebuild, and web build, then failed at the web E2E and Lighthouse script steps because both reach `./scripts/start` and Convex reports `Cannot create a deployment in anonymous mode. Run npx convex login and configure a project first.` This is the remaining local environment prerequisite for completing browser/Lighthouse/Maestro execution.

## Validation Matrix

| Requirement                                              | Primary validation                                                                          |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Customer creates/views shipments by organization         | Convex tests, web component tests, Playwright customer flow                                 |
| Customer detail hides internal notes                     | Convex projection tests, customer detail component test                                     |
| Admin monitors all active shipments                      | Convex admin query test, AdminOperationsBoard test                                          |
| Admin assigns drivers and resolves exceptions            | Convex mutation tests, Playwright admin flow                                                |
| Driver sees assigned shipments only                      | Convex driver query test, mobile component tests                                            |
| Driver completes checkpoints, reports issue, submits POD | Convex mutation tests, mobile component tests, Maestro flows                                |
| Live updates across web/mobile                           | Convex tests for mutation/query state, Playwright admin/customer assertions after mutations |
| Deterministic route map and charts                       | web component tests, no map/chart dependency changes                                        |
| Typed telemetry events and safe snapshots                | `@starter/telemetry` tests, telemetry policy check                                          |
| Generated schema/route/parity docs current               | `./scripts/verify --fast`, schema summary check                                             |
| Lighthouse remains 100                                   | `mise exec -- pnpm --filter @starter/web lighthouse` and full `./scripts/verify`            |

## Spec Coverage Checklist

| Spec section                                         | Covered by                                                   |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| Product goal and target audience                     | Checkpoint 1 docs baseline, Checkpoints 8-12 demo journey    |
| Four primary web pages                               | Checkpoints 6-9 route/tooling/customer/admin work            |
| Driver-only mobile companion                         | Checkpoint 10                                                |
| Deterministic map and lightweight graphs             | Checkpoints 7-9                                              |
| Customer/admin/driver roles and Convex authorization | Checkpoints 2-4                                              |
| Logistics data model replacing starter demo domain   | Checkpoints 3, 4, and 11                                     |
| Customer shipment portal                             | Checkpoint 8                                                 |
| Customer shipment detail                             | Checkpoint 8                                                 |
| Admin operations board                               | Checkpoint 9                                                 |
| Admin shipment console                               | Checkpoint 9                                                 |
| Driver checkpoint, issue, and POD flow               | Checkpoint 10                                                |
| Derived state owned by Convex                        | Checkpoint 3                                                 |
| Shipment telemetry and safe snapshots                | Checkpoint 5 and Checkpoint 12                               |
| Seed scenario                                        | Checkpoint 4                                                 |
| Acceptance tests and Lighthouse                      | Checkpoints 8-12                                             |
| Out-of-scope boundaries                              | Non-Goals section and dependency-light visual implementation |

## Parallelization Notes

Use sequential execution for Checkpoints 1-6 because they establish shared contracts, backend schema, API names, and verification policy. After Checkpoint 6:

- Checkpoint 8 customer web and Checkpoint 9 admin web can run in parallel if they do not edit the same route-tree lines at the same time.
- Checkpoint 10 mobile can run in parallel with web surface work after `mobileApi.shipments.*` is stable.
- Documentation updates must be merged with the checkpoint they describe; do not defer docs to a final cleanup branch.

## Progress Log

| Date       | Checkpoint    | Status   | Notes                                                                                        |
| ---------- | ------------- | -------- | -------------------------------------------------------------------------------------------- |
| 2026-06-17 | Plan creation | Complete | Active implementation plan created from `docs/product-specs/shipment-pulse.md`.              |
| 2026-06-17 | Checkpoint 1  | Complete | Added shipment domain/core contracts and updated baseline product docs.                      |
| 2026-06-17 | Checkpoint 2  | Complete | Replaced local/test users with customer, admin, and driver role fixtures.                    |
| 2026-06-17 | Checkpoint 3  | Complete | Added logistics schema tables, shipment model helpers, and derived-state tests.              |
| 2026-06-17 | Checkpoint 4  | Complete | Exposed public shipment APIs, logistics seed data, and web/mobile API wrappers.              |
| 2026-06-17 | Checkpoint 5  | Complete | Added shipment telemetry builders, safe snapshots, and collector trace support.              |
| 2026-06-17 | Checkpoint 6  | Complete | Enforced shipment/admin/driver route checks and added placeholder route surfaces.            |
| 2026-06-17 | Checkpoint 7  | Complete | Added tested web shipment map, metrics, timeline, and form visual foundation.                |
| 2026-06-17 | Checkpoint 8  | Complete | Added live customer shipment portal/detail routes and customer-safe web coverage.            |
| 2026-06-17 | Checkpoint 9  | Complete | Added live admin operations board, console routes, and admin-safe web coverage.              |
| 2026-06-17 | Checkpoint 10 | Complete | Added live driver mobile companion, tests, and expanded driver Maestro flows.                |
| 2026-06-17 | Checkpoint 11 | Complete | Removed starter demo routes, APIs, schema, telemetry support, and docs residue.              |
| 2026-06-17 | Checkpoint 12 | Blocked  | Added full journey coverage; final browser/Lighthouse/Maestro runs await Convex local setup. |

## Risks And Mitigations

| Risk                                                   | Mitigation                                                                                                         |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Scope expands into a full TMS product.                 | Keep v0 to the four web pages, driver mobile flow, and deterministic demo data from the spec.                      |
| Docs stay template-focused after behavior changes.     | Every checkpoint has explicit docs files and cannot close without docs updates.                                    |
| Authorization is enforced only in UI.                  | Convex model helpers own role checks; tests exercise customer/admin/driver access directly.                        |
| Telemetry leaks raw operational details.               | Safe snapshot type excludes raw notes, addresses, contact details, and POD media. Tests assert absent raw strings. |
| Map/chart dependencies create setup or privacy cost.   | Use deterministic SVG/CSS renderers for v0.                                                                        |
| Verification checks keep enforcing retired demo files. | Checkpoint 6 migrates tooling checks before the old demo slice is removed.                                         |

## Outcome

Implemented with one external verification prerequisite remaining. Shipment Pulse now replaces the starter demo slice across domain contracts, Convex model/API/seed data, web customer/admin routes, mobile driver routes, telemetry, generated docs, and guardrail checks. The final journey tests and smoke definitions are in place, but this plan should remain active until a configured Convex local/dev deployment allows the Playwright, Lighthouse, and Maestro harnesses to run through their app assertions.
