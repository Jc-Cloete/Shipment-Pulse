import { formatDateTime, testIds } from "@starter/core";
import {
  ActionCard,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  FormActions,
  HeroHeader,
  LoadingState,
  MetadataStrip,
  Panel,
  SectionHeader,
} from "@starter/ui-web";
import type { ReactNode } from "react";
import { ShipmentMap } from "./ShipmentMap.js";
import { ShipmentTimeline } from "./ShipmentTimeline.js";
import {
  canCustomerArchiveOrCancel,
  formatPriority,
  formatRiskLevel,
  formatShipmentStatus,
  priorityTone,
  riskTone,
  statusTone,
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
        icon="package"
      />
    );
  }

  const customerTimelineEvents = detail.timelineEvents.filter(
    (event) => event.visibility === "customer",
  );

  return (
    <section className={styles["section"]}>
      <HeroHeader
        actions={
          <FormActions align="start" label="Shipment detail actions">
            <Button leadingIcon="arrowLeft" onClick={onBack} variant="secondary">
              Back to shipments
            </Button>
            {canCustomerArchiveOrCancel(detail.status) ? (
              <Button
                leadingIcon="archive"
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
          </FormActions>
        }
        badges={
          <>
            <Badge tone={statusTone(detail.status)}>{formatShipmentStatus(detail.status)}</Badge>
            <Badge tone={riskTone(detail.riskLevel)} variant="risk">
              Risk {formatRiskLevel(detail.riskLevel)}
            </Badge>
          </>
        }
        eyebrow="Customer shipment"
        metadata={
          <MetadataStrip
            items={[
              {
                id: "status",
                label: "Status",
                tone: statusTone(detail.status),
                value: formatShipmentStatus(detail.status),
              },
              {
                id: "eta",
                label: "Current ETA",
                value: formatDateTime(detail.currentEta),
              },
              {
                id: "risk",
                label: "Risk",
                tone: riskTone(detail.riskLevel),
                value: formatRiskLevel(detail.riskLevel),
              },
              {
                id: "priority",
                label: "Priority",
                tone: priorityTone(detail.priority),
                value: formatPriority(detail.priority),
              },
            ]}
            label="Customer shipment summary"
            variant="grid"
          />
        }
        subtitle={`${detail.originName} to ${detail.destinationName}`}
        title={`Shipment ${detail.referenceCode}`}
        variant="shipment"
      />
      {actionError === undefined ? null : (
        <ErrorState title="Shipment action failed" description={actionError} />
      )}
      {detail.customerVisibleException === undefined ? null : (
        <ActionCard
          description={detail.customerVisibleException}
          icon="alert"
          title="Customer-visible exception"
          tone="danger"
          variant="danger"
        />
      )}
      <Panel
        aria-label="Route map"
        header={<SectionHeader icon="route" title="Route map" />}
        variant="map"
      >
        <ShipmentMap
          checkpoints={detail.routePreview}
          exceptionMarkers={detail.exceptionMarkers ?? []}
          routeGeometry={detail.routeGeometry}
          routeStatus={detail.routeStatus}
          routeUnavailableReason={detail.routeUnavailableReason}
        />
      </Panel>
      <Panel
        aria-label="Delivery window"
        header={
          <SectionHeader description={detail.riskReason} icon="calendar" title="Delivery window" />
        }
      >
        <MetadataStrip
          items={[
            {
              id: "start",
              label: "Start",
              value: formatDateTime(detail.deliveryWindowStart),
            },
            {
              id: "end",
              label: "End",
              value: formatDateTime(detail.deliveryWindowEnd),
            },
          ]}
          label="Delivery window metadata"
          variant="grid"
        />
      </Panel>
      {detail.proofOfDelivery === null ? (
        <Panel
          aria-label="Proof of delivery"
          header={<SectionHeader icon="camera" title="Proof of delivery" />}
          variant="workflow"
        >
          <p className={styles["timelineMeta"]}>Proof of delivery has not been submitted yet.</p>
        </Panel>
      ) : (
        <Panel
          aria-label="Proof of delivery"
          header={<SectionHeader icon="camera" title="Proof of delivery" />}
          variant="workflow"
        >
          <MetadataStrip
            items={[
              {
                id: "recipient",
                label: "Recipient",
                tone: "success",
                value: detail.proofOfDelivery.recipientName,
              },
              {
                id: "received",
                label: "Received",
                value: formatDateTime(detail.proofOfDelivery.receivedAt),
              },
              {
                id: "confirmation",
                label: "Confirmation",
                tone: "success",
                value: formatProofConfirmation(detail.proofOfDelivery.confirmationType),
              },
            ]}
            label="Proof of delivery metadata"
            variant="grid"
          />
        </Panel>
      )}
      <div data-testid={testIds.shipments.timeline}>
        <ShipmentTimeline events={customerTimelineEvents} showInternalEvents={false} />
      </div>
    </section>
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
