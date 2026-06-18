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
  Pagination,
  Panel,
  SectionHeader,
  SegmentedControl,
  SelectField,
  Stack,
  type DataTableColumn,
  type DataTableRow,
} from "@starter/ui-web";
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
            <Button onClick={onRetry} variant="secondary">
              Retry
            </Button>
          )
        }
      />
    );
  }

  return (
    <section className={styles["section"]}>
      <div>
        <h2>{copy.shipments.customerPortalTitle}</h2>
        <p className={styles["timelineMeta"]}>
          Track active shipments, delivery risk, and proof of delivery from the customer view.
        </p>
      </div>
      <Panel header={<SectionHeader title={copy.shipments.create} />} variant="workflow">
        <ShipmentForm
          formError={createError}
          onSubmit={onCreate}
          pending={pendingCreate}
          resetOnSuccessfulSubmit
          submitLabel={copy.shipments.create}
        />
      </Panel>
      {actionError === undefined ? null : (
        <ErrorState title="Shipment action failed" description={actionError} />
      )}
      {state === "empty" ? (
        <EmptyState
          title={copy.shipments.empty}
          description="Create a shipment to start tracking customer-visible progress."
        />
      ) : (
        <Stack gap="lg">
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
            <ShipmentPreview shipment={previewShipment} />
          </div>
        </Stack>
      )}
    </section>
  );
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
          <a className={styles["shipmentLink"]} href={`/app/shipments/${shipment.id}`}>
            {shipment.referenceCode}
          </a>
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
      />
    );
  }

  return (
    <Panel
      aria-label="Shipment map preview"
      header={
        <SectionHeader
          description={`${shipment.referenceCode} · ${shipment.originName} to ${shipment.destinationName}`}
          title="Route preview"
        />
      }
      variant="map"
    >
      <ShipmentMap
        checkpoints={shipment.routePreview}
        exceptionMarkers={shipment.exceptionMarkers ?? []}
        label={`${shipment.referenceCode} route map`}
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
