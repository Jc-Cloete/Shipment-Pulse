import { formatDateTime } from "@starter/core";
import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  ErrorState,
  FormActions,
  LoadingState,
  Panel,
  RecordList,
  SectionHeader,
  SelectField,
  Stack,
  StatusDot,
  type DataTableColumn,
  type DataTableRow,
} from "@starter/ui-web";
import {
  ChartPanel,
  Sparkline,
  StackedBarChart,
  type StackedBarDatum,
  type StackedBarSeries,
} from "@starter/ui-web/charts";
import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ShipmentMap,
  ShipmentMetrics,
  type ShipmentChartDatum,
  type ShipmentMapExceptionMarker,
  type ShipmentMetricSummary,
} from "../shipments/index.js";
import styles from "./admin-operations.module.css";
import type {
  AdminDriverOption,
  AdminOperationsView,
  AdminRouteState,
  AdminShipmentSummary,
} from "./admin-operation-types.js";
import { DriverWorkloadBoard } from "./DriverWorkloadBoard.js";
import { ExceptionQueue } from "./ExceptionQueue.js";

export type AdminOperationsBoardProps = {
  readonly actionMessage?: string | undefined;
  readonly driverOptions: readonly AdminDriverOption[];
  readonly onAssignShipment: (shipmentId: string, driverUserId: string) => Promise<void>;
  readonly operations: AdminOperationsView;
  readonly pendingAssignmentShipmentId?: string | undefined;
  readonly state: AdminRouteState;
};

export function AdminOperationsBoard({
  actionMessage,
  driverOptions,
  onAssignShipment,
  operations,
  pendingAssignmentShipmentId,
  state,
}: AdminOperationsBoardProps): ReactNode {
  const [selectedDriverUserId, setSelectedDriverUserId] = useState<string>(
    driverOptions[0]?.userId ?? "",
  );
  const metrics = useMemo(() => deriveMetrics(operations.shipments), [operations.shipments]);
  const previewShipment = highestRiskShipment(operations.shipments);

  useEffect(() => {
    if (driverOptions.length === 0) {
      if (selectedDriverUserId.length > 0) {
        setSelectedDriverUserId("");
      }

      return;
    }

    if (driverOptions.some((driver) => driver.userId === selectedDriverUserId)) {
      return;
    }

    setSelectedDriverUserId(driverOptions[0]?.userId ?? "");
  }, [driverOptions, selectedDriverUserId]);

  if (state === "loading") {
    return <LoadingState title="Loading operations" description="Fetching admin operations." />;
  }

  if (state === "forbidden") {
    return (
      <ErrorState
        title="Admin access required"
        description="Customer and driver users cannot view operations controls."
      />
    );
  }

  if (state === "error") {
    return (
      <ErrorState title="Operations unavailable" description="Admin operations could not load." />
    );
  }

  if (state === "empty") {
    return (
      <EmptyState
        title="No active operations"
        description="No shipments are currently visible to the admin board."
        icon="gauge"
      />
    );
  }

  return (
    <section className={styles["section"]}>
      <div className={styles["pageTitleRow"]}>
        <div>
          <h1>Operations board</h1>
          <p className={styles["muted"]}>
            Monitor shipment risk, exceptions, driver workload, and control-tower routing.
          </p>
        </div>
        {actionMessage === undefined ? null : <Badge tone="success">{actionMessage}</Badge>}
      </div>
      <p className={styles["muted"]}>Active shipments</p>
      <ShipmentMetrics
        exceptionMix={deriveExceptionMix(operations.exceptions)}
        metrics={metrics}
        slaRisk={deriveSlaRisk(operations.shipments)}
        statusDistribution={deriveStatusDistribution(operations.shipments)}
      />
      <div className={styles["boardGrid"]}>
        <Stack gap="lg">
          <AssignmentBoard
            driverOptions={driverOptions}
            onAssignShipment={onAssignShipment}
            pendingAssignmentShipmentId={pendingAssignmentShipmentId}
            selectedDriverUserId={selectedDriverUserId}
            setSelectedDriverUserId={setSelectedDriverUserId}
            shipments={operations.shipments}
          />
          <ExceptionQueue exceptions={operations.exceptions} />
        </Stack>
        <Stack gap="lg">
          <Panel header={<SectionHeader icon="map" title="Control-tower map" />} variant="map">
            {previewShipment === undefined ? (
              <p className={styles["muted"]}>No shipment route is available.</p>
            ) : (
              <ShipmentMap
                checkpoints={previewShipment.routePreview}
                exceptionMarkers={exceptionMarkersForShipment(
                  previewShipment,
                  operations.exceptions,
                )}
                label="Control-tower route map"
                routeStatus={previewShipment.routeStatus}
                routeUnavailableReason={previewShipment.routeUnavailableReason}
                variant="operationsOverview"
              />
            )}
          </Panel>
          <DriverWorkloadBoard workloads={operations.driverWorkload} />
          <RecentlyUpdatedList shipments={operations.shipments} />
          <ChartPanel
            summary={`${String(metrics.deliveredThisWeekCount)} delivered this week · ${String(metrics.onTimeRate)}% on-time rate`}
            title="Throughput"
            variant="wide"
          >
            <div className={styles["throughputCharts"]}>
              <StackedBarChart
                bars={deriveThroughputBars(metrics, operations.exceptions.length)}
                label="Shipment throughput"
                series={throughputSeries}
              />
              <Sparkline
                label="Throughput trend"
                points={deriveThroughputTrend(metrics, operations.exceptions.length)}
                tone={throughputTrendTone(metrics)}
              />
            </div>
          </ChartPanel>
        </Stack>
      </div>
    </section>
  );
}

function exceptionMarkersForShipment(
  shipment: AdminShipmentSummary,
  exceptions: readonly AdminOperationsView["exceptions"][number][],
): readonly ShipmentMapExceptionMarker[] {
  const targetCheckpoint =
    shipment.routePreview.find((checkpoint) => checkpoint.status === "missed") ??
    shipment.routePreview[shipment.routePreview.length - 1];

  if (targetCheckpoint === undefined) {
    return [];
  }

  return exceptions
    .filter((exception) => exception.shipmentId === shipment.id)
    .map((exception) => ({
      label: exception.description,
      latitude: targetCheckpoint.coordinates.latitude,
      longitude: targetCheckpoint.coordinates.longitude,
    }));
}

function RecentlyUpdatedList({
  shipments,
}: {
  readonly shipments: readonly AdminShipmentSummary[];
}): ReactNode {
  const recentShipments = [...shipments]
    .sort((left, right) => right.updatedAt - left.updatedAt)
    .slice(0, 4);

  return (
    <Panel
      header={
        <SectionHeader
          badge={<Badge tone="info">{recentShipments.length}</Badge>}
          description="Latest shipment state changes from the live operations feed."
          icon="clock"
          title="Recently updated"
        />
      }
    >
      <RecordList
        aria-label="Recently updated shipments"
        items={recentShipments.map((shipment) => ({
          action: (
            <Link
              className={styles["queueLink"]}
              params={{ shipmentId: shipment.id }}
              to="/app/admin/shipments/$shipmentId"
            >
              Open
            </Link>
          ),
          id: shipment.id,
          meta: `${shipment.laneLabel} · Updated ${formatDateTime(shipment.updatedAt)}`,
          status: (
            <StatusDot
              label={`${formatStatus(shipment.status)} update`}
              tone={statusTone(shipment.status)}
            />
          ),
          title: `${shipment.referenceCode} ${formatStatus(shipment.status)}`,
        }))}
      />
    </Panel>
  );
}

function AssignmentBoard({
  driverOptions,
  onAssignShipment,
  pendingAssignmentShipmentId,
  selectedDriverUserId,
  setSelectedDriverUserId,
  shipments,
}: {
  readonly driverOptions: readonly AdminDriverOption[];
  readonly onAssignShipment: (shipmentId: string, driverUserId: string) => Promise<void>;
  readonly pendingAssignmentShipmentId?: string | undefined;
  readonly selectedDriverUserId: string;
  readonly setSelectedDriverUserId: (driverUserId: string) => void;
  readonly shipments: readonly AdminShipmentSummary[];
}): ReactNode {
  const assignableShipments = shipments.filter((shipment) => shipment.status !== "delivered");
  const rows: readonly DataTableRow[] = assignableShipments.map((shipment) => ({
    cells: {
      action: (
        <FormActions label={`Assignment actions for ${shipment.referenceCode}`}>
          <Button
            disabled={selectedDriverUserId.length === 0}
            leadingIcon="userCheck"
            loading={pendingAssignmentShipmentId === shipment.id}
            onClick={() => {
              void onAssignShipment(shipment.id, selectedDriverUserId);
            }}
            size="sm"
            variant="secondary"
          >
            Assign {shipment.referenceCode}
          </Button>
        </FormActions>
      ),
      risk: (
        <Badge tone={riskTone(shipment.riskLevel)} variant="risk">
          Risk {formatLabel(shipment.riskLevel)}
        </Badge>
      ),
      shipment: (
        <div>
          <Link
            className={styles["queueLink"]}
            params={{ shipmentId: shipment.id }}
            to="/app/admin/shipments/$shipmentId"
          >
            {shipment.referenceCode}
          </Link>
          <p className={styles["muted"]}>{shipment.laneLabel}</p>
        </div>
      ),
      status: <Badge tone={statusTone(shipment.status)}>{formatStatus(shipment.status)}</Badge>,
    },
    id: shipment.id,
  }));

  return (
    <Panel
      header={
        <SectionHeader
          description="Assign active shipments to the selected driver without leaving the board."
          icon="truck"
          title="Driver assignment"
        />
      }
      variant="workflow"
    >
      <SelectField
        disabled={driverOptions.length === 0}
        id="admin-driver-select"
        label="Driver"
        leadingIcon="user"
        onValueChange={setSelectedDriverUserId}
        options={driverOptions.map((driver) => ({
          label: driver.displayName,
          value: driver.userId,
        }))}
        value={selectedDriverUserId}
      />
      <DataTable
        caption="Assignable shipments"
        columns={assignmentColumns}
        emptyState={
          <EmptyState
            title="No assignable shipments"
            description="Delivered shipments are removed from the assignment queue."
            icon="truck"
          />
        }
        rows={rows}
        variant="queue"
      />
    </Panel>
  );
}

const assignmentColumns = [
  { header: "Shipment", id: "shipment" },
  { header: "Status", id: "status" },
  { header: "Risk", id: "risk" },
  { align: "end", header: "Action", id: "action" },
] satisfies readonly DataTableColumn[];

function deriveMetrics(shipments: readonly AdminShipmentSummary[]): ShipmentMetricSummary {
  const activeShipments = shipments.filter((shipment) => activeStatuses.has(shipment.status));
  const deliveredThisWeekCount = shipments.filter(
    (shipment) => shipment.status === "delivered",
  ).length;

  return {
    activeCount: activeShipments.length,
    atRiskCount: shipments.filter((shipment) => shipment.riskLevel !== "none").length,
    deliveredThisWeekCount,
    inTransitCount: shipments.filter((shipment) => shipment.status === "in_transit").length,
    onTimeRate:
      shipments.length === 0
        ? 100
        : Math.round(((shipments.length - riskShipmentCount(shipments)) / shipments.length) * 100),
  };
}

const activeStatuses = new Set<AdminShipmentSummary["status"]>([
  "assigned",
  "booked",
  "delayed",
  "exception",
  "in_transit",
]);

function deriveStatusDistribution(
  shipments: readonly AdminShipmentSummary[],
): readonly ShipmentChartDatum[] {
  return statusLabels
    .map((status) => ({
      count: shipments.filter((shipment) => shipment.status === status).length,
      label: formatStatus(status),
      tone: statusTone(status),
    }))
    .filter((datum) => datum.count > 0);
}

function deriveSlaRisk(shipments: readonly AdminShipmentSummary[]): readonly ShipmentChartDatum[] {
  return ["high", "medium", "low", "none"].map((riskLevel) => ({
    count: shipments.filter((shipment) => shipment.riskLevel === riskLevel).length,
    label: riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1),
    tone: riskTone(riskLevel),
  }));
}

function deriveExceptionMix(
  exceptions: readonly AdminOperationsView["exceptions"][number][],
): readonly ShipmentChartDatum[] {
  const kinds = [...new Set(exceptions.map((exception) => exception.kind))];

  return kinds.map((kind) => ({
    count: exceptions.filter((exception) => exception.kind === kind).length,
    label: kind
      .split("_")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" "),
    tone: "danger",
  }));
}

const throughputSeries: readonly StackedBarSeries[] = [
  { id: "scanned", label: "Scanned", tone: "primary" },
  { id: "delivered", label: "Delivered", tone: "success" },
  { id: "exceptions", label: "Exceptions", tone: "danger" },
];

function deriveThroughputBars(
  metrics: ShipmentMetricSummary,
  exceptionCount: number,
): readonly StackedBarDatum[] {
  return [
    {
      delivered: metrics.deliveredThisWeekCount,
      exceptions: exceptionCount,
      label: "This week",
      scanned: metrics.activeCount + metrics.deliveredThisWeekCount,
    },
  ];
}

function deriveThroughputTrend(
  metrics: ShipmentMetricSummary,
  exceptionCount: number,
): readonly number[] {
  const scanned = metrics.activeCount + metrics.deliveredThisWeekCount;
  const exceptionDrag = Math.min(scanned, exceptionCount);

  return [
    Math.max(0, scanned - exceptionDrag),
    Math.max(0, scanned - Math.ceil(exceptionDrag / 2)),
    scanned,
    scanned + metrics.deliveredThisWeekCount,
    Math.max(0, scanned + metrics.deliveredThisWeekCount - exceptionDrag),
  ];
}

function throughputTrendTone(metrics: ShipmentMetricSummary): ShipmentChartDatum["tone"] {
  if (metrics.onTimeRate < 75) {
    return "danger";
  }

  if (metrics.onTimeRate < 90) {
    return "warning";
  }

  return "success";
}

const statusLabels: readonly AdminShipmentSummary["status"][] = [
  "booked",
  "assigned",
  "in_transit",
  "delayed",
  "exception",
  "delivered",
];

function formatStatus(status: AdminShipmentSummary["status"]): string {
  return status
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function statusTone(status: AdminShipmentSummary["status"]): ShipmentChartDatum["tone"] {
  if (status === "delivered") {
    return "success";
  }

  if (status === "exception") {
    return "danger";
  }

  if (status === "delayed") {
    return "warning";
  }

  if (status === "assigned" || status === "in_transit") {
    return "info";
  }

  return "neutral";
}

function formatLabel(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function riskShipmentCount(shipments: readonly AdminShipmentSummary[]): number {
  return shipments.filter(
    (shipment) => shipment.riskLevel === "high" || shipment.riskLevel === "medium",
  ).length;
}

function highestRiskShipment(
  shipments: readonly AdminShipmentSummary[],
): AdminShipmentSummary | undefined {
  return [...shipments].sort(
    (left, right) => riskRank(right.riskLevel) - riskRank(left.riskLevel),
  )[0];
}

function riskRank(riskLevel: AdminShipmentSummary["riskLevel"]): number {
  switch (riskLevel) {
    case "high":
      return 3;
    case "medium":
      return 2;
    case "low":
      return 1;
    case "none":
      return 0;
  }
}

function riskTone(riskLevel: string): ShipmentChartDatum["tone"] {
  if (riskLevel === "high") {
    return "danger";
  }

  if (riskLevel === "medium") {
    return "warning";
  }

  return "neutral";
}
