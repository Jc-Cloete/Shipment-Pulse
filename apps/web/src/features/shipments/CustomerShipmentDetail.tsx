import { formatDateTime, testIds } from "@starter/core";
import { Button, EmptyState, ErrorState, LoadingState } from "@starter/ui-web";
import type { ReactNode } from "react";
import { ShipmentMap } from "./ShipmentMap.js";
import { ShipmentTimeline } from "./ShipmentTimeline.js";
import {
  canCustomerArchiveOrCancel,
  formatRiskLevel,
  formatShipmentStatus,
} from "./CustomerShipmentPortal.js";
import styles from "./shipment-components.module.css";
import type {
  CustomerShipmentDetailView,
  CustomerShipmentProofOfDelivery,
  CustomerShipmentState,
} from "./shipment-types.js";

export type CustomerShipmentDetailProps = {
  readonly actionError?: string | undefined;
  readonly detail: CustomerShipmentDetailView | null;
  readonly onArchiveOrCancel: (shipmentId: string) => Promise<void>;
  readonly onBack: () => void;
  readonly pendingArchiveOrCancel?: boolean | undefined;
  readonly state: CustomerShipmentState;
};

export function CustomerShipmentDetail({
  actionError,
  detail,
  onArchiveOrCancel,
  onBack,
  pendingArchiveOrCancel = false,
  state,
}: CustomerShipmentDetailProps): ReactNode {
  if (state === "loading") {
    return <LoadingState title="Loading shipment" description="Fetching shipment detail." />;
  }

  if (state === "error") {
    return (
      <ErrorState
        title="Shipment unavailable"
        description="The shipment detail could not be loaded."
      />
    );
  }

  if (state === "empty" || detail === null) {
    return (
      <EmptyState
        title="Shipment not found"
        description="This shipment is unavailable from the customer view."
      />
    );
  }

  const customerTimelineEvents = detail.timelineEvents.filter(
    (event) => event.visibility === "customer",
  );

  return (
    <section className={styles["section"]}>
      <div className={styles["detailHeader"]}>
        <div>
          <h2>Shipment {detail.referenceCode}</h2>
          <p className={styles["timelineMeta"]}>
            {detail.originName} to {detail.destinationName}
          </p>
        </div>
        <div className={styles["shipmentActions"]}>
          <Button onClick={onBack} variant="secondary">
            Back to shipments
          </Button>
          {canCustomerArchiveOrCancel(detail.status) ? (
            <Button
              loading={pendingArchiveOrCancel}
              onClick={() => {
                void onArchiveOrCancel(detail.id);
              }}
              tone="danger"
              variant="secondary"
            >
              Archive or cancel shipment
            </Button>
          ) : null}
        </div>
      </div>
      {actionError === undefined ? null : (
        <ErrorState title="Shipment action failed" description={actionError} />
      )}
      <section aria-label="Shipment summary" className={styles["detailGrid"]}>
        <DetailMetric label="Status" value={formatShipmentStatus(detail.status)} />
        <DetailMetric label="Current ETA" value={formatDateTime(detail.currentEta)} />
        <DetailMetric label="Risk" value={`Risk: ${formatRiskLevel(detail.riskLevel)}`} />
        <DetailMetric label="Priority" value={detail.priority} />
      </section>
      {detail.customerVisibleException === undefined ? null : (
        <section className={styles["customerException"]}>
          <strong>Customer-visible exception</strong>
          <p>{detail.customerVisibleException}</p>
        </section>
      )}
      <ShipmentMap
        checkpoints={detail.routePreview}
        exceptionMarkers={detail.exceptionMarkers ?? []}
      />
      <section className={styles["panel"]}>
        <h3>Delivery window</h3>
        <p>
          {formatDateTime(detail.deliveryWindowStart)} to {formatDateTime(detail.deliveryWindowEnd)}
        </p>
        <p className={styles["timelineMeta"]}>{detail.riskReason}</p>
      </section>
      {detail.proofOfDelivery === null ? (
        <section className={styles["panel"]}>
          <h3>Proof of delivery</h3>
          <p className={styles["timelineMeta"]}>Proof of delivery has not been submitted yet.</p>
        </section>
      ) : (
        <section aria-label="Proof of delivery" className={styles["panel"]}>
          <h3>Proof of delivery</h3>
          <p>Signed by {detail.proofOfDelivery.recipientName}</p>
          <p className={styles["timelineMeta"]}>
            {formatDateTime(detail.proofOfDelivery.receivedAt)} ·{" "}
            {formatProofConfirmation(detail.proofOfDelivery.confirmationType)}
          </p>
        </section>
      )}
      <div data-testid={testIds.shipments.timeline}>
        <ShipmentTimeline events={customerTimelineEvents} showInternalEvents={false} />
      </div>
    </section>
  );
}

function DetailMetric({
  label,
  value,
}: {
  readonly label: string;
  readonly value: string;
}): ReactNode {
  return (
    <div className={styles["metric"]}>
      <span className={styles["metricLabel"]}>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function formatProofConfirmation(
  confirmationType: CustomerShipmentProofOfDelivery["confirmationType"],
): string {
  switch (confirmationType) {
    case "photo_confirmed":
      return "Photo confirmed";
    case "signature_on_file":
      return "Signature on file";
  }
}
