import { copy, formatDateTime, testIds } from "@starter/core";
import {
  shipmentRiskLevels,
  shipmentStatuses,
  type ShipmentCreateFormValues,
} from "@starter/domain";
import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  ErrorState,
  LoadingState,
  MetadataStrip,
  MetricCard,
  MetricStrip,
  Pagination,
  Panel,
  SectionHeader,
  SegmentedControl,
  SelectField,
  Stack,
  type DataTableColumn,
  type DataTableRow,
} from "@starter/ui-web";
import {
  ChartPanel,
  DoughnutChart,
  type ChartLegendItem,
  type ChartSegment,
} from "@starter/ui-web/charts";
import { Link } from "@tanstack/react-router";
import { useMemo, useState, type ReactNode } from "react";
import { ShipmentForm } from "./ShipmentForm.js";
import { ShipmentMap } from "./ShipmentMap.js";
import styles from "./shipment-components.module.css";
import type {
  CustomerShipmentState,
  CustomerShipmentSummary,
  ShipmentRiskView,
  ShipmentStatusView,
} from "./shipment-types.js";

export type CustomerShipmentPortalProps = {
  readonly actionError?: string | undefined;
  readonly createError?: string | undefined;
  readonly onArchiveOrCancel: (shipmentId: string) => Promise<void>;
  readonly onCreate: (values: ShipmentCreateFormValues) => Promise<void>;
  readonly onRetry?: () => void;
  readonly pendingArchiveOrCancelShipmentId?: string | undefined;
  readonly pendingCreate?: boolean | undefined;
  readonly shipments: readonly CustomerShipmentSummary[];
  readonly state: CustomerShipmentState;
};

type StatusFilter = "all" | ShipmentStatusView;
type RiskFilter = "all" | ShipmentRiskView;
type CustomerPortalMetrics = {
  readonly activeCount: number;
  readonly atRiskCount: number;
  readonly deliveredCount: number;
  readonly inTransitCount: number;
};
type StatusDistributionItem = {
  readonly count: number;
  readonly label: string;
  readonly status: ShipmentStatusView;
  readonly tone: "neutral" | "primary" | "success" | "warning" | "danger";
};
const customerShipmentPageSize = 3;

export function CustomerShipmentPortal({
  actionError,
  createError,
  onArchiveOrCancel,
  onCreate,
  onRetry,
  pendingArchiveOrCancelShipmentId,
  pendingCreate = false,
  shipments,
  state,
}: CustomerShipmentPortalProps): ReactNode {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("all");
  const [page, setPage] = useState(1);
  const [selectedShipmentId, setSelectedShipmentId] = useState<string>();
  const [createWorkflowOpen, setCreateWorkflowOpen] = useState(false);
  const filteredShipments = useMemo(
    () =>
      shipments.filter((shipment) => {
        const matchesStatus = statusFilter === "all" || shipment.status === statusFilter;
        const matchesRisk = riskFilter === "all" || shipment.riskLevel === riskFilter;

        return matchesStatus && matchesRisk;
      }),
    [riskFilter, shipments, statusFilter],
  );
  const pageCount = Math.max(1, Math.ceil(filteredShipments.length / customerShipmentPageSize));
  const currentPage = Math.min(page, pageCount);
  const paginatedShipments = useMemo(
    () =>
      filteredShipments.slice(
        (currentPage - 1) * customerShipmentPageSize,
        currentPage * customerShipmentPageSize,
      ),
    [currentPage, filteredShipments],
  );
  const previewShipment =
    filteredShipments.find((shipment) => shipment.id === selectedShipmentId) ??
    highestRiskShipment(filteredShipments);
  const metrics = customerPortalMetrics(filteredShipments);
  const statusDistribution = customerStatusDistribution(filteredShipments);

  if (state === "loading") {
    return (
      <LoadingState title="Loading shipments" description="Fetching customer shipment status." />
    );
  }

  if (state === "error") {
    return (
      <ErrorState
        title="Shipments unavailable"
        description="The customer shipment list could not be loaded."
        action={
          onRetry === undefined ? undefined : (
            <Button leadingIcon="refresh" onClick={onRetry} variant="secondary">
              Retry
            </Button>
          )
        }
      />
    );
  }

  return (
    <section className={styles["section"]}>
      <div className={styles["pageTitleRow"]}>
        <div>
          <h1>{copy.shipments.customerPortalTitle}</h1>
          <p className={styles["timelineMeta"]}>
            Track active shipments, delivery risk, and proof of delivery from the customer view.
          </p>
        </div>
        <Button
          aria-expanded={createWorkflowOpen}
          aria-label={
            createWorkflowOpen ? "Create shipment form is open" : "Open create shipment form"
          }
          disabled={createWorkflowOpen}
          leadingIcon="plus"
          onClick={() => {
            setCreateWorkflowOpen(true);
          }}
        >
          {copy.shipments.create}
        </Button>
      </div>
      {createWorkflowOpen ? (
        <Panel
          aria-label="Create shipment workflow"
          header={
            <SectionHeader
              actions={
                <Button
                  aria-label="Close create shipment form"
                  leadingIcon="x"
                  onClick={() => {
                    setCreateWorkflowOpen(false);
                  }}
                  size="sm"
                  variant="secondary"
                >
                  Close
                </Button>
              }
              icon="package"
              title={copy.shipments.create}
            />
          }
          variant="workflow"
        >
          <ShipmentForm
            formError={createError}
            onSubmit={onCreate}
            pending={pendingCreate}
            resetOnSuccessfulSubmit
            submitLabel={copy.shipments.create}
          />
        </Panel>
      ) : null}
      {actionError === undefined ? null : (
        <ErrorState title="Shipment action failed" description={actionError} icon="alert" />
      )}
      {state === "empty" ? (
        <EmptyState
          title={copy.shipments.empty}
          description="Create a shipment to start tracking customer-visible progress."
          icon="package"
        />
      ) : (
        <Stack gap="lg">
          <CustomerMetricStrip metrics={metrics} />
          <ShipmentFilters
            riskFilter={riskFilter}
            setRiskFilter={(value) => {
              setRiskFilter(value);
              setPage(1);
            }}
            setStatusFilter={(value) => {
              setStatusFilter(value);
              setPage(1);
            }}
            shipments={shipments}
            statusFilter={statusFilter}
          />
          <div className={styles["customerPortalGrid"]}>
            <ShipmentList
              onArchiveOrCancel={onArchiveOrCancel}
              onNextPage={() => {
                setPage((current) => Math.min(current + 1, pageCount));
              }}
              onPreviousPage={() => {
                setPage((current) => Math.max(current - 1, 1));
              }}
              onPreview={setSelectedShipmentId}
              page={currentPage}
              pageCount={pageCount}
              pendingArchiveOrCancelShipmentId={pendingArchiveOrCancelShipmentId}
              selectedShipmentId={previewShipment?.id}
              shipments={paginatedShipments}
              totalShipmentCount={filteredShipments.length}
            />
            <div className={styles["customerPreviewStack"]}>
              <ShipmentPreview shipment={previewShipment} />
              <CustomerStatusChart statusDistribution={statusDistribution} />
            </div>
          </div>
        </Stack>
      )}
    </section>
  );
}

function CustomerMetricStrip({ metrics }: { readonly metrics: CustomerPortalMetrics }): ReactNode {
  return (
    <MetricStrip>
      <MetricCard
        aria-label={`Active shipments: ${String(metrics.activeCount)}`}
        icon="package"
        label="Active"
        tone="primary"
        trend={{ direction: "up", label: `${String(metrics.activeCount)} visible` }}
        value={String(metrics.activeCount)}
      />
      <MetricCard
        aria-label={`In transit shipments: ${String(metrics.inTransitCount)}`}
        icon="navigation"
        label="In transit"
        tone="info"
        trend={{ direction: "up", label: `${String(metrics.inTransitCount)} moving` }}
        value={String(metrics.inTransitCount)}
      />
      <MetricCard
        aria-label={`At risk shipments: ${String(metrics.atRiskCount)}`}
        icon="alert"
        label="At risk"
        tone={metrics.atRiskCount > 0 ? "danger" : "success"}
        trend={{
          direction: metrics.atRiskCount > 0 ? "up" : "flat",
          label: `${String(metrics.atRiskCount)} need attention`,
        }}
        value={String(metrics.atRiskCount)}
      />
      <MetricCard
        aria-label={`Delivered shipments: ${String(metrics.deliveredCount)}`}
        icon="check"
        label="Delivered"
        tone="success"
        trend={{ direction: "up", label: `${String(metrics.deliveredCount)} complete` }}
        value={String(metrics.deliveredCount)}
      />
    </MetricStrip>
  );
}

function CustomerStatusChart({
  statusDistribution,
}: {
  readonly statusDistribution: readonly StatusDistributionItem[];
}): ReactNode {
  const visibleCount = statusDistribution.reduce((total, item) => total + item.count, 0);
  const shipmentLabel = visibleCount === 1 ? "shipment" : "shipments";

  return (
    <ChartPanel
      legend={statusChartLegend(statusDistribution)}
      summary={`${String(visibleCount)} visible ${shipmentLabel} by current status.`}
      title="Customer status distribution"
      variant="compact"
    >
      <DoughnutChart
        centerLabel="Visible"
        centerValue={String(visibleCount)}
        label="Customer status distribution chart"
        segments={statusChartSegments(statusDistribution)}
      />
    </ChartPanel>
  );
}

function customerPortalMetrics(
  shipments: readonly CustomerShipmentSummary[],
): CustomerPortalMetrics {
  return {
    activeCount: shipments.filter((shipment) => shipment.status !== "delivered").length,
    atRiskCount: shipments.filter(
      (shipment) => shipment.riskLevel === "high" || shipment.riskLevel === "medium",
    ).length,
    deliveredCount: shipments.filter((shipment) => shipment.status === "delivered").length,
    inTransitCount: shipments.filter((shipment) =>
      ["assigned", "in_transit", "delayed", "exception"].includes(shipment.status),
    ).length,
  };
}

function customerStatusDistribution(
  shipments: readonly CustomerShipmentSummary[],
): readonly StatusDistributionItem[] {
  return shipmentStatuses
    .map((status) => ({
      count: shipments.filter((shipment) => shipment.status === status).length,
      label: formatShipmentStatus(status),
      status,
      tone: statusTone(status),
    }))
    .filter((item) => item.count > 0);
}

function statusChartLegend(
  statusDistribution: readonly StatusDistributionItem[],
): readonly ChartLegendItem[] {
  if (statusDistribution.length === 0) {
    return [{ label: "No visible shipments", tone: "neutral", value: "0" }];
  }

  return statusDistribution.map((item) => ({
    label: item.label,
    tone: item.tone,
    value: String(item.count),
  }));
}

function statusChartSegments(
  statusDistribution: readonly StatusDistributionItem[],
): readonly ChartSegment[] {
  if (statusDistribution.length === 0) {
    return [{ id: "empty", label: "No visible shipments", tone: "neutral", value: 1 }];
  }

  return statusDistribution.map((item) => ({
    id: item.status,
    label: item.label,
    tone: item.tone,
    value: item.count,
  }));
}

function ShipmentFilters({
  riskFilter,
  setRiskFilter,
  setStatusFilter,
  shipments,
  statusFilter,
}: {
  readonly riskFilter: RiskFilter;
  readonly setRiskFilter: (value: RiskFilter) => void;
  readonly setStatusFilter: (value: StatusFilter) => void;
  readonly shipments: readonly CustomerShipmentSummary[];
  readonly statusFilter: StatusFilter;
}): ReactNode {
  return (
    <div aria-label="Shipment filters" className={styles["filterBar"]} role="group">
      <SegmentedControl
        label="Shipment status"
        onValueChange={(value) => {
          setStatusFilter(value as StatusFilter);
        }}
        options={statusFilterOptions(shipments)}
        value={statusFilter}
      />
      <SelectField
        id="customer-shipment-risk-filter"
        label="Risk filter"
        leadingIcon="filter"
        onValueChange={(value) => {
          setRiskFilter(value as RiskFilter);
        }}
        options={[
          { label: "All risk levels", value: "all" },
          ...shipmentRiskLevels.map((riskLevel) => ({
            label: formatRiskLevel(riskLevel),
            value: riskLevel,
          })),
        ]}
        value={riskFilter}
        variant="toolbar"
      />
    </div>
  );
}

function statusFilterOptions(
  shipments: readonly CustomerShipmentSummary[],
): readonly { readonly count: number; readonly label: string; readonly value: StatusFilter }[] {
  return [
    { count: shipments.length, label: "All statuses", value: "all" },
    ...shipmentStatuses
      .map((status) => ({
        count: shipments.filter((shipment) => shipment.status === status).length,
        label: formatShipmentStatus(status),
        value: status,
      }))
      .filter((option) => option.count > 0),
  ];
}

const shipmentColumns = [
  { header: "Shipment", id: "shipment" },
  { header: "Status", id: "status" },
  { header: "ETA", id: "eta" },
  { header: "Risk", id: "risk" },
  { align: "end", header: "Actions", id: "actions" },
] satisfies readonly DataTableColumn[];

function ShipmentList({
  onArchiveOrCancel,
  onNextPage,
  onPreviousPage,
  onPreview,
  page,
  pageCount,
  pendingArchiveOrCancelShipmentId,
  selectedShipmentId,
  shipments,
  totalShipmentCount,
}: {
  readonly onArchiveOrCancel: (shipmentId: string) => Promise<void>;
  readonly onNextPage: () => void;
  readonly onPreviousPage: () => void;
  readonly onPreview: (shipmentId: string) => void;
  readonly page: number;
  readonly pageCount: number;
  readonly pendingArchiveOrCancelShipmentId?: string | undefined;
  readonly selectedShipmentId?: string | undefined;
  readonly shipments: readonly CustomerShipmentSummary[];
  readonly totalShipmentCount: number;
}): ReactNode {
  const rows: readonly DataTableRow[] = shipments.map((shipment) => ({
    cells: {
      actions: (
        <div className={styles["shipmentActions"]}>
          <Button
            aria-label={`Preview ${shipment.referenceCode}`}
            leadingIcon="map"
            onClick={() => {
              onPreview(shipment.id);
            }}
            size="sm"
            variant="secondary"
          >
            Preview
          </Button>
          {canCustomerArchiveOrCancel(shipment.status) ? (
            <Button
              aria-label={`Archive or cancel ${shipment.referenceCode}`}
              leadingIcon="archive"
              loading={pendingArchiveOrCancelShipmentId === shipment.id}
              onClick={() => {
                void onArchiveOrCancel(shipment.id);
              }}
              size="sm"
              tone="danger"
              variant="secondary"
            >
              Archive/cancel
            </Button>
          ) : null}
        </div>
      ),
      eta: (
        <div>
          <p>ETA {formatDateTime(shipment.currentEta)}</p>
          <p className={styles["timelineMeta"]}>
            Window {formatDateTime(shipment.deliveryWindowStart)} to{" "}
            {formatDateTime(shipment.deliveryWindowEnd)}
          </p>
        </div>
      ),
      risk: (
        <div>
          <Badge tone={riskTone(shipment.riskLevel)} variant="risk">
            Risk {formatRiskLevel(shipment.riskLevel)}
          </Badge>
          {shipment.customerVisibleException === undefined ? null : (
            <p className={styles["customerExceptionCompact"]}>
              {shipment.customerVisibleException}
            </p>
          )}
        </div>
      ),
      shipment: (
        <div>
          <Link
            className={styles["shipmentLink"]}
            params={{ shipmentId: shipment.id }}
            to="/app/shipments/$shipmentId"
          >
            {shipment.referenceCode}
          </Link>
          <p className={styles["timelineMeta"]}>{shipment.laneLabel}</p>
        </div>
      ),
      status: (
        <Badge tone={statusTone(shipment.status)}>{formatShipmentStatus(shipment.status)}</Badge>
      ),
    },
    id: shipment.id,
    selected: shipment.id === selectedShipmentId,
  }));

  return (
    <Stack gap="md">
      <DataTable
        caption="Customer shipments"
        columns={shipmentColumns}
        data-testid={testIds.shipments.list}
        emptyState={
          <EmptyState
            title="No matching shipments"
            description="Adjust the status or risk filters to broaden the customer shipment list."
            icon="filter"
          />
        }
        rows={rows}
        variant="queue"
      />
      {totalShipmentCount === 0 ? null : (
        <Pagination
          label="Customer shipments pagination"
          onNext={onNextPage}
          onPrevious={onPreviousPage}
          page={page}
          pageCount={pageCount}
          rangeLabel={shipmentPageRangeLabel(page, totalShipmentCount)}
        />
      )}
    </Stack>
  );
}

function shipmentPageRangeLabel(page: number, totalShipmentCount: number): string {
  const start = (page - 1) * customerShipmentPageSize + 1;
  const end = Math.min(page * customerShipmentPageSize, totalShipmentCount);

  return `${String(start)}-${String(end)} of ${String(totalShipmentCount)}`;
}

function ShipmentPreview({
  shipment,
}: {
  readonly shipment: CustomerShipmentSummary | undefined;
}): ReactNode {
  if (shipment === undefined) {
    return (
      <EmptyState
        title="No route preview"
        description="No shipment matches the selected filters."
        icon="route"
      />
    );
  }

  return (
    <Panel
      aria-label="Shipment map preview"
      header={
        <SectionHeader
          description={`${shipment.referenceCode} · ${shipment.originName} to ${shipment.destinationName}`}
          icon="route"
          title="Route preview"
        />
      }
      variant="map"
    >
      <ShipmentMap
        checkpoints={shipment.routePreview}
        exceptionMarkers={shipment.exceptionMarkers ?? []}
        label={`${shipment.referenceCode} route map`}
        routeStatus={shipment.routeStatus}
        routeUnavailableReason={shipment.routeUnavailableReason}
        variant="customerPreview"
      />
      <MetadataStrip
        items={[
          {
            id: "status",
            label: "Status",
            tone: statusTone(shipment.status),
            value: formatShipmentStatus(shipment.status),
          },
          {
            id: "risk",
            label: "Risk",
            tone: riskTone(shipment.riskLevel),
            value: formatRiskLevel(shipment.riskLevel),
          },
          {
            id: "priority",
            label: "Service level",
            tone: priorityTone(shipment.priority),
            value: formatPriority(shipment.priority),
          },
          { id: "eta", label: "ETA", value: formatDateTime(shipment.currentEta) },
        ]}
        label="Shipment preview metadata"
        variant="grid"
      />
      <p className={styles["timelineMeta"]}>{shipment.riskReason}</p>
    </Panel>
  );
}

export function canCustomerArchiveOrCancel(status: ShipmentStatusView): boolean {
  return status === "draft" || status === "booked";
}

export function formatShipmentStatus(status: ShipmentStatusView): string {
  return status
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function formatRiskLevel(riskLevel: ShipmentRiskView): string {
  return riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1);
}

export function formatPriority(priority: CustomerShipmentSummary["priority"]): string {
  return priority.charAt(0).toUpperCase() + priority.slice(1);
}

export function statusTone(
  status: ShipmentStatusView,
): "neutral" | "primary" | "success" | "warning" | "danger" {
  if (status === "delivered") {
    return "success";
  }
  if (status === "delayed") {
    return "warning";
  }
  if (status === "exception") {
    return "danger";
  }
  if (status === "assigned" || status === "in_transit") {
    return "primary";
  }
  return "neutral";
}

export function riskTone(
  riskLevel: ShipmentRiskView,
): "neutral" | "success" | "warning" | "danger" {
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

export function priorityTone(
  priority: CustomerShipmentSummary["priority"],
): "neutral" | "primary" | "danger" {
  if (priority === "critical") {
    return "danger";
  }
  if (priority === "expedited") {
    return "primary";
  }
  return "neutral";
}

function highestRiskShipment(
  shipments: readonly CustomerShipmentSummary[],
): CustomerShipmentSummary | undefined {
  return [...shipments].sort(
    (left, right) =>
      riskRank(right.riskLevel) - riskRank(left.riskLevel) || right.currentEta - left.currentEta,
  )[0];
}

function riskRank(riskLevel: ShipmentRiskView): number {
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
