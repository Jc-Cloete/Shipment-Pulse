# Mobile Demo Readiness Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring Shipment Pulse mobile to an Android-first, demo-ready driver companion with credible native shell polish and repeatable Android/iOS simulator verification.

**Architecture:** Keep mobile thin over Convex: Expo Router route modules own queries, mutations, navigation, telemetry, and document-to-view-model mapping, while driver feature components own accessible native UI states and forms. Shared mobile primitives provide the visual system and a targeted theme bridge so the screens used in the driver demo honor light/dark mode consistently.

**Tech Stack:** Expo 56 development builds, React Native 0.85, Expo Router, Convex React, Clerk Expo, Jest Expo, Testing Library React Native, Maestro, strict TypeScript, `@starter/ui-mobile`, `@starter/tokens`, `@starter/telemetry`.

---

## File Structure

Create:

- `apps/mobile/src/features/driver/driver-summary.ts` - shared conversion, labels, tones, metrics, and telemetry snapshot helpers for driver list and home.
- `apps/mobile/src/features/driver/driver-summary.test.ts` - unit tests for summary conversion and metrics.
- `apps/mobile/src/features/driver/DriverHomeDashboard.tsx` - product home surface for driver work.
- `apps/mobile/src/features/driver/DriverHomeDashboard.test.tsx` - behavior tests for the home surface.

Modify:

- `apps/mobile/src/features/driver/driver-types.ts` - add action message and metric types when needed.
- `apps/mobile/src/features/driver/DriverShipmentList.tsx` - replace raw text list with shared native primitives.
- `apps/mobile/src/features/driver/DriverShipmentList.test.tsx` - assert metrics, shipment cards, retry, and open actions.
- `apps/mobile/src/features/driver/DriverShipmentDetail.tsx` - render success and error action messages distinctly.
- `apps/mobile/src/features/driver/DriverShipmentDetail.test.tsx` - assert action message tone and complete-state behavior.
- `apps/mobile/app/(app)/home.tsx` - query driver assignments and render the driver dashboard.
- `apps/mobile/app/(app)/driver/index.tsx` - import shared mapping and snapshot helpers.
- `apps/mobile/app/(app)/driver/[shipmentId].tsx` - pass structured action messages.
- `apps/mobile/app/(app)/_layout.tsx` - tighten route titles and bridge app theme into shared mobile UI.
- `apps/mobile/src/AppProviders.tsx` - wrap the app with the shared mobile UI theme provider.
- `packages/core/src/test-ids.ts` - add stable driver home/open-action test IDs.
- `packages/ui-mobile/src/primitives.tsx` - add `MobileThemeProvider`, `useMobileTheme`, and migrate driver-used primitives to the active theme.
- `packages/ui-mobile/src/primitives.test.tsx` - prove the native theme provider changes representative styles.
- `apps/mobile/maestro/android-driver-smoke.yaml` - keep text assertions aligned with the polished driver screens.
- `apps/mobile/maestro/ios-driver-smoke.yaml` - keep iOS smoke parity with Android.
- `docs/MOBILE.md` - document current native UX and simulator status.
- `docs/TESTING.md` - document mobile test and smoke commands.
- `docs/QUALITY.md` - document mobile visual QA expectations.
- `docs/FRONTEND.md` - document the mobile theme/UI primitive boundary.

## Task 1: Baseline Tooling And Current Mobile Evidence

**Files:**

- Read: `.mise.toml`
- Read: `package.json`
- Read: `apps/mobile/package.json`
- Read: `apps/mobile/maestro/android-driver-smoke.yaml`
- Read: `apps/mobile/maestro/ios-driver-smoke.yaml`

- [ ] **Step 1: Verify the mise toolchain**

Run:

```bash
mise exec -- node --version
mise exec -- pnpm --version
```

Expected:

```txt
v24.16.0
11.6.0
```

- [ ] **Step 2: Verify dependencies are installed**

Run:

```bash
test -x node_modules/.bin/jest && test -x node_modules/.bin/tsc && test -x node_modules/.bin/prettier
```

Expected: exit code `0`.

- [ ] **Step 3: Run current mobile tests before changing behavior**

Run:

```bash
mise exec -- pnpm --filter @starter/mobile test -- --runInBand
```

Expected: existing mobile Jest tests pass. If this fails, use `superpowers:systematic-debugging` and record the root cause before continuing.

- [ ] **Step 4: Run current mobile typecheck**

Run:

```bash
mise exec -- pnpm --filter @starter/mobile typecheck
```

Expected: exit code `0`.

## Task 2: Extract Driver Summary Helpers

**Files:**

- Create: `apps/mobile/src/features/driver/driver-summary.ts`
- Create: `apps/mobile/src/features/driver/driver-summary.test.ts`
- Modify: `apps/mobile/app/(app)/driver/index.tsx`

- [ ] **Step 1: Write the failing helper tests**

Create `apps/mobile/src/features/driver/driver-summary.test.ts`:

```typescript
import {
  createDriverShiftMetrics,
  driverSummaryToSnapshot,
  shipmentDocToDriverSummary,
} from "./driver-summary";

describe("driver summary helpers", () => {
  it("maps Convex shipment fields into the driver summary view model", () => {
    expect(shipmentDocToDriverSummary(sourceShipment)).toEqual({
      currentEta: Date.UTC(2026, 0, 15, 12),
      id: "shipment-1",
      laneLabel: "Cape Town Depot to Stellenbosch Store",
      nextStopLabel: "Stellenbosch Store",
      referenceCode: "SP-DEMO-1001",
      riskLevel: "medium",
      status: "in_transit",
    });
  });

  it("derives driver shift metrics for the home and today list surfaces", () => {
    const metrics = createDriverShiftMetrics([
      shipmentDocToDriverSummary(sourceShipment),
      {
        currentEta: Date.UTC(2026, 0, 15, 16),
        id: "shipment-2",
        laneLabel: "Cape Town Depot to Paarl DC",
        nextStopLabel: "Paarl DC",
        referenceCode: "SP-DEMO-1002",
        riskLevel: "high",
        status: "exception",
      },
      {
        currentEta: Date.UTC(2026, 0, 15, 9),
        id: "shipment-3",
        laneLabel: "Cape Town Depot to Sea Point",
        nextStopLabel: "Sea Point",
        referenceCode: "SP-DEMO-1003",
        riskLevel: "low",
        status: "delivered",
      },
    ]);

    expect(metrics).toEqual({
      assigned: 3,
      atRisk: 2,
      delivered: 1,
      inTransit: 1,
      nextStopLabel: "Stellenbosch Store",
    });
  });

  it("builds safe shipment snapshots without raw addresses or notes", () => {
    const snapshot = driverSummaryToSnapshot(shipmentDocToDriverSummary(sourceShipment));

    expect(snapshot).toMatchObject({
      checkpointCount: 0,
      exceptionCount: 0,
      referenceCode: "SP-DEMO-1001",
      riskLevel: "medium",
      routeCheckpointCount: 0,
      shipmentId: "shipment-1",
      status: "in_transit",
    });
  });
});

const sourceShipment = {
  _id: "shipment-1",
  currentEta: Date.UTC(2026, 0, 15, 12),
  destinationName: "Stellenbosch Store",
  laneLabel: "Cape Town Depot to Stellenbosch Store",
  referenceCode: "SP-DEMO-1001",
  riskLevel: "medium",
  status: "in_transit",
} as const;
```

- [ ] **Step 2: Run the helper tests and verify RED**

Run:

```bash
mise exec -- pnpm --filter @starter/mobile test -- --runInBand src/features/driver/driver-summary.test.ts
```

Expected: fail because `./driver-summary` does not exist.

- [ ] **Step 3: Implement the shared driver summary helpers**

Create `apps/mobile/src/features/driver/driver-summary.ts`:

```typescript
import { createShipmentStateSnapshot } from "@starter/telemetry";
import type { ShipmentRiskLevel, ShipmentStatus } from "@starter/domain";
import type { DriverShipmentSummary } from "./driver-types";

export type DriverVisualTone = "danger" | "info" | "neutral" | "primary" | "success" | "warning";

export type DriverShipmentSource = {
  readonly _id: string;
  readonly currentEta: number;
  readonly destinationName: string;
  readonly laneLabel: string;
  readonly referenceCode: string;
  readonly riskLevel: ShipmentRiskLevel;
  readonly status: ShipmentStatus;
};

export type DriverShiftMetrics = {
  readonly assigned: number;
  readonly atRisk: number;
  readonly delivered: number;
  readonly inTransit: number;
  readonly nextStopLabel: string;
};

export function shipmentDocToDriverSummary(shipment: DriverShipmentSource): DriverShipmentSummary {
  return {
    currentEta: shipment.currentEta,
    id: shipment._id,
    laneLabel: shipment.laneLabel,
    nextStopLabel: shipment.destinationName,
    referenceCode: shipment.referenceCode,
    riskLevel: shipment.riskLevel,
    status: shipment.status,
  };
}

export function createDriverShiftMetrics(
  shipments: readonly DriverShipmentSummary[],
): DriverShiftMetrics {
  const firstOpenShipment = shipments.find((shipment) => shipment.status !== "delivered");

  return {
    assigned: shipments.length,
    atRisk: shipments.filter(isDriverShipmentAtRisk).length,
    delivered: shipments.filter((shipment) => shipment.status === "delivered").length,
    inTransit: shipments.filter((shipment) => shipment.status === "in_transit").length,
    nextStopLabel: firstOpenShipment?.nextStopLabel ?? "No active stop",
  };
}

export function driverSummaryToSnapshot(
  shipment: DriverShipmentSummary,
): ReturnType<typeof createShipmentStateSnapshot> {
  return createShipmentStateSnapshot({
    checkpointCount: 0,
    exceptionCount: shipment.status === "exception" ? 1 : 0,
    referenceCode: shipment.referenceCode,
    riskLevel: shipment.riskLevel,
    routeCheckpointCount: 0,
    shipmentId: shipment.id,
    status: shipment.status,
  });
}

export function formatDriverLabel(value: string): string {
  return value
    .split("_")
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}

export function shipmentStatusTone(status: ShipmentStatus): DriverVisualTone {
  if (status === "delivered") {
    return "success";
  }
  if (status === "exception" || status === "delayed") {
    return "danger";
  }
  if (status === "in_transit" || status === "assigned") {
    return "primary";
  }
  if (status === "booked") {
    return "info";
  }
  return "neutral";
}

export function shipmentRiskTone(riskLevel: ShipmentRiskLevel): DriverVisualTone {
  if (riskLevel === "high") {
    return "danger";
  }
  if (riskLevel === "medium") {
    return "warning";
  }
  if (riskLevel === "low") {
    return "success";
  }
  return "neutral";
}

function isDriverShipmentAtRisk(shipment: DriverShipmentSummary): boolean {
  return (
    shipment.riskLevel === "medium" ||
    shipment.riskLevel === "high" ||
    shipment.status === "delayed" ||
    shipment.status === "exception"
  );
}
```

- [ ] **Step 4: Update the driver index route to use shared helpers**

In `apps/mobile/app/(app)/driver/index.tsx`, replace the local `shipmentDocToDriverSummary` and `driverSummaryToSnapshot` functions with imports:

```typescript
import {
  driverSummaryToSnapshot,
  shipmentDocToDriverSummary,
} from "../../../src/features/driver/driver-summary";
```

Keep the existing `useQuery`, telemetry, `DriverShipmentList`, and navigation behavior unchanged.

- [ ] **Step 5: Run helper and driver list tests**

Run:

```bash
mise exec -- pnpm --filter @starter/mobile test -- --runInBand src/features/driver/driver-summary.test.ts src/features/driver/DriverShipmentList.test.tsx
```

Expected: both suites pass.

- [ ] **Step 6: Commit the helper extraction**

Run:

```bash
git add apps/mobile/src/features/driver/driver-summary.ts apps/mobile/src/features/driver/driver-summary.test.ts 'apps/mobile/app/(app)/driver/index.tsx'
git commit -m "refactor: share mobile driver summary helpers"
```

## Task 3: Upgrade The Driver Today List

**Files:**

- Modify: `apps/mobile/src/features/driver/DriverShipmentList.test.tsx`
- Modify: `apps/mobile/src/features/driver/DriverShipmentList.tsx`
- Modify: `packages/core/src/test-ids.ts`

- [ ] **Step 1: Add stable open-action test IDs**

Modify `packages/core/src/test-ids.ts` driver IDs:

```typescript
  driver: {
    completeCheckpointButton: "driver.completeCheckpointButton",
    homeDashboard: "driver.homeDashboard",
    openDriverWorkButton: "driver.openDriverWorkButton",
    openShipmentButton: "driver.openShipmentButton",
    podRecipientInput: "driver.podRecipientInput",
    reportIssueButton: "driver.reportIssueButton",
    submitPodButton: "driver.submitPodButton",
    todayList: "driver.todayList",
  },
```

- [ ] **Step 2: Write the failing list behavior test**

Replace the populated-state assertions in `apps/mobile/src/features/driver/DriverShipmentList.test.tsx` with assertions for the polished surface:

```typescript
await loading.rerender(
  <DriverShipmentList
    onOpenShipment={onOpenShipment}
    shipments={[driverShipment, highRiskShipment]}
    state="ready"
  />,
);

expect(loading.getByTestId(testIds.driver.todayList)).toBeTruthy();
expect(loading.getByText("Today's driver work")).toBeTruthy();
expect(loading.getByText("Assigned")).toBeTruthy();
expect(loading.getByText("2")).toBeTruthy();
expect(loading.getByText("At risk")).toBeTruthy();
expect(loading.getByText("1")).toBeTruthy();
expect(loading.getByText("SP-DRIVER-1")).toBeTruthy();
expect(loading.getByText("Next stop: Stellenbosch Store")).toBeTruthy();
expect(loading.getByRole("button", { name: "Open SP-DRIVER-1" })).toBeTruthy();
```

Add the retry assertion to the error-state block:

```typescript
const onRetry = jest.fn();
await loading.rerender(
  <DriverShipmentList
    onOpenShipment={onOpenShipment}
    onRetry={onRetry}
    shipments={[]}
    state="error"
  />,
);
await act(async () => {
  await fireEvent.press(loading.getByRole("button", { name: "Retry driver shipments" }));
});
expect(onRetry).toHaveBeenCalledTimes(1);
```

Add this fixture below `driverShipment`:

```typescript
const highRiskShipment: DriverShipmentSummary = {
  currentEta: Date.UTC(2026, 0, 15, 16),
  id: "shipment-driver-2",
  laneLabel: "Cape Town Depot to Paarl DC",
  nextStopLabel: "Paarl DC",
  referenceCode: "SP-DRIVER-2",
  riskLevel: "high",
  status: "exception",
};
```

- [ ] **Step 3: Run the list tests and verify RED**

Run:

```bash
mise exec -- pnpm --filter @starter/mobile test -- --runInBand src/features/driver/DriverShipmentList.test.tsx
```

Expected: fail because the current list does not render metrics, retry, or open action buttons.

- [ ] **Step 4: Implement the polished driver list**

Replace `apps/mobile/src/features/driver/DriverShipmentList.tsx` with a component that uses shared primitives:

```typescript
import { formatDateTime, testIds } from "@starter/core";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  HeroHeader,
  LoadingState,
  MetricCard,
  MetricStrip,
  Panel,
  RecordList,
  SectionHeader,
  Stack,
  StatusDot,
} from "@starter/ui-mobile";
import type { ReactNode } from "react";
import {
  createDriverShiftMetrics,
  formatDriverLabel,
  shipmentRiskTone,
  shipmentStatusTone,
} from "./driver-summary";
import type { DriverShipmentState, DriverShipmentSummary } from "./driver-types";

export type DriverShipmentListProps = {
  readonly onOpenShipment: (shipmentId: DriverShipmentSummary["id"]) => void;
  readonly onRetry?: (() => void) | undefined;
  readonly shipments: readonly DriverShipmentSummary[];
  readonly state: DriverShipmentState;
};

export function DriverShipmentList({
  onOpenShipment,
  onRetry,
  shipments,
  state,
}: DriverShipmentListProps): ReactNode {
  if (state === "loading") {
    return (
      <LoadingState title="Loading driver shipments" description="Fetching today's assignments." />
    );
  }

  if (state === "error") {
    return (
      <ErrorState
        action={
          onRetry === undefined ? undefined : (
            <Button accessibilityLabel="Retry driver shipments" onPress={onRetry} variant="secondary">
              Retry
            </Button>
          )
        }
        title="Driver shipments unavailable"
        description="The assigned shipment list could not be loaded."
      />
    );
  }

  if (state === "empty") {
    return (
      <EmptyState
        title="No assigned shipments"
        description="No driver shipments are assigned for today."
      />
    );
  }

  const metrics = createDriverShiftMetrics(shipments);

  return (
    <Stack gap="lg">
      <HeroHeader
        badges={<Badge tone="primary">{shipments.length} assigned</Badge>}
        eyebrow="Driver work"
        subtitle={`Next stop: ${metrics.nextStopLabel}`}
        title="Today's driver work"
        variant="mobile"
      />
      <MetricStrip accessibilityLabel="Driver shift metrics">
        <MetricCard label="Assigned" tone="primary" value={String(metrics.assigned)} />
        <MetricCard label="In transit" tone="info" value={String(metrics.inTransit)} />
        <MetricCard label="At risk" tone="danger" value={String(metrics.atRisk)} />
        <MetricCard label="Delivered" tone="success" value={String(metrics.delivered)} />
      </MetricStrip>
      <Panel
        header={<SectionHeader badge={<Badge>{shipments.length}</Badge>} title="Assigned shipments" />}
        testID={testIds.driver.todayList}
        variant="raised"
      >
        <RecordList
          accessibilityLabel="Driver shipment cards"
          items={shipments.map((shipment) => ({
            action: (
              <Button
                accessibilityLabel={`Open ${shipment.referenceCode}`}
                onPress={() => {
                  onOpenShipment(shipment.id);
                }}
                size="sm"
                testID={testIds.driver.openShipmentButton}
                variant="secondary"
              >
                Open
              </Button>
            ),
            id: shipment.id,
            meta: `Next stop: ${shipment.nextStopLabel} · ETA ${formatDateTime(shipment.currentEta)}`,
            status: (
              <StatusDot
                label={`${formatDriverLabel(shipment.status)} / Risk ${formatDriverLabel(
                  shipment.riskLevel,
                )}`}
                tone={
                  shipment.status === "exception" || shipment.status === "delayed"
                    ? shipmentStatusTone(shipment.status)
                    : shipmentRiskTone(shipment.riskLevel)
                }
              />
            ),
            title: shipment.referenceCode,
          }))}
          label="Driver shipment cards"
        />
      </Panel>
    </Stack>
  );
}
```

- [ ] **Step 5: Run list tests and typecheck**

Run:

```bash
mise exec -- pnpm --filter @starter/mobile test -- --runInBand src/features/driver/DriverShipmentList.test.tsx
mise exec -- pnpm --filter @starter/mobile typecheck
```

Expected: both commands exit `0`.

- [ ] **Step 6: Commit the driver list uplift**

Run:

```bash
git add packages/core/src/test-ids.ts apps/mobile/src/features/driver/DriverShipmentList.tsx apps/mobile/src/features/driver/DriverShipmentList.test.tsx
git commit -m "feat: polish mobile driver work list"
```

## Task 4: Add A Driver-Ready Home Dashboard

**Files:**

- Create: `apps/mobile/src/features/driver/DriverHomeDashboard.tsx`
- Create: `apps/mobile/src/features/driver/DriverHomeDashboard.test.tsx`
- Modify: `apps/mobile/app/(app)/home.tsx`

- [ ] **Step 1: Write the failing home dashboard test**

Create `apps/mobile/src/features/driver/DriverHomeDashboard.test.tsx`:

```typescript
import { act, fireEvent, render } from "@testing-library/react-native";
import { testIds } from "@starter/core";
import { DriverHomeDashboard } from "./DriverHomeDashboard";
import type { DriverShipmentSummary } from "./driver-types";

describe("DriverHomeDashboard", () => {
  it("renders the driver command surface and opens driver work", async () => {
    const onOpenDriverWork = jest.fn();
    const { getByRole, getByTestId, getByText } = await render(
      <DriverHomeDashboard
        onOpenDriverWork={onOpenDriverWork}
        shipments={[driverShipment]}
        state="ready"
      />,
    );

    expect(getByTestId(testIds.driver.homeDashboard)).toBeTruthy();
    expect(getByText("Shipment Pulse Driver")).toBeTruthy();
    expect(getByText("Next stop: Stellenbosch Store")).toBeTruthy();
    expect(getByText("Assigned")).toBeTruthy();

    await act(async () => {
      await fireEvent.press(getByRole("button", { name: "Open driver work" }));
    });

    expect(onOpenDriverWork).toHaveBeenCalledTimes(1);
  });
});

const driverShipment: DriverShipmentSummary = {
  currentEta: Date.UTC(2026, 0, 15, 12),
  id: "shipment-driver-1",
  laneLabel: "Cape Town Depot to Stellenbosch Store",
  nextStopLabel: "Stellenbosch Store",
  referenceCode: "SP-DRIVER-1",
  riskLevel: "low",
  status: "in_transit",
};
```

- [ ] **Step 2: Run the home dashboard test and verify RED**

Run:

```bash
mise exec -- pnpm --filter @starter/mobile test -- --runInBand src/features/driver/DriverHomeDashboard.test.tsx
```

Expected: fail because `DriverHomeDashboard` does not exist.

- [ ] **Step 3: Implement the driver home dashboard component**

Create `apps/mobile/src/features/driver/DriverHomeDashboard.tsx`:

```typescript
import { testIds } from "@starter/core";
import {
  ActionCard,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  HeroHeader,
  LoadingState,
  MetricCard,
  MetricStrip,
  Panel,
  RecordList,
  SectionHeader,
  Stack,
} from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { createDriverShiftMetrics } from "./driver-summary";
import type { DriverShipmentState, DriverShipmentSummary } from "./driver-types";

export type DriverHomeDashboardProps = {
  readonly onOpenDriverWork: () => void;
  readonly onRetry?: (() => void) | undefined;
  readonly shipments: readonly DriverShipmentSummary[];
  readonly state: DriverShipmentState;
};

export function DriverHomeDashboard({
  onOpenDriverWork,
  onRetry,
  shipments,
  state,
}: DriverHomeDashboardProps): ReactNode {
  if (state === "loading") {
    return <LoadingState title="Preparing driver work" description="Loading assigned shipments." />;
  }

  if (state === "error") {
    return (
      <ErrorState
        action={
          onRetry === undefined ? undefined : (
            <Button accessibilityLabel="Retry driver home" onPress={onRetry} variant="secondary">
              Retry
            </Button>
          )
        }
        title="Driver home unavailable"
        description="The mobile driver summary could not be loaded."
      />
    );
  }

  const metrics = createDriverShiftMetrics(shipments);

  if (state === "empty") {
    return (
      <Stack gap="lg">
        <HeroHeader
          eyebrow="Shipment Pulse"
          subtitle="No assigned field work is waiting for this driver account."
          title="Shipment Pulse Driver"
          variant="mobile"
        />
        <EmptyState
          action={
            <Button
              accessibilityLabel="Open driver work"
              onPress={onOpenDriverWork}
              testID={testIds.driver.openDriverWorkButton}
              variant="secondary"
            >
              Open driver work
            </Button>
          }
          title="No assigned shipments"
          description="Driver work will appear here when dispatch assigns a shipment."
        />
      </Stack>
    );
  }

  return (
    <Stack gap="lg">
      <HeroHeader
        badges={<Badge tone="success">Live Convex driver state</Badge>}
        eyebrow="Shipment Pulse"
        subtitle={`Next stop: ${metrics.nextStopLabel}`}
        testID={testIds.driver.homeDashboard}
        title="Shipment Pulse Driver"
        variant="mobile"
      />
      <ActionCard
        action={
          <Button
            accessibilityLabel="Open driver work"
            onPress={onOpenDriverWork}
            testID={testIds.driver.openDriverWorkButton}
          >
            Open driver work
          </Button>
        }
        description="Assigned shipments, checkpoint updates, issue reports, and proof of delivery."
        icon="route"
        meta={`${metrics.assigned} assigned today`}
        title="Driver companion"
        tone="primary"
        variant="workflow"
      />
      <MetricStrip accessibilityLabel="Driver home metrics">
        <MetricCard label="Assigned" tone="primary" value={String(metrics.assigned)} />
        <MetricCard label="In transit" tone="info" value={String(metrics.inTransit)} />
        <MetricCard label="At risk" tone="danger" value={String(metrics.atRisk)} />
        <MetricCard label="Delivered" tone="success" value={String(metrics.delivered)} />
      </MetricStrip>
      <Panel header={<SectionHeader title="Operational proof" />} variant="raised">
        <RecordList
          items={[
            {
              id: "checkpoint",
              meta: "Complete route stops from the field app.",
              title: "Checkpoint updates",
            },
            {
              id: "issue",
              meta: "Report safe exception notes to dispatch.",
              title: "Issue reports",
            },
            {
              id: "pod",
              meta: "Capture recipient and signature-on-file confirmation.",
              title: "Proof of delivery",
            },
          ]}
          label="Driver workflow proof"
        />
      </Panel>
    </Stack>
  );
}
```

- [ ] **Step 4: Wire the home route to live driver data**

Replace `apps/mobile/app/(app)/home.tsx` with:

```typescript
import { Container, Screen } from "@starter/ui-mobile";
import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { useMemo, type ReactNode } from "react";
import { mobileApi } from "../../src/convex/api";
import { DriverHomeDashboard } from "../../src/features/driver/DriverHomeDashboard";
import { shipmentDocToDriverSummary } from "../../src/features/driver/driver-summary";
import { useTheme } from "../../src/theme/ThemeProvider";

export default function HomeRoute(): ReactNode {
  const router = useRouter();
  const { resolvedMode } = useTheme();
  const result = useQuery(mobileApi.shipments.driverToday, {});
  const shipments = useMemo(() => {
    return result?.shipments.map(shipmentDocToDriverSummary) ?? [];
  }, [result?.shipments]);
  const state = result === undefined ? "loading" : shipments.length === 0 ? "empty" : "ready";

  return (
    <Screen mode={resolvedMode}>
      <Container>
        <DriverHomeDashboard
          onOpenDriverWork={() => {
            router.push("/(app)/driver");
          }}
          shipments={shipments}
          state={state}
        />
      </Container>
    </Screen>
  );
}
```

- [ ] **Step 5: Run dashboard and route-adjacent tests**

Run:

```bash
mise exec -- pnpm --filter @starter/mobile test -- --runInBand src/features/driver/DriverHomeDashboard.test.tsx src/features/driver/DriverShipmentList.test.tsx
mise exec -- pnpm --filter @starter/mobile typecheck
```

Expected: both commands exit `0`.

- [ ] **Step 6: Commit the home dashboard**

Run:

```bash
git add apps/mobile/src/features/driver/DriverHomeDashboard.tsx apps/mobile/src/features/driver/DriverHomeDashboard.test.tsx 'apps/mobile/app/(app)/home.tsx'
git commit -m "feat: add mobile driver home dashboard"
```

## Task 5: Distinguish Driver Detail Action Outcomes

**Files:**

- Modify: `apps/mobile/src/features/driver/driver-types.ts`
- Modify: `apps/mobile/src/features/driver/DriverShipmentDetail.test.tsx`
- Modify: `apps/mobile/src/features/driver/DriverShipmentDetail.tsx`
- Modify: `apps/mobile/app/(app)/driver/[shipmentId].tsx`

- [ ] **Step 1: Add a structured action message type**

In `apps/mobile/src/features/driver/driver-types.ts`, add:

```typescript
export type DriverActionMessage = {
  readonly text: string;
  readonly tone: "danger" | "success";
};
```

- [ ] **Step 2: Write the failing detail message tests**

In `apps/mobile/src/features/driver/DriverShipmentDetail.test.tsx`, change the pending/success rerender to pass a structured message:

```typescript
await rerender(
  <DriverShipmentDetail
    {...props}
    actionMessage={{ text: "Checkpoint completed.", tone: "success" }}
    detail={shipmentDetail}
    pendingAction="checkpoint"
    state="ready"
  />,
);
expect(getByText("Checkpoint completed.")).toBeTruthy();
expect(getByText("Checkpoint completed.").props["accessibilityRole"]).toBeUndefined();
```

Add an error message assertion:

```typescript
await rerender(
  <DriverShipmentDetail
    {...props}
    actionMessage={{ text: "Shipment is no longer assigned.", tone: "danger" }}
    detail={shipmentDetail}
    state="ready"
  />,
);
expect(getByText("Shipment is no longer assigned.").props["accessibilityRole"]).toBe("alert");
```

- [ ] **Step 3: Run the detail tests and verify RED**

Run:

```bash
mise exec -- pnpm --filter @starter/mobile test -- --runInBand src/features/driver/DriverShipmentDetail.test.tsx
```

Expected: fail because `actionMessage` is currently a string.

- [ ] **Step 4: Update the detail component to render structured messages**

In `apps/mobile/src/features/driver/DriverShipmentDetail.tsx`:

```typescript
import type {
  DriverActionMessage,
  DriverCheckpoint,
  DriverPendingAction,
  DriverShipmentDetailView,
  DriverShipmentState,
  IssueReportValues,
  ProofOfDeliveryValues,
} from "./driver-types";
```

Change the prop type:

```typescript
  readonly actionMessage?: DriverActionMessage | undefined;
```

Replace the current message badge with:

```typescript
      {actionMessage === undefined ? null : (
        <Panel
          state={actionMessage.tone === "danger" ? "error" : "success"}
          stateMessage={actionMessage.text}
          variant="raised"
        >
          <Badge tone={actionMessage.tone}>{actionMessage.tone === "danger" ? "Action blocked" : "Action saved"}</Badge>
        </Panel>
      )}
```

- [ ] **Step 5: Update the route to set success and error tones**

In `apps/mobile/app/(app)/driver/[shipmentId].tsx`, import `DriverActionMessage` and update state:

```typescript
const [actionMessage, setActionMessage] = useState<DriverActionMessage>();
```

Update success calls:

```typescript
setActionMessage({ text: "Checkpoint completed.", tone: "success" });
setActionMessage({ text: "Issue reported.", tone: "success" });
setActionMessage({ text: "Proof submitted.", tone: "success" });
```

Update the catch block:

```typescript
setActionMessage({ text: toSafeErrorMessage(error), tone: "danger" });
```

- [ ] **Step 6: Run detail tests and typecheck**

Run:

```bash
mise exec -- pnpm --filter @starter/mobile test -- --runInBand src/features/driver/DriverShipmentDetail.test.tsx
mise exec -- pnpm --filter @starter/mobile typecheck
```

Expected: both commands exit `0`.

- [ ] **Step 7: Commit detail outcome messaging**

Run:

```bash
git add apps/mobile/src/features/driver/driver-types.ts apps/mobile/src/features/driver/DriverShipmentDetail.tsx apps/mobile/src/features/driver/DriverShipmentDetail.test.tsx 'apps/mobile/app/(app)/driver/[shipmentId].tsx'
git commit -m "feat: clarify mobile driver action outcomes"
```

## Task 6: Bridge Native Theme And Tighten Shell Polish

**Files:**

- Modify: `packages/ui-mobile/src/primitives.test.tsx`
- Modify: `packages/ui-mobile/src/primitives.tsx`
- Modify: `apps/mobile/src/AppProviders.tsx`
- Modify: `apps/mobile/app/(app)/_layout.tsx`

- [ ] **Step 1: Write failing theme-provider tests**

In `packages/ui-mobile/src/primitives.test.tsx`, add this test near the existing theme tests:

```typescript
it("applies the shared mobile theme provider to representative primitives", async () => {
  const { getByText } = await render(
    <MobileThemeProvider mode="dark">
      <Button>Open driver work</Button>
      <Badge tone="primary">Live</Badge>
      <Panel>
        <Text>Panel content</Text>
      </Panel>
    </MobileThemeProvider>,
  );

  expect(getByText("Open driver work").props.style).toEqual(
    expect.arrayContaining([expect.objectContaining({ color: darkMobileTheme.color.primaryText })]),
  );
  expect(getByText("Live").props.style).toEqual(
    expect.arrayContaining([expect.objectContaining({ color: darkMobileTheme.color.primary })]),
  );
  expect(getByText("Panel content")).toBeTruthy();
});
```

Add imports:

```typescript
import { Text } from "react-native";
import { MobileThemeProvider } from "./index";
```

- [ ] **Step 2: Run the UI mobile test and verify RED**

Run:

```bash
mise exec -- pnpm --filter @starter/ui-mobile test -- --runInBand src/primitives.test.tsx
```

Expected: fail because `MobileThemeProvider` is not exported.

- [ ] **Step 3: Add the shared mobile UI theme provider**

In `packages/ui-mobile/src/primitives.tsx`, change the React import:

```typescript
import {
  createContext,
  isValidElement,
  useContext,
  type ReactElement,
  type ReactNode,
} from "react";
```

Add after `export const darkMobileTheme = darkTheme;`:

```typescript
const MobileThemeContext = createContext<SemanticTheme>(lightMobileTheme);

export type MobileThemeProviderProps = {
  readonly children: ReactNode;
  readonly mode?: Exclude<ThemeMode, "system"> | undefined;
};

export function MobileThemeProvider({
  children,
  mode = "light",
}: MobileThemeProviderProps): ReactNode {
  const theme = mode === "dark" ? darkMobileTheme : lightMobileTheme;
  return <MobileThemeContext.Provider value={theme}>{children}</MobileThemeContext.Provider>;
}

export function useMobileTheme(): SemanticTheme {
  return useContext(MobileThemeContext);
}
```

- [ ] **Step 4: Migrate representative driver-used primitives to the active theme**

In these component functions, replace local `lightMobileTheme` color decisions with `const theme = useMobileTheme();` and use that `theme` in inline style calculations:

```txt
Button
IconButton
TextInput
TextArea
SelectField
ThemeControl
Panel
HeroHeader
ActionCard
RouteMapFrame
MapMarker
MapLegend
MapControls
Badge
StatusDot
MetricCard
RecordList
WorkflowList
```

Use this concrete replacement pattern:

```typescript
const theme = useMobileTheme();
```

Then replace calls like:

```typescript
buttonTextColor(lightMobileTheme, variant, tone);
toneColor(lightMobileTheme, tone);
toneTextColor(lightMobileTheme, tone);
```

with:

```typescript
buttonTextColor(theme, variant, tone);
toneColor(theme, tone);
toneTextColor(theme, tone);
```

For container surfaces that are visually obvious on the driver path, append an inline theme override after the static style:

```typescript
{ backgroundColor: theme.color.surfacePanel, borderColor: theme.color.borderSubtle }
```

For text that is visually obvious on the driver path, append:

```typescript
{
  color: theme.color.text;
}
```

- [ ] **Step 5: Bridge app theme into shared mobile UI**

In `apps/mobile/src/AppProviders.tsx`, import `MobileThemeProvider`:

```typescript
import { MobileThemeProvider } from "@starter/ui-mobile";
```

Add this bridge component:

```typescript
function MobileUiThemeBridge({ children }: { readonly children: ReactNode }): ReactNode {
  const { resolvedMode } = useTheme();
  return <MobileThemeProvider mode={resolvedMode}>{children}</MobileThemeProvider>;
}
```

Wrap the provider tree inside `ThemeProvider`:

```typescript
export function AppProviders({ children }: { readonly children: ReactNode }): ReactNode {
  return (
    <ThemeProvider>
      <MobileUiThemeBridge>
        <MobileTelemetryProvider>
          {mobileConfig.appEnv === "local" || mobileConfig.appEnv === "test" ? (
            <LocalAuthProvider>
              <AppConvexProvider>{children}</AppConvexProvider>
            </LocalAuthProvider>
          ) : (
            <ClerkProvider
              publishableKey={mobileConfig.clerkPublishableKey ?? ""}
              tokenCache={createClerkTokenCache()}
            >
              <AppConvexProvider>{children}</AppConvexProvider>
            </ClerkProvider>
          )}
        </MobileTelemetryProvider>
      </MobileUiThemeBridge>
    </ThemeProvider>
  );
}
```

- [ ] **Step 6: Tighten the native tab titles**

In `apps/mobile/app/(app)/_layout.tsx`, set driver-focused titles:

```typescript
title: "Driver work";
```

for `driver/index`, and:

```typescript
title: "Shipment";
```

for `driver/[shipmentId]`. Keep Home, Profile, and conditional Demo tabs.

- [ ] **Step 7: Run UI and mobile checks**

Run:

```bash
mise exec -- pnpm --filter @starter/ui-mobile test -- --runInBand src/primitives.test.tsx
mise exec -- pnpm --filter @starter/mobile test -- --runInBand
mise exec -- pnpm --filter @starter/mobile typecheck
```

Expected: all commands exit `0`.

- [ ] **Step 8: Commit theme and shell polish**

Run:

```bash
git add packages/ui-mobile/src/primitives.tsx packages/ui-mobile/src/primitives.test.tsx apps/mobile/src/AppProviders.tsx 'apps/mobile/app/(app)/_layout.tsx'
git commit -m "feat: align mobile shell with native theme"
```

## Task 7: Update Mobile Smokes And Documentation

**Files:**

- Modify: `apps/mobile/maestro/android-driver-smoke.yaml`
- Modify: `apps/mobile/maestro/ios-driver-smoke.yaml`
- Modify: `docs/MOBILE.md`
- Modify: `docs/TESTING.md`
- Modify: `docs/QUALITY.md`
- Modify: `docs/FRONTEND.md`

- [ ] **Step 1: Update smoke assertions to match polished driver screens**

In both Maestro files, replace the home text assertion:

```yaml
- extendedWaitUntil:
    visible: "Driver assignments, checkpoint updates, issue reports, and proof of delivery."
```

with:

```yaml
- extendedWaitUntil:
    visible: "Shipment Pulse Driver"
```

Replace the detail assertion:

```yaml
- assertVisible: "Next action:"
```

with:

```yaml
- assertVisible: "Next action"
```

- [ ] **Step 2: Update mobile docs**

In `docs/MOBILE.md`, update the driver companion section with these facts:

```markdown
The native home screen now opens as a driver command surface. It shows live driver assignment metrics from `shipments.driverToday`, links directly into Driver work, and keeps customer/admin mobile workflows out of scope.

The Driver tab renders today's assignments as operational native cards with shift metrics, next-stop context, ETA, risk/status signals, and explicit open actions. The detail screen remains the mutation surface for checkpoint completion, issue reporting, and proof-of-delivery submission.
```

- [ ] **Step 3: Update testing docs**

In `docs/TESTING.md`, add the mobile verification commands:

````markdown
Mobile focused verification:

```bash
mise exec -- pnpm --filter @starter/mobile test -- --runInBand
mise exec -- pnpm --filter @starter/mobile typecheck
mise exec -- pnpm --filter @starter/ui-mobile test -- --runInBand src/primitives.test.tsx
pnpm test:e2e:mobile:android
pnpm test:e2e:mobile:ios
```

Android is the primary demo target. The local AVD used during development is `agent-starter-api36`. iOS simulator smoke testing should use an available iPhone simulator after the development build is installed.
````

- [ ] **Step 4: Update quality docs**

In `docs/QUALITY.md`, add:

```markdown
Mobile visual QA must cover Android first: home dashboard, Driver work list, shipment detail, issue reporting, proof of delivery, profile diagnostics, access-denied recovery, loading, empty, error, pending, success, and safe error states. The same driver path should be spot-checked on iOS simulator for layout and smoke parity.
```

- [ ] **Step 5: Update frontend docs**

In `docs/FRONTEND.md`, add:

```markdown
`@starter/ui-mobile` exposes a mobile theme provider that receives the resolved app theme from the Expo app provider. Driver workflow primitives should use the active semantic theme instead of reading only the light token object, so the native theme control remains truthful on the demo path.
```

- [ ] **Step 6: Run docs formatting and focused tests**

Run:

```bash
mise exec -- pnpm exec prettier --check docs/MOBILE.md docs/TESTING.md docs/QUALITY.md docs/FRONTEND.md apps/mobile/maestro/android-driver-smoke.yaml apps/mobile/maestro/ios-driver-smoke.yaml
mise exec -- pnpm --filter @starter/mobile test -- --runInBand
```

Expected: both commands exit `0`.

- [ ] **Step 7: Commit docs and smoke updates**

Run:

```bash
git add apps/mobile/maestro/android-driver-smoke.yaml apps/mobile/maestro/ios-driver-smoke.yaml docs/MOBILE.md docs/TESTING.md docs/QUALITY.md docs/FRONTEND.md
git commit -m "docs: document mobile demo verification"
```

## Task 8: Final Verification And Simulator Evidence

**Files:**

- Read: `scripts/verify`
- Read: `scripts/maestro-mobile`
- Modify only if simulator execution reveals a documented, reproducible tooling bug.

- [ ] **Step 1: Run the full repo gate**

Run:

```bash
mise exec -- ./scripts/verify
```

Expected: exit code `0`.

- [ ] **Step 2: Boot or reuse the Android AVD**

Run:

```bash
emulator -list-avds
adb devices
```

Expected: `agent-starter-api36` is listed. If no Android device is booted, start the AVD from Android Studio or:

```bash
emulator -avd agent-starter-api36
```

Wait until `adb devices` shows a device in the `device` state.

- [ ] **Step 3: Install or refresh the Android development build when needed**

Run:

```bash
mise exec -- pnpm --filter @starter/mobile android
```

Expected: a development build for `com.shipmentpulse.mobile` is installed on the Android emulator.

- [ ] **Step 4: Run Android Maestro smoke**

Run:

```bash
mise exec -- pnpm test:e2e:mobile:android
```

Expected: Maestro opens the dev client, reaches `Shipment Pulse Driver`, opens Driver work, opens `SP-DEMO-1001`, completes a checkpoint, reports `Traffic delay near N2 checkpoint.`, submits proof for `Casey Receiver`, and exits `0`.

- [ ] **Step 5: Install or refresh the iOS development build when needed**

Run:

```bash
xcrun simctl list devices available
mise exec -- pnpm --filter @starter/mobile ios
```

Expected: a development build for `com.shipmentpulse.mobile` is installed on an available iPhone simulator.

- [ ] **Step 6: Run iOS Maestro smoke**

Run:

```bash
mise exec -- pnpm test:e2e:mobile:ios
```

Expected: Maestro follows the same driver flow on iOS and exits `0`.

- [ ] **Step 7: Record final status**

Run:

```bash
git status --short
```

Expected: no uncommitted source, docs, generated native `ios/`, generated native `android/`, logs, traces, or screenshot artifacts remain in the worktree.
