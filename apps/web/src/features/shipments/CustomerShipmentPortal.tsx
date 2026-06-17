import { copy, formatDateTime, testIds } from "@starter/core";
import {
  shipmentRiskLevels,
  shipmentStatuses,
  type ShipmentCreateFormValues,
} from "@starter/domain";
import { Button, EmptyState, ErrorState, LoadingState, Stack } from "@starter/ui-web";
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
      <section className={styles["panel"]}>
        <h3>{copy.shipments.create}</h3>
        <ShipmentForm
          formError={createError}
          onSubmit={onCreate}
          pending={pendingCreate}
          resetOnSuccessfulSubmit
          submitLabel={copy.shipments.create}
        />
      </section>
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
            setRiskFilter={setRiskFilter}
            setStatusFilter={setStatusFilter}
            statusFilter={statusFilter}
          />
          <div className={styles["customerPortalGrid"]}>
            <ShipmentList
              onArchiveOrCancel={onArchiveOrCancel}
              onPreview={setSelectedShipmentId}
              pendingArchiveOrCancelShipmentId={pendingArchiveOrCancelShipmentId}
              shipments={filteredShipments}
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
  statusFilter,
}: {
  readonly riskFilter: RiskFilter;
  readonly setRiskFilter: (value: RiskFilter) => void;
  readonly setStatusFilter: (value: StatusFilter) => void;
  readonly statusFilter: StatusFilter;
}): ReactNode {
  return (
    <div className={styles["filterBar"]}>
      <label className={styles["fieldLabel"]} htmlFor="customer-shipment-status-filter">
        Status filter
        <select
          className={styles["select"]}
          id="customer-shipment-status-filter"
          onChange={(event) => {
            setStatusFilter(event.target.value as StatusFilter);
          }}
          value={statusFilter}
        >
          <option value="all">All statuses</option>
          {shipmentStatuses.map((status) => (
            <option key={status} value={status}>
              {formatShipmentStatus(status)}
            </option>
          ))}
        </select>
      </label>
      <label className={styles["fieldLabel"]} htmlFor="customer-shipment-risk-filter">
        Risk filter
        <select
          className={styles["select"]}
          id="customer-shipment-risk-filter"
          onChange={(event) => {
            setRiskFilter(event.target.value as RiskFilter);
          }}
          value={riskFilter}
        >
          <option value="all">All risk levels</option>
          {shipmentRiskLevels.map((riskLevel) => (
            <option key={riskLevel} value={riskLevel}>
              {formatRiskLevel(riskLevel)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

function ShipmentList({
  onArchiveOrCancel,
  onPreview,
  pendingArchiveOrCancelShipmentId,
  shipments,
}: {
  readonly onArchiveOrCancel: (shipmentId: string) => Promise<void>;
  readonly onPreview: (shipmentId: string) => void;
  readonly pendingArchiveOrCancelShipmentId?: string | undefined;
  readonly shipments: readonly CustomerShipmentSummary[];
}): ReactNode {
  if (shipments.length === 0) {
    return (
      <EmptyState
        title="No matching shipments"
        description="Adjust the status or risk filters to broaden the customer shipment list."
      />
    );
  }

  return (
    <ul className={styles["shipmentList"]} data-testid={testIds.shipments.list}>
      {shipments.map((shipment) => (
        <li className={styles["shipmentListItem"]} key={shipment.id}>
          <div>
            <a className={styles["shipmentLink"]} href={`/app/shipments/${shipment.id}`}>
              {shipment.referenceCode}
            </a>
            <p className={styles["timelineMeta"]}>{shipment.laneLabel}</p>
            <p>
              {formatShipmentStatus(shipment.status)} · Risk: {formatRiskLevel(shipment.riskLevel)}
            </p>
            <p className={styles["timelineMeta"]}>
              ETA {formatDateTime(shipment.currentEta)} · Window{" "}
              {formatDateTime(shipment.deliveryWindowStart)} to{" "}
              {formatDateTime(shipment.deliveryWindowEnd)}
            </p>
            {shipment.customerVisibleException === undefined ? null : (
              <p className={styles["customerException"]}>{shipment.customerVisibleException}</p>
            )}
          </div>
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
        </li>
      ))}
    </ul>
  );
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
    <section aria-label="Shipment map preview" className={styles["panel"]}>
      <div>
        <h3>Route preview</h3>
        <p className={styles["timelineMeta"]}>
          {shipment.referenceCode} · {shipment.originName} to {shipment.destinationName}
        </p>
      </div>
      <ShipmentMap
        checkpoints={shipment.routePreview}
        exceptionMarkers={shipment.exceptionMarkers ?? []}
      />
      <p>Risk: {formatRiskLevel(shipment.riskLevel)}</p>
      <p className={styles["timelineMeta"]}>{shipment.riskReason}</p>
    </section>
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
