# Process Overview Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a protected `/app/overview` storyboard page that gives portfolio reviewers the Shipment Pulse gist through one live shipment journey.

**Architecture:** Keep this frontend-first and reuse existing Convex shipment queries. A small process-overview feature owns scenario selection and the pure page UI, while the route container owns Convex hooks, role-aware query skipping, telemetry, and app-shell wiring.

**Tech Stack:** React, TanStack Router, Convex React hooks, `@starter/ui-web`, existing shipment map primitives, Vitest, Testing Library, strict TypeScript.

---

## File Map

- Create `apps/web/src/features/process-overview/process-overview-types.ts`: overview-specific view types and state names.
- Create `apps/web/src/features/process-overview/process-overview-model.ts`: deterministic scenario selection, risk ranking, link derivation, and label helpers.
- Create `apps/web/src/features/process-overview/process-overview-model.test.ts`: unit coverage for selection, role locks, empty states, and action derivation.
- Create `apps/web/src/features/process-overview/ProcessOverviewPage.tsx`: pure presentational storyboard page.
- Create `apps/web/src/features/process-overview/ProcessOverviewPage.test.tsx`: UI coverage for header, four process steps, locked admin state, route unavailable state, telemetry gating, and reviewer actions.
- Create `apps/web/src/features/process-overview/process-overview.module.css`: page-local grid and action-link styling only.
- Create `apps/web/src/features/process-overview/index.ts`: named exports for the feature.
- Create `apps/web/src/routes/app/overview.tsx`: protected route container using `currentDemoAccess`, `adminOperations`, and `customerList`.
- Create `apps/web/src/routes/app/overview.test.tsx`: route-container coverage for query skipping and prop shaping.
- Modify `apps/web/src/route-tree.tsx`: lazy-register `/app/overview`.
- Modify `apps/web/src/loading-boundaries.test.ts`: prove overview remains lazy-loaded.
- Modify `apps/web/src/routes/app/AppShell.tsx`: add Overview navigation and command-search result.
- Modify `apps/web/src/routes/app/AppShell.test.tsx`: active nav and search coverage for Overview.
- Modify `apps/web/src/routes/app/index.tsx`: send the workspace root toward the overview.
- Modify `apps/web/src/auth/AuthSurfaces.tsx`: make real Clerk sign-in/sign-up redirect to `/app/overview`.
- Modify `apps/web/src/auth/AuthSurfaces.test.tsx`: update redirect and copy assertions.
- Modify `docs/FRONTEND.md`: document the overview route, data source, and role-boundary behavior.
- Modify `docs/product-specs/shipment-pulse.md`: add the process overview as the portfolio-facing first stop without changing the four primary shipment route baseline.
- Modify `docs/TESTING.md`: list focused process overview tests if new commands or route coverage need mention.

## Task 1: Add Overview Model And Selection Tests

**Files:**

- Create: `apps/web/src/features/process-overview/process-overview-types.ts`
- Create: `apps/web/src/features/process-overview/process-overview-model.ts`
- Create: `apps/web/src/features/process-overview/process-overview-model.test.ts`
- Create: `apps/web/src/features/process-overview/index.ts`

- [ ] **Step 1: Write the failing model test**

Create `apps/web/src/features/process-overview/process-overview-model.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import {
  buildReviewerActions,
  processOverviewState,
  selectOverviewShipment,
} from "./process-overview-model.js";
import type { ProcessOverviewShipment } from "./process-overview-types.js";

const baseShipment: ProcessOverviewShipment = {
  currentEta: Date.parse("2026-06-18T16:00:00.000Z"),
  id: "shipment-low",
  laneLabel: "Cape Town Depot to Knysna Waterfront",
  referenceCode: "SP-LOW",
  riskLevel: "low",
  riskReason: "On schedule",
  routePreview: [
    {
      coordinates: { latitude: -33.9249, longitude: 18.4241 },
      label: "Cape Town Depot",
      status: "completed",
    },
    {
      coordinates: { latitude: -34.0351, longitude: 23.0465 },
      label: "Knysna Waterfront",
      status: "pending",
    },
  ],
  routeStatus: "established",
  source: "customer",
  status: "in_transit",
};

describe("process overview model", () => {
  it("selects the highest-risk active admin shipment before customer-visible shipments", () => {
    const customer = {
      ...baseShipment,
      id: "customer-high",
      referenceCode: "SP-CUST",
      riskLevel: "high" as const,
    };
    const admin = {
      ...baseShipment,
      assignedDriverUserId: "driver-maya",
      id: "admin-exception",
      referenceCode: "SP-ADMIN",
      riskLevel: "medium" as const,
      source: "admin" as const,
      status: "exception" as const,
    };

    expect(
      selectOverviewShipment({
        adminShipments: [admin],
        customerShipments: [customer],
      }),
    ).toMatchObject({
      id: "admin-exception",
      referenceCode: "SP-ADMIN",
      source: "admin",
    });
  });

  it("falls back to the highest-risk customer shipment when admin data is unavailable", () => {
    const deliveredAdmin = {
      ...baseShipment,
      id: "admin-delivered",
      referenceCode: "SP-DONE",
      source: "admin" as const,
      status: "delivered" as const,
    };
    const customer = {
      ...baseShipment,
      id: "customer-high",
      referenceCode: "SP-CUST",
      riskLevel: "high" as const,
    };

    expect(
      selectOverviewShipment({
        adminShipments: [deliveredAdmin],
        customerShipments: [customer],
      }),
    )?.toMatchObject({
      id: "customer-high",
      source: "customer",
    });
  });

  it("derives loading, ready, and empty page states from visible data", () => {
    expect(
      processOverviewState({
        adminLoading: true,
        customerLoading: false,
        selectedShipment: undefined,
      }),
    ).toBe("loading");
    expect(
      processOverviewState({
        adminLoading: false,
        customerLoading: false,
        selectedShipment: baseShipment,
      }),
    ).toBe("ready");
    expect(
      processOverviewState({
        adminLoading: false,
        customerLoading: false,
        selectedShipment: undefined,
      }),
    ).toBe("empty");
  });

  it("builds real reviewer actions and disables unavailable detail links with reasons", () => {
    expect(
      buildReviewerActions({
        selectedShipment: baseShipment,
        telemetryAvailable: false,
      }),
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          href: "/app/shipments",
          label: "Open customer portal",
          state: "enabled",
        }),
        expect.objectContaining({
          href: "/app/admin/operations",
          label: "Open admin operations",
          state: "enabled",
        }),
        expect.objectContaining({
          href: "/app/shipments/shipment-low",
          label: "Open selected shipment",
          state: "enabled",
        }),
        expect.objectContaining({
          label: "View telemetry",
          reason: "Telemetry viewer is available only in local and test environments.",
          state: "disabled",
        }),
      ]),
    );
  });
});
```

- [ ] **Step 2: Run the model test to verify it fails**

Run:

```bash
pnpm vitest run apps/web/src/features/process-overview/process-overview-model.test.ts
```

Expected: FAIL because `./process-overview-model.js` and `./process-overview-types.js` do not exist.

- [ ] **Step 3: Add overview types**

Create `apps/web/src/features/process-overview/process-overview-types.ts`:

```ts
import type { ShipmentRiskLevel, ShipmentStatus } from "@starter/domain";
import type { ShipmentMapCheckpoint, ShipmentRouteStatus } from "../shipments/index.js";

export type ProcessOverviewPageState = "empty" | "loading" | "ready";
export type ProcessOverviewSurfaceState = "available" | "empty" | "loading" | "locked";
export type ProcessOverviewShipmentSource = "admin" | "customer";

export type ProcessOverviewShipment = {
  readonly assignedDriverUserId?: string | undefined;
  readonly currentEta: number;
  readonly id: string;
  readonly laneLabel: string;
  readonly referenceCode: string;
  readonly riskLevel: ShipmentRiskLevel;
  readonly riskReason: string;
  readonly routePreview: readonly ShipmentMapCheckpoint[];
  readonly routeStatus?: ShipmentRouteStatus | undefined;
  readonly routeUnavailableReason?: string | undefined;
  readonly source: ProcessOverviewShipmentSource;
  readonly status: ShipmentStatus;
};

export type ProcessOverviewReviewerAction =
  | {
      readonly href: string;
      readonly label: string;
      readonly meta: string;
      readonly state: "enabled";
    }
  | {
      readonly label: string;
      readonly meta: string;
      readonly reason: string;
      readonly state: "disabled";
    };
```

- [ ] **Step 4: Add selection helpers**

Create `apps/web/src/features/process-overview/process-overview-model.ts`:

```ts
import type {
  ProcessOverviewPageState,
  ProcessOverviewReviewerAction,
  ProcessOverviewShipment,
  ProcessOverviewSurfaceState,
} from "./process-overview-types.js";

const riskRank: Record<ProcessOverviewShipment["riskLevel"], number> = {
  high: 4,
  medium: 3,
  low: 2,
  none: 1,
};

const statusRank: Record<ProcessOverviewShipment["status"], number> = {
  archived: 0,
  delivered: 0,
  draft: 1,
  booked: 2,
  assigned: 3,
  in_transit: 4,
  delayed: 5,
  exception: 6,
};

const inactiveStatuses = new Set<ProcessOverviewShipment["status"]>(["archived", "delivered"]);

export function selectOverviewShipment({
  adminShipments,
  customerShipments,
}: {
  readonly adminShipments: readonly ProcessOverviewShipment[];
  readonly customerShipments: readonly ProcessOverviewShipment[];
}): ProcessOverviewShipment | undefined {
  return highestSignalShipment(adminShipments) ?? highestSignalShipment(customerShipments);
}

export function processOverviewState({
  adminLoading,
  customerLoading,
  selectedShipment,
}: {
  readonly adminLoading: boolean;
  readonly customerLoading: boolean;
  readonly selectedShipment: ProcessOverviewShipment | undefined;
}): ProcessOverviewPageState {
  if (adminLoading || customerLoading) {
    return "loading";
  }

  return selectedShipment === undefined ? "empty" : "ready";
}

export function surfaceState({
  hasAccess,
  itemCount,
  loading,
}: {
  readonly hasAccess: boolean;
  readonly itemCount: number;
  readonly loading: boolean;
}): ProcessOverviewSurfaceState {
  if (!hasAccess) {
    return "locked";
  }
  if (loading) {
    return "loading";
  }
  return itemCount === 0 ? "empty" : "available";
}

export function buildReviewerActions({
  selectedShipment,
  telemetryAvailable,
}: {
  readonly selectedShipment: ProcessOverviewShipment | undefined;
  readonly telemetryAvailable: boolean;
}): readonly ProcessOverviewReviewerAction[] {
  return [
    {
      href: "/app/shipments",
      label: "Open customer portal",
      meta: "Track active shipments and customer-safe risk.",
      state: "enabled",
    },
    {
      href: "/app/admin/operations",
      label: "Open admin operations",
      meta: "Review exceptions, SLA risk, and driver workload.",
      state: "enabled",
    },
    selectedShipment === undefined
      ? {
          label: "Open selected shipment",
          meta: "Detail route",
          reason: "No visible shipment is available for this reviewer.",
          state: "disabled",
        }
      : {
          href:
            selectedShipment.source === "admin"
              ? `/app/admin/shipments/${selectedShipment.id}`
              : `/app/shipments/${selectedShipment.id}`,
          label: "Open selected shipment",
          meta: selectedShipment.referenceCode,
          state: "enabled",
        },
    {
      href: "https://github.com/Jc-Cloete/Shipment-Pulse/blob/main/docs/product-specs/shipment-pulse.md",
      label: "View product spec",
      meta: "Repository product baseline.",
      state: "enabled",
    },
    {
      href: "https://github.com/Jc-Cloete/Shipment-Pulse/blob/main/ARCHITECTURE.md",
      label: "View architecture",
      meta: "Monorepo boundaries and data flow.",
      state: "enabled",
    },
    telemetryAvailable
      ? {
          href: "/app/telemetry",
          label: "View telemetry",
          meta: "Local trace and event waterfall.",
          state: "enabled",
        }
      : {
          label: "View telemetry",
          meta: "Local/test tool",
          reason: "Telemetry viewer is available only in local and test environments.",
          state: "disabled",
        },
  ];
}

function highestSignalShipment(
  shipments: readonly ProcessOverviewShipment[],
): ProcessOverviewShipment | undefined {
  return shipments
    .filter((shipment) => !inactiveStatuses.has(shipment.status))
    .sort((left, right) => shipmentScore(right) - shipmentScore(left))[0];
}

function shipmentScore(shipment: ProcessOverviewShipment): number {
  return riskRank[shipment.riskLevel] * 10 + statusRank[shipment.status];
}
```

- [ ] **Step 5: Export the model**

Create `apps/web/src/features/process-overview/index.ts`:

```ts
export * from "./process-overview-model.js";
export * from "./process-overview-types.js";
```

Task 2 will add the page export after `ProcessOverviewPage.tsx` exists.

- [ ] **Step 6: Run the model test to verify it passes**

Run:

```bash
pnpm vitest run apps/web/src/features/process-overview/process-overview-model.test.ts
```

Expected: PASS for all model tests.

- [ ] **Step 7: Commit Task 1**

```bash
git add apps/web/src/features/process-overview
git commit -m "feat: add process overview model"
```

## Task 2: Build The Pure Process Overview Page

**Files:**

- Create: `apps/web/src/features/process-overview/ProcessOverviewPage.tsx`
- Create: `apps/web/src/features/process-overview/ProcessOverviewPage.test.tsx`
- Create: `apps/web/src/features/process-overview/process-overview.module.css`
- Modify: `apps/web/src/features/process-overview/index.ts`

- [ ] **Step 1: Write the failing page tests**

Create `apps/web/src/features/process-overview/ProcessOverviewPage.test.tsx`:

```tsx
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProcessOverviewPage } from "./ProcessOverviewPage.js";
import type { ProcessOverviewShipment } from "./process-overview-types.js";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    className,
    to,
  }: {
    readonly children: ReactNode;
    readonly className?: string | undefined;
    readonly to: string;
  }) => (
    <a className={className} href={to}>
      {children}
    </a>
  ),
}));

afterEach(cleanup);

describe("ProcessOverviewPage", () => {
  it("renders the storyboard header, metrics, four surface moments, proof strip, and reviewer actions", () => {
    renderPage();

    expect(
      screen.getByRole("heading", { name: "Shipment Pulse Process Overview" }),
    ).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("primary shipment web routes")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("driver mobile flow")).toBeInTheDocument();
    expect(screen.getByText("SP-1048")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Overview route preview for SP-1048" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Customer tracks the shipment" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Dispatch triage happens" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Driver updates field state" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "The system proves it is real" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Technical proof" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open customer portal" })).toHaveAttribute(
      "href",
      "/app/shipments",
    );
    expect(screen.getByRole("link", { name: "Open selected shipment" })).toHaveAttribute(
      "href",
      "/app/admin/shipments/shipment-1048",
    );
  });

  it("shows locked admin messaging without leaking internal details", () => {
    renderPage({ adminState: "locked" });

    const adminStep = screen.getByRole("group", { name: "Dispatch triage happens" });
    expect(within(adminStep).getByText("Admin membership required")).toBeInTheDocument();
    expect(within(adminStep).queryByText("driver-admin-secret")).toBeNull();
  });

  it("shows route-unavailable and telemetry-disabled states honestly", () => {
    renderPage({
      selectedShipment: {
        ...shipment,
        routePreview: shipment.routePreview.slice(0, 1),
        routeStatus: "unavailable",
        routeUnavailableReason: "Route provider did not return a drivable route.",
      },
      telemetryAvailable: false,
    });

    expect(screen.getByText("Route unavailable")).toBeInTheDocument();
    expect(
      screen.getByText("Telemetry viewer is available only in local and test environments."),
    ).toBeInTheDocument();
  });

  it("renders a clear empty state when no shipment is visible", () => {
    renderPage({ selectedShipment: undefined, state: "empty" });

    expect(
      screen.getByRole("heading", { name: "No shipment scenario available" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Seed the demo or create a shipment to populate the process overview."),
    ).toBeInTheDocument();
  });
});

function renderPage({
  adminState = "available",
  customerState = "available",
  selectedShipment = shipment,
  state = "ready",
  telemetryAvailable = true,
}: Partial<Parameters<typeof ProcessOverviewPage>[0]> = {}): void {
  render(
    <Screen>
      <ProcessOverviewPage
        adminState={adminState}
        customerState={customerState}
        selectedShipment={selectedShipment}
        state={state}
        telemetryAvailable={telemetryAvailable}
      />
    </Screen>,
  );
}

const shipment: ProcessOverviewShipment = {
  assignedDriverUserId: "driver-admin-secret",
  currentEta: Date.parse("2026-06-18T16:00:00.000Z"),
  id: "shipment-1048",
  laneLabel: "Cape Town Depot to Garden Route Customer",
  referenceCode: "SP-1048",
  riskLevel: "high",
  riskReason: "Traffic delay reported near checkpoint 2",
  routePreview: [
    {
      coordinates: { latitude: -33.9249, longitude: 18.4241 },
      label: "Cape Town Depot",
      status: "completed",
    },
    {
      coordinates: { latitude: -34.1831, longitude: 22.1461 },
      label: "Mossel Bay Cross Dock",
      status: "missed",
    },
    {
      coordinates: { latitude: -33.9881, longitude: 22.4529 },
      label: "Garden Route Customer",
      status: "pending",
    },
  ],
  routeStatus: "established",
  source: "admin",
  status: "exception",
};
```

- [ ] **Step 2: Run the page test to verify it fails**

Run:

```bash
pnpm vitest run apps/web/src/features/process-overview/ProcessOverviewPage.test.tsx
```

Expected: FAIL because `ProcessOverviewPage.tsx` does not exist.

- [ ] **Step 3: Add page-local CSS**

Create `apps/web/src/features/process-overview/process-overview.module.css`:

```css
.section {
  display: grid;
  gap: var(--ui-space-xl);
}

.scenarioGrid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(320px, 0.95fr);
  gap: var(--ui-space-lg);
  align-items: stretch;
}

.scenarioPanel {
  min-height: 100%;
}

.storyGrid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--ui-space-md);
}

.proofGrid,
.actionGrid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--ui-space-md);
}

.proofGrid {
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

.actionLink,
.disabledAction {
  display: grid;
  gap: 2px;
  min-height: 72px;
  border: 1px solid var(--ui-color-border-subtle, var(--ui-color-border));
  border-radius: var(--ui-radius-md);
  background: var(--ui-color-surface-panel, var(--ui-color-surface));
  color: var(--ui-color-text);
  padding: var(--ui-space-md);
  text-decoration: none;
}

.actionLink:hover {
  border-color: var(--ui-color-border-strong, var(--ui-color-border));
  background: var(--ui-color-primary-soft);
}

.disabledAction {
  color: var(--ui-color-text-muted);
}

.actionMeta,
.muted {
  color: var(--ui-color-text-muted);
  font-size: var(--ui-font-size-body-sm);
}

.stepMeta {
  display: grid;
  gap: var(--ui-space-xs);
  margin-top: var(--ui-space-sm);
}

@media (max-width: 1100px) {
  .storyGrid,
  .proofGrid,
  .actionGrid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 820px) {
  .scenarioGrid,
  .storyGrid,
  .proofGrid,
  .actionGrid {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 4: Add the pure page component**

Create `apps/web/src/features/process-overview/ProcessOverviewPage.tsx`:

```tsx
import { formatDateTime } from "@starter/core";
import {
  ActionCard,
  Badge,
  EmptyState,
  HeroHeader,
  LoadingState,
  MetadataStrip,
  MetricCard,
  MetricStrip,
  Panel,
  SectionHeader,
  StatusDot,
} from "@starter/ui-web";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ShipmentMap } from "../shipments/index.js";
import { buildReviewerActions } from "./process-overview-model.js";
import type {
  ProcessOverviewPageState,
  ProcessOverviewShipment,
  ProcessOverviewSurfaceState,
} from "./process-overview-types.js";
import styles from "./process-overview.module.css";

export type ProcessOverviewPageProps = {
  readonly adminState: ProcessOverviewSurfaceState;
  readonly customerState: ProcessOverviewSurfaceState;
  readonly selectedShipment: ProcessOverviewShipment | undefined;
  readonly state: ProcessOverviewPageState;
  readonly telemetryAvailable: boolean;
};

export function ProcessOverviewPage({
  adminState,
  customerState,
  selectedShipment,
  state,
  telemetryAvailable,
}: ProcessOverviewPageProps): ReactNode {
  if (state === "loading") {
    return (
      <LoadingState
        title="Loading process overview"
        description="Finding a live shipment scenario for the reviewer walkthrough."
      />
    );
  }

  if (state === "empty" || selectedShipment === undefined) {
    return (
      <EmptyState
        title="No shipment scenario available"
        description="Seed the demo or create a shipment to populate the process overview."
        action={<Link to="/app/shipments">Open customer shipments</Link>}
      />
    );
  }

  const actions = buildReviewerActions({ selectedShipment, telemetryAvailable });

  return (
    <section className={styles["section"]}>
      <HeroHeader
        actions={
          <Badge tone={riskTone(selectedShipment.riskLevel)}>
            {formatLabel(selectedShipment.riskLevel)} risk
          </Badge>
        }
        eyebrow="Shipment Pulse Process Overview"
        metadata={
          <MetadataStrip
            items={[
              { id: "reference", label: "Shipment", value: selectedShipment.referenceCode },
              { id: "lane", label: "Lane", value: selectedShipment.laneLabel },
              { id: "eta", label: "ETA", value: formatDateTime(selectedShipment.currentEta) },
              { id: "status", label: "Status", value: formatLabel(selectedShipment.status) },
            ]}
            label="Selected shipment metadata"
            variant="cards"
          />
        }
        subtitle="A live logistics workflow across customer, dispatch, driver, backend, and trace surfaces."
        title="Shipment Pulse Process Overview"
      />

      <div className={styles["scenarioGrid"]}>
        <Panel
          className={styles["scenarioPanel"]}
          header={
            <SectionHeader
              title="Reviewer snapshot"
              description="The full system, reduced to one visible shipment journey."
            />
          }
        >
          <MetricStrip aria-label="Process overview proof metrics">
            <MetricCard label="primary shipment web routes" tone="info" value="4" />
            <MetricCard label="driver mobile flow" tone="success" value="1" />
            <MetricCard label="Convex sync" tone="success" value="Live" />
            <MetricCard label="role boundaries" tone="warning" value="Safe" />
          </MetricStrip>
          <p className={styles["muted"]}>{selectedShipment.riskReason}</p>
        </Panel>
        <Panel
          header={
            <SectionHeader
              title={`${selectedShipment.referenceCode} route`}
              description={selectedShipment.laneLabel}
            />
          }
          variant="map"
        >
          <ShipmentMap
            checkpoints={selectedShipment.routePreview}
            label={`Overview route preview for ${selectedShipment.referenceCode}`}
            routeStatus={selectedShipment.routeStatus}
            routeUnavailableReason={selectedShipment.routeUnavailableReason}
            variant="operationsOverview"
          />
        </Panel>
      </div>

      <div aria-label="Shipment process storyboard" className={styles["storyGrid"]}>
        <SurfaceMoment
          description="Customer users see active shipments, delivery risk, ETA, route state, and customer-safe updates."
          href="/app/shipments"
          state={customerState}
          title="Customer tracks the shipment"
        />
        <SurfaceMoment
          description={
            adminState === "locked"
              ? "Admin membership required"
              : "Dispatch sees exceptions, SLA risk, driver workload, assignments, and internal triage context."
          }
          href="/app/admin/operations"
          state={adminState}
          title="Dispatch triage happens"
        />
        <SurfaceMoment
          description="The driver companion handles assigned work, checkpoint completion, issue reporting, and demo-safe proof of delivery."
          meta="mobile: /(app)/driver"
          state="available"
          title="Driver updates field state"
        />
        <SurfaceMoment
          description="Convex memberships, shared domain contracts, maps, and telemetry prove this is more than a static UI."
          href={telemetryAvailable ? "/app/telemetry" : undefined}
          meta={
            telemetryAvailable ? "local telemetry available" : "telemetry available in local/test"
          }
          state="available"
          title="The system proves it is real"
        />
      </div>

      <Panel
        aria-label="Technical proof"
        header={
          <SectionHeader
            title="Technical proof"
            description="The implementation signals a reviewer can inspect next."
          />
        }
      >
        <div className={styles["proofGrid"]}>
          <ProofCard
            title="Auth roles"
            text="Customer, admin, and driver memberships shape what each surface can see."
          />
          <ProofCard
            title="Convex model"
            text="Shipments, checkpoints, events, exceptions, and proof of delivery are persisted."
          />
          <ProofCard
            title="Shared contracts"
            text="Status, exception, and UI contracts are reused across web and mobile."
          />
          <ProofCard
            title="Maps and routes"
            text="Maps show real route state or an explicit unavailable state."
          />
          <ProofCard
            title="Telemetry"
            text="Safe shipment snapshots and route-level traces are emitted for local review."
          />
        </div>
      </Panel>

      <Panel
        header={
          <SectionHeader
            title="Reviewer actions"
            description="Every action is a real route or an explicit unavailable state."
          />
        }
      >
        <div className={styles["actionGrid"]}>
          {actions.map((action) =>
            action.state === "enabled" ? (
              action.href.startsWith("http") ? (
                <a
                  className={styles["actionLink"]}
                  href={action.href}
                  key={action.label}
                  rel="noreferrer"
                  target="_blank"
                >
                  <strong>{action.label}</strong>
                  <span className={styles["actionMeta"]}>{action.meta}</span>
                </a>
              ) : (
                <Link className={styles["actionLink"]} key={action.label} to={action.href}>
                  <strong>{action.label}</strong>
                  <span className={styles["actionMeta"]}>{action.meta}</span>
                </Link>
              )
            ) : (
              <span aria-disabled="true" className={styles["disabledAction"]} key={action.label}>
                <strong>{action.label}</strong>
                <span className={styles["actionMeta"]}>{action.reason}</span>
              </span>
            ),
          )}
        </div>
      </Panel>
    </section>
  );
}

function SurfaceMoment({
  description,
  href,
  meta,
  state,
  title,
}: {
  readonly description: string;
  readonly href?: string | undefined;
  readonly meta?: string | undefined;
  readonly state: ProcessOverviewSurfaceState;
  readonly title: string;
}): ReactNode {
  const disabled = state === "locked" || state === "empty" || state === "loading";

  return (
    <ActionCard
      action={href === undefined || disabled ? undefined : <Link to={href}>Open</Link>}
      description={description}
      meta={
        <span className={styles["stepMeta"]}>
          <StatusDot label={surfaceStateLabel(state)} tone={surfaceStateTone(state)} />
          {meta === undefined ? null : <span>{meta}</span>}
        </span>
      }
      state={disabled ? "disabled" : "default"}
      title={title}
      tone={surfaceStateTone(state)}
    />
  );
}

function ProofCard({ text, title }: { readonly text: string; readonly title: string }): ReactNode {
  return <ActionCard description={text} title={title} />;
}

function surfaceStateLabel(state: ProcessOverviewSurfaceState): string {
  if (state === "available") return "Available";
  if (state === "empty") return "No visible data";
  if (state === "loading") return "Loading";
  return "Membership required";
}

function surfaceStateTone(
  state: ProcessOverviewSurfaceState,
): "info" | "neutral" | "success" | "warning" {
  if (state === "available") return "success";
  if (state === "locked") return "warning";
  if (state === "loading") return "info";
  return "neutral";
}

function riskTone(
  riskLevel: ProcessOverviewShipment["riskLevel"],
): "danger" | "neutral" | "success" | "warning" {
  if (riskLevel === "high") return "danger";
  if (riskLevel === "medium") return "warning";
  if (riskLevel === "none") return "success";
  return "neutral";
}

function formatLabel(value: string): string {
  return value
    .split("_")
    .filter((part) => part.length > 0)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}
```

- [ ] **Step 5: Ensure feature index exports the page**

Set `apps/web/src/features/process-overview/index.ts` to:

```ts
export * from "./ProcessOverviewPage.js";
export * from "./process-overview-model.js";
export * from "./process-overview-types.js";
```

- [ ] **Step 6: Run the page and model tests**

Run:

```bash
pnpm vitest run \
  apps/web/src/features/process-overview/process-overview-model.test.ts \
  apps/web/src/features/process-overview/ProcessOverviewPage.test.tsx
```

Expected: PASS for both process overview test files.

- [ ] **Step 7: Commit Task 2**

```bash
git add apps/web/src/features/process-overview
git commit -m "feat: add process overview page"
```

## Task 3: Add The `/app/overview` Route Container

**Files:**

- Create: `apps/web/src/routes/app/overview.tsx`
- Create: `apps/web/src/routes/app/overview.test.tsx`

- [ ] **Step 1: Write the failing route test**

Create `apps/web/src/routes/app/overview.test.tsx`:

```tsx
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProcessOverviewRoute } from "./overview.js";

const queryState = vi.hoisted(() => ({
  calls: [] as readonly unknown[],
  results: [] as unknown[],
}));

vi.mock("convex/react", () => ({
  useQuery: (reference: unknown, args: unknown): unknown => {
    queryState.calls = [...queryState.calls, { args, reference }];
    if (args === "skip") {
      return undefined;
    }
    return queryState.results.shift();
  },
}));

vi.mock("../../telemetry/web-telemetry.js", () => ({
  useWebTelemetry: () => ({ recordEvent: vi.fn() }),
}));

vi.mock("../../features/process-overview/index.js", async () => {
  const actual = await vi.importActual<typeof import("../../features/process-overview/index.js")>(
    "../../features/process-overview/index.js",
  );
  return {
    ...actual,
    ProcessOverviewPage: (props: Record<string, unknown>): ReactNode => (
      <pre data-testid="overview-props">{JSON.stringify(props)}</pre>
    ),
  };
});

afterEach(() => {
  cleanup();
  queryState.calls = [];
  queryState.results = [];
});

describe("ProcessOverviewRoute", () => {
  it("queries admin and customer data only for memberships the user has", () => {
    queryState.results = [
      { roles: ["customer"] },
      {
        page: [
          {
            _creationTime: 0,
            _id: "shipment-customer",
            archived: false,
            createdAt: 0,
            currentEta: Date.parse("2026-06-18T16:00:00.000Z"),
            deliveryWindowEnd: Date.parse("2026-06-18T17:00:00.000Z"),
            deliveryWindowStart: Date.parse("2026-06-18T15:00:00.000Z"),
            destinationName: "Garden Route Customer",
            laneLabel: "Cape Town Depot to Garden Route Customer",
            originName: "Cape Town Depot",
            ownerOrganizationId: "org-customer",
            plannedPickupWindowEnd: 0,
            plannedPickupWindowStart: 0,
            priority: "standard",
            referenceCode: "SP-CUST",
            riskLevel: "high",
            riskReason: "Traffic delay",
            routePreview: [
              {
                _creationTime: 0,
                _id: "checkpoint-1",
                coordinates: { latitude: -33.9249, longitude: 18.4241 },
                createdAt: 0,
                label: "Cape Town Depot",
                plannedTime: 0,
                sequence: 1,
                shipmentId: "shipment-customer",
                status: "completed",
                updatedAt: 0,
              },
            ],
            routeStatus: "unavailable",
            status: "delayed",
            updatedAt: 0,
          },
        ],
        isDone: true,
      },
    ];

    render(<ProcessOverviewRoute />);

    expect(queryState.calls).toEqual([
      expect.objectContaining({ args: {} }),
      expect.objectContaining({ args: "skip" }),
      expect.objectContaining({ args: { numItems: 20 } }),
    ]);
    expect(screen.getByTestId("overview-props")).toHaveTextContent('"customerState":"available"');
    expect(screen.getByTestId("overview-props")).toHaveTextContent('"adminState":"locked"');
    expect(screen.getByTestId("overview-props")).toHaveTextContent('"referenceCode":"SP-CUST"');
  });
});
```

- [ ] **Step 2: Run the route test to verify it fails**

Run:

```bash
pnpm vitest run apps/web/src/routes/app/overview.test.tsx
```

Expected: FAIL because `apps/web/src/routes/app/overview.tsx` does not exist.

- [ ] **Step 3: Implement the route container**

Create `apps/web/src/routes/app/overview.tsx`:

```tsx
import { createShipmentStateSnapshot } from "@starter/telemetry";
import { useQuery } from "convex/react";
import { useEffect, useMemo, type ReactNode } from "react";
import { type AdminOperationsResult, type ShipmentSummaryDoc, webApi } from "../../convex/api.js";
import {
  ProcessOverviewPage,
  processOverviewState,
  selectOverviewShipment,
  surfaceState,
  type ProcessOverviewShipment,
} from "../../features/process-overview/index.js";
import { useWebTelemetry } from "../../telemetry/web-telemetry.js";
import { webConfig } from "../../config/env.js";
import { checkpointDocsToRoutePreview } from "./shipment-route-preview.js";

const routeOrScreen = "/app/overview";
const overviewPageSize = 20;

export function ProcessOverviewRoute(): ReactNode {
  const telemetry = useWebTelemetry();
  const demoAccess = useQuery(webApi.users.currentDemoAccess, {});
  const roles = demoAccess?.roles ?? [];
  const hasAdminAccess = roles.includes("admin");
  const hasCustomerAccess = roles.includes("customer");
  const adminOperations = useQuery(webApi.shipments.adminOperations, hasAdminAccess ? {} : "skip");
  const customerPage = useQuery(
    webApi.shipments.customerList,
    hasCustomerAccess ? { numItems: overviewPageSize } : "skip",
  );
  const adminShipments = useMemo(
    () => adminOperationsResultToOverviewShipments(adminOperations),
    [adminOperations],
  );
  const customerShipments = useMemo(
    () =>
      customerPage?.page.map((shipment) =>
        shipmentSummaryDocToOverviewShipment(shipment, "customer"),
      ) ?? [],
    [customerPage?.page],
  );
  const selectedShipment = useMemo(
    () => selectOverviewShipment({ adminShipments, customerShipments }),
    [adminShipments, customerShipments],
  );
  const adminLoading = hasAdminAccess && adminOperations === undefined;
  const customerLoading = hasCustomerAccess && customerPage === undefined;
  const pageState = processOverviewState({
    adminLoading,
    customerLoading,
    selectedShipment,
  });

  useEffect(() => {
    telemetry.recordEvent({
      attributes: { routeOrScreen },
      name: "route.viewed",
      operationName: "processOverview.viewed",
      routeOrScreen,
      snapshots:
        selectedShipment === undefined
          ? []
          : [
              createShipmentStateSnapshot({
                checkpointCount: selectedShipment.routePreview.length,
                exceptionCount: selectedShipment.status === "exception" ? 1 : 0,
                referenceCode: selectedShipment.referenceCode,
                riskLevel: selectedShipment.riskLevel,
                routeCheckpointCount: selectedShipment.routePreview.length,
                shipmentId: selectedShipment.id,
                status: selectedShipment.status,
              }),
            ],
    });
  }, [selectedShipment, telemetry]);

  return (
    <ProcessOverviewPage
      adminState={surfaceState({
        hasAccess: hasAdminAccess,
        itemCount: adminShipments.length,
        loading: adminLoading,
      })}
      customerState={surfaceState({
        hasAccess: hasCustomerAccess,
        itemCount: customerShipments.length,
        loading: customerLoading,
      })}
      selectedShipment={selectedShipment}
      state={pageState}
      telemetryAvailable={webConfig.appEnv === "local" || webConfig.appEnv === "test"}
    />
  );
}

function adminOperationsResultToOverviewShipments(
  result: AdminOperationsResult | undefined,
): readonly ProcessOverviewShipment[] {
  return (
    result?.shipments.map((shipment) => shipmentSummaryDocToOverviewShipment(shipment, "admin")) ??
    []
  );
}

function shipmentSummaryDocToOverviewShipment(
  shipment: ShipmentSummaryDoc,
  source: ProcessOverviewShipment["source"],
): ProcessOverviewShipment {
  return {
    ...(shipment.assignedDriverUserId === undefined
      ? {}
      : { assignedDriverUserId: shipment.assignedDriverUserId }),
    currentEta: shipment.currentEta,
    id: shipment._id,
    laneLabel: shipment.laneLabel,
    referenceCode: shipment.referenceCode,
    riskLevel: shipment.riskLevel,
    riskReason: shipment.riskReason,
    routePreview: checkpointDocsToRoutePreview(shipment.routePreview),
    routeStatus: shipment.routeStatus,
    routeUnavailableReason: shipment.routeFailureReason,
    source,
    status: shipment.status,
  };
}
```

- [ ] **Step 4: Run the route test to verify it passes**

Run:

```bash
pnpm vitest run apps/web/src/routes/app/overview.test.tsx
```

Expected: PASS.

- [ ] **Step 5: Commit Task 3**

```bash
git add apps/web/src/routes/app/overview.tsx apps/web/src/routes/app/overview.test.tsx
git commit -m "feat: add process overview route"
```

## Task 4: Wire Route Tree, Shell Navigation, Search, And Auth Start Path

**Files:**

- Modify: `apps/web/src/route-tree.tsx`
- Modify: `apps/web/src/loading-boundaries.test.ts`
- Modify: `apps/web/src/routes/app/AppShell.tsx`
- Modify: `apps/web/src/routes/app/AppShell.test.tsx`
- Modify: `apps/web/src/routes/app/index.tsx`
- Modify: `apps/web/src/auth/AuthSurfaces.tsx`
- Modify: `apps/web/src/auth/AuthSurfaces.test.tsx`

- [ ] **Step 1: Update failing expectations first**

Edit `apps/web/src/routes/app/AppShell.test.tsx` so the first test expects Overview as the active item when `currentPath="/app/overview"`:

```tsx
function renderShell({
  currentPath = "/app/overview",
  onNavigate = vi.fn(),
}: {
  readonly currentPath?: string;
  readonly onNavigate?: (to: string) => void;
} = {}): void {
  render(
    <Screen mode="dark">
      <AppShell
        appEnv="local"
        currentPath={currentPath}
        currentUserInitials="RC"
        currentUserLabel="Riley Customer"
        currentUserMeta="Customer"
        onNavigate={onNavigate}
        searchResults={searchResults}
        showDemoAccess
        showLocalTools
      >
        <h1>Process overview</h1>
      </AppShell>
    </Screen>,
  );
}
```

Add assertions inside `renders product navigation with active state and a functional collapse control`:

```tsx
expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
expect(screen.getByRole("link", { name: "Shipments" })).toBeInTheDocument();
```

Add Overview to the `searchResults` fixture:

```ts
{
  category: "Route",
  description: "Review the full Shipment Pulse process.",
  id: "overview",
  label: "Process overview",
  to: "/app/overview",
},
```

Edit `apps/web/src/auth/AuthSurfaces.test.tsx` to expect overview redirects and copy:

```tsx
expect(
  screen.getByText("Sign in or create an account, then start with the process overview."),
).toBeInTheDocument();
expect(clerkProps.signIn).toEqual([
  expect.objectContaining({
    fallbackRedirectUrl: "/app/overview",
    forceRedirectUrl: "/app/overview",
    path: "/sign-in",
    routing: "path",
    signUpFallbackRedirectUrl: "/app/overview",
    signUpForceRedirectUrl: "/app/overview",
    signUpUrl: "/sign-up",
  }),
]);
```

Edit `apps/web/src/loading-boundaries.test.ts` to add:

```ts
vi.mock("./routes/app/overview.js", () => failIfLoaded("./routes/app/overview.js"));
```

- [ ] **Step 2: Run the focused tests to verify they fail**

Run:

```bash
pnpm vitest run \
  apps/web/src/routes/app/AppShell.test.tsx \
  apps/web/src/auth/AuthSurfaces.test.tsx \
  apps/web/src/loading-boundaries.test.ts
```

Expected: FAIL because Overview is not wired into shell/auth yet.

- [ ] **Step 3: Register the lazy overview route**

In `apps/web/src/route-tree.tsx`, add this route after `appIndexRoute`:

```tsx
const processOverviewRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "overview",
  component: lazyRouteComponent(() => import("./routes/app/overview.js"), "ProcessOverviewRoute"),
});
```

Add it to `appRoute.addChildren` immediately after `appIndexRoute`:

```tsx
appRoute.addChildren([
  appIndexRoute,
  processOverviewRoute,
  shipmentsIndexRoute,
  shipmentDetailRoute,
  adminOperationsRoute,
  adminShipmentDetailRoute,
  profileRoute,
  ...demoRoutes,
  ...localOnlyRoutes,
]),
```

- [ ] **Step 4: Add Overview to search and side navigation**

In `apps/web/src/routes/app/layout.tsx`, add Overview as the first item in `routes` inside `appSearchResults`:

```ts
{
  category: "Route",
  description: "See the full customer, dispatch, driver, backend, and telemetry workflow.",
  id: "route-overview",
  label: "Process overview",
  to: "/app/overview",
},
```

In `apps/web/src/routes/app/AppShell.tsx`, change the brand button to navigate to overview:

```tsx
onClick={() => {
  onNavigate("/app/overview");
}}
```

Add Overview as the first `baseItems` entry:

```tsx
navItem({
  currentPath,
  icon: "gauge",
  id: "overview",
  label: "Overview",
  onNavigate,
  to: "/app/overview",
}),
```

- [ ] **Step 5: Send `/app` and Clerk auth starts to overview**

Replace `apps/web/src/routes/app/index.tsx` with:

```tsx
import { Navigate } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function AppIndexRoute(): ReactNode {
  return <Navigate to="/app/overview" />;
}
```

In `apps/web/src/auth/AuthSurfaces.tsx`, set:

```ts
const demoStartPath = "/app/overview";
```

Change the sign-in copy to:

```tsx
<p>Sign in or create an account, then start with the process overview.</p>
```

Change the local sign-in and signed-in actions to overview:

```tsx
action={<RouteActionLink to="/app/overview">Continue to overview</RouteActionLink>}
```

- [ ] **Step 6: Run focused tests to verify they pass**

Run:

```bash
pnpm vitest run \
  apps/web/src/routes/app/AppShell.test.tsx \
  apps/web/src/auth/AuthSurfaces.test.tsx \
  apps/web/src/loading-boundaries.test.ts
```

Expected: PASS.

- [ ] **Step 7: Run route-tree typecheck**

Run:

```bash
pnpm typecheck
```

Expected: PASS with no route path or `Navigate` type errors.

- [ ] **Step 8: Commit Task 4**

```bash
git add \
  apps/web/src/route-tree.tsx \
  apps/web/src/loading-boundaries.test.ts \
  apps/web/src/routes/app/AppShell.tsx \
  apps/web/src/routes/app/AppShell.test.tsx \
  apps/web/src/routes/app/index.tsx \
  apps/web/src/auth/AuthSurfaces.tsx \
  apps/web/src/auth/AuthSurfaces.test.tsx
git commit -m "feat: wire process overview entry point"
```

## Task 5: Update Docs For The New Overview Surface

**Files:**

- Modify: `docs/FRONTEND.md`
- Modify: `docs/product-specs/shipment-pulse.md`
- Modify: `docs/TESTING.md`

- [ ] **Step 1: Update `docs/FRONTEND.md`**

Add a short subsection under `## Shipment Pulse Product Surface` after the route list:

```md
### Process Overview

`/app/overview` is the protected portfolio-reviewer first stop. It does not replace the four
primary shipment routes; it summarizes them through one live shipment scenario and links reviewers
into the customer portal, admin operations, selected shipment detail/console, docs, and local/test
telemetry.

The route uses `users.currentDemoAccess` to decide which shipment queries are safe to run. Admin
memberships can use `shipments.adminOperations`; customer memberships can use
`shipments.customerList`; locked surfaces render role-boundary proof points instead of querying or
displaying forbidden data. The page must not call local/test auth hooks directly.
```

- [ ] **Step 2: Update `docs/product-specs/shipment-pulse.md`**

Add this paragraph after `### Web App: Four Primary Pages` introductory text:

```md
The protected web app also includes `/app/overview`, a process overview for portfolio reviewers.
It is a guided first stop, not a fifth primary shipment workflow: it uses one live shipment to link
the customer, admin, driver, backend, map, and telemetry story at a glance.
```

- [ ] **Step 3: Update `docs/TESTING.md` only if route-specific commands are documented there**

Search first:

```bash
rg -n "route|web|vitest|focused" docs/TESTING.md
```

If `docs/TESTING.md` already has a web-focused test examples list, add:

```md
- `pnpm vitest run apps/web/src/features/process-overview apps/web/src/routes/app/overview.test.tsx`
  covers the process overview model, pure page, and route container.
```

If there is no focused test examples list, leave `docs/TESTING.md` unchanged.

- [ ] **Step 4: Run docs formatting**

Run:

```bash
pnpm prettier --check docs/FRONTEND.md docs/product-specs/shipment-pulse.md docs/TESTING.md
```

Expected: PASS. If `docs/TESTING.md` was unchanged, the command still passes.

- [ ] **Step 5: Commit Task 5**

```bash
git add docs/FRONTEND.md docs/product-specs/shipment-pulse.md docs/TESTING.md
git commit -m "docs: document process overview route"
```

## Task 6: Final Verification

**Files:**

- No new source files beyond prior tasks.

- [ ] **Step 1: Run focused overview tests**

Run:

```bash
pnpm vitest run \
  apps/web/src/features/process-overview \
  apps/web/src/routes/app/overview.test.tsx \
  apps/web/src/routes/app/AppShell.test.tsx \
  apps/web/src/auth/AuthSurfaces.test.tsx \
  apps/web/src/loading-boundaries.test.ts
```

Expected: PASS.

- [ ] **Step 2: Run the repository gate**

Run:

```bash
./scripts/verify
```

Expected: PASS with formatting, lint, typecheck, tests, source policy, mobile/parity checks, dependency checks, telemetry checks, and gitleaks.

- [ ] **Step 3: Inspect the final diff**

Run:

```bash
git status --short
git log --oneline -5
```

Expected: clean worktree except any intentionally uncommitted local artifacts. The task commits should be visible in the recent log.

- [ ] **Step 4: Stop the brainstorm companion if still running**

If the `/tmp/shipment-pulse-brainstorm-20260618-overview` server is still running, stop the Node process that serves it:

```bash
ps -ax -o pid,command | rg "shipment-pulse-brainstorm-20260618-overview|brainstorming/scripts/server.cjs"
kill <pid>
```

Expected: the companion server is no longer listening. Do not commit anything under `/tmp`.
