import { formatDateTime } from "@starter/core";
import { shipmentStatuses } from "@starter/domain";
import {
  Badge,
  Button,
  CheckboxField,
  EmptyState,
  ErrorState,
  FormActions,
  HeroHeader,
  LoadingState,
  MetadataStrip,
  Panel,
  SectionHeader,
  SelectField,
  Stack,
  TextArea,
  TextInput,
  Timeline,
} from "@starter/ui-web";
import { memo, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ShipmentMap,
  ShipmentTimeline,
  type ShipmentMapExceptionMarker,
} from "../shipments/index.js";
import styles from "./admin-operations.module.css";
import type {
  AdminDriverOption,
  AdminPendingAction,
  AdminResolveExceptionValues,
  AdminRouteState,
  AdminShipmentDetailView,
} from "./admin-operation-types.js";

export type AdminShipmentConsoleProps = {
  readonly actionMessage?: string | undefined;
  readonly detail: AdminShipmentDetailView | null;
  readonly driverOptions: readonly AdminDriverOption[];
  readonly internalNoteSaved?: boolean | undefined;
  readonly onAcknowledgeException: (exceptionId: string) => Promise<void>;
  readonly onAddInternalNote: (internalNote: string) => Promise<void>;
  readonly onAdjustEtaAndStatus: (values: {
    readonly currentEta: string;
    readonly customerVisibleMessage?: string | undefined;
    readonly status: AdminShipmentDetailView["status"];
  }) => Promise<void>;
  readonly onAssignDriver: (driverUserId: string) => Promise<void>;
  readonly onBack: () => void;
  readonly onResolveException: (
    exceptionId: string,
    values: AdminResolveExceptionValues,
  ) => Promise<void>;
  readonly pendingAction?: AdminPendingAction | undefined;
  readonly state: AdminRouteState;
};

export function AdminShipmentConsole({
  actionMessage,
  detail,
  driverOptions,
  internalNoteSaved = false,
  onAcknowledgeException,
  onAddInternalNote,
  onAdjustEtaAndStatus,
  onAssignDriver,
  onBack,
  onResolveException,
  pendingAction,
  state,
}: AdminShipmentConsoleProps): ReactNode {
  const [selectedDriverUserId, setSelectedDriverUserId] = useState<string>(
    detail?.assignedDriverUserId ?? driverOptions[0]?.userId ?? "",
  );
  const [internalNote, setInternalNote] = useState("");
  const [resolutionNote, setResolutionNote] = useState("");
  const [sendCustomerUpdate, setSendCustomerUpdate] = useState(false);
  const [customerVisibleUpdate, setCustomerVisibleUpdate] = useState("");
  const [currentEta, setCurrentEta] = useState(() =>
    detail === null ? "" : new Date(detail.currentEta).toISOString(),
  );
  const [status, setStatus] = useState<AdminShipmentDetailView["status"]>(
    detail?.status ?? "booked",
  );

  useEffect(() => {
    if (detail === null) {
      return;
    }

    setCurrentEta(new Date(detail.currentEta).toISOString());
    setStatus(detail.status);
  }, [detail]);

  useEffect(() => {
    if (detail === null) {
      if (selectedDriverUserId.length > 0 && driverOptions.length === 0) {
        setSelectedDriverUserId("");
      }

      return;
    }

    const preferredDriverUserId = detail.assignedDriverUserId ?? driverOptions[0]?.userId ?? "";

    if (preferredDriverUserId.length === 0) {
      if (selectedDriverUserId.length > 0) {
        setSelectedDriverUserId("");
      }

      return;
    }

    if (selectedDriverUserId === preferredDriverUserId) {
      return;
    }

    const driverOptionExists = driverOptions.some(
      (driver) => driver.userId === selectedDriverUserId,
    );

    if (detail.assignedDriverUserId !== undefined || !driverOptionExists) {
      setSelectedDriverUserId(preferredDriverUserId);
    }
  }, [detail, driverOptions, selectedDriverUserId]);

  useEffect(() => {
    if (internalNoteSaved) {
      setInternalNote("");
    }
  }, [internalNoteSaved]);

  if (state === "loading") {
    return <LoadingState title="Loading admin shipment" description="Fetching shipment console." />;
  }

  if (state === "forbidden") {
    return (
      <ErrorState
        title="Admin access required"
        description="Only admin users can view the shipment console."
      />
    );
  }

  if (state === "error") {
    return (
      <ErrorState title="Shipment unavailable" description="The admin console could not load." />
    );
  }

  if (state === "empty" || detail === null) {
    return (
      <EmptyState
        title="Shipment not found"
        description="No admin shipment detail exists."
        icon="package"
      />
    );
  }

  const actionableException = detail.exceptions.find(
    (exception) => exception.status === "open" || exception.status === "acknowledged",
  );

  return (
    <section className={styles["section"]}>
      <HeroHeader
        actions={
          <Button leadingIcon="arrowLeft" onClick={onBack} variant="secondary">
            Back to operations
          </Button>
        }
        badges={
          <>
            <Badge tone={statusTone(detail.status)}>{formatStatus(detail.status)}</Badge>
            <Badge tone={riskTone(detail.riskLevel)}>Risk {formatLabel(detail.riskLevel)}</Badge>
          </>
        }
        eyebrow="Admin shipment console"
        metadata={
          <MetadataStrip
            items={[
              { id: "eta", label: "Current ETA", value: formatDateTime(detail.currentEta) },
              { id: "origin", label: "Origin", value: detail.originName },
              { id: "destination", label: "Destination", value: detail.destinationName },
            ]}
            label="Admin shipment metadata"
            variant="grid"
          />
        }
        subtitle={detail.laneLabel}
        title={detail.referenceCode}
        variant="shipment"
      />
      {actionMessage === undefined ? null : <Badge tone="success">{actionMessage}</Badge>}
      <div className={styles["consoleGrid"]}>
        <Stack gap="lg">
          <AdminShipmentRouteMap detail={detail} />
          <Panel
            header={
              <SectionHeader
                description="Internal and customer-visible events ordered by occurrence."
                icon="clipboard"
                title="Audit waterfall"
              />
            }
          >
            <Timeline
              events={detail.events.map((event, index) => ({
                id: `${event.label}-${event.visibility}-${String(event.createdAt)}-${String(index)}`,
                meta: event.description,
                timestamp: formatDateTime(event.createdAt),
                title: event.label,
                tone: event.visibility === "customer" ? "success" : "info",
                visibility:
                  event.visibility === "customer" ? "Customer-visible" : "Internal operations",
              }))}
              label="Admin audit waterfall"
              variant="audit"
            />
          </Panel>
          <ShipmentTimeline events={detail.events} />
        </Stack>
        <Stack gap="lg">
          <Panel
            header={
              <SectionHeader description={detail.riskReason} icon="alert" title="Risk breakdown" />
            }
          >
            <MetadataStrip
              items={[
                {
                  id: "status",
                  label: "Status",
                  tone: statusTone(detail.status),
                  value: formatStatus(detail.status),
                },
                {
                  id: "risk",
                  label: "Risk",
                  tone: riskTone(detail.riskLevel),
                  value: formatLabel(detail.riskLevel),
                },
                {
                  id: "priority",
                  label: "Priority",
                  tone: priorityTone(detail.priority),
                  value: formatLabel(detail.priority),
                },
              ]}
              label="Admin risk breakdown"
              variant="grid"
            />
          </Panel>
          <Panel
            header={<SectionHeader icon="truck" title="Shipment assignment" />}
            variant="workflow"
          >
            <SelectField
              disabled={pendingAction === "assign" || driverOptions.length === 0}
              id="admin-console-driver"
              label="Driver"
              leadingIcon="user"
              onValueChange={setSelectedDriverUserId}
              options={driverOptions.map((driver) => ({
                label: driver.displayName,
                value: driver.userId,
              }))}
              value={selectedDriverUserId}
            />
            <FormActions label="Assignment actions">
              <Button
                disabled={selectedDriverUserId.length === 0}
                leadingIcon="userCheck"
                loading={pendingAction === "assign"}
                onClick={() => {
                  void onAssignDriver(selectedDriverUserId);
                }}
              >
                Assign driver
              </Button>
            </FormActions>
          </Panel>
          <Panel
            header={<SectionHeader icon="fileText" title="Internal note" />}
            variant="workflow"
          >
            <TextArea
              id="admin-internal-note"
              label="Internal note"
              onChange={(event) => {
                setInternalNote(event.currentTarget.value);
              }}
              value={internalNote}
              variant="operational"
            />
            <FormActions label="Internal note actions">
              <Button
                disabled={internalNote.trim().length === 0}
                leadingIcon="fileText"
                loading={pendingAction === "note"}
                onClick={() => {
                  void onAddInternalNote(internalNote.trim());
                }}
                variant="secondary"
              >
                Add internal note
              </Button>
            </FormActions>
          </Panel>
          <Panel
            header={<SectionHeader icon="clock" title="ETA and customer status" />}
            variant="workflow"
          >
            <TextInput
              id="admin-current-eta"
              label="Current ETA"
              leadingIcon="clock"
              onChange={(event) => {
                setCurrentEta(event.target.value);
              }}
              value={currentEta}
            />
            <SelectField
              id="admin-status"
              label="Status"
              leadingIcon="filter"
              onValueChange={(value) => {
                setStatus(value as AdminShipmentDetailView["status"]);
              }}
              options={shipmentStatuses.map((shipmentStatus) => ({
                label: formatStatus(shipmentStatus),
                value: shipmentStatus,
              }))}
              value={status}
            />
            <FormActions label="ETA status actions">
              <Button
                leadingIcon="refresh"
                loading={pendingAction === "eta"}
                onClick={() => {
                  void onAdjustEtaAndStatus({
                    currentEta,
                    ...(customerVisibleUpdate.trim().length === 0
                      ? {}
                      : { customerVisibleMessage: customerVisibleUpdate.trim() }),
                    status,
                  });
                }}
                variant="secondary"
              >
                Update customer status
              </Button>
            </FormActions>
          </Panel>
          <Panel
            header={<SectionHeader icon="alert" title="Resolve exception" />}
            variant="workflow"
          >
            {actionableException === undefined ? (
              <p className={styles["muted"]}>No open exception is available.</p>
            ) : (
              <>
                <p>{actionableException.description}</p>
                <FormActions align="start" label="Acknowledge exception actions">
                  <Button
                    leadingIcon="shieldCheck"
                    loading={pendingAction === "acknowledge"}
                    onClick={() => {
                      void onAcknowledgeException(actionableException.id);
                    }}
                    variant="secondary"
                  >
                    Acknowledge exception
                  </Button>
                </FormActions>
                <TextArea
                  id="admin-resolution-note"
                  label="Resolution note"
                  onChange={(event) => {
                    setResolutionNote(event.currentTarget.value);
                  }}
                  value={resolutionNote}
                  variant="operational"
                />
                <CheckboxField
                  checked={sendCustomerUpdate}
                  id="admin-send-customer-update"
                  label="Send customer update"
                  onCheckedChange={setSendCustomerUpdate}
                  variant="confirmation"
                />
                {sendCustomerUpdate ? (
                  <TextArea
                    id="admin-customer-update"
                    label="Customer-visible update"
                    onChange={(event) => {
                      setCustomerVisibleUpdate(event.currentTarget.value);
                    }}
                    value={customerVisibleUpdate}
                    variant="customer"
                  />
                ) : null}
                <FormActions label="Resolve exception actions">
                  <Button
                    disabled={resolutionNote.trim().length === 0}
                    leadingIcon="check"
                    loading={pendingAction === "resolve"}
                    onClick={() => {
                      void onResolveException(actionableException.id, {
                        ...(sendCustomerUpdate && customerVisibleUpdate.trim().length > 0
                          ? { customerVisibleUpdate: customerVisibleUpdate.trim() }
                          : {}),
                        internalNote: resolutionNote.trim(),
                      });
                    }}
                  >
                    Resolve exception
                  </Button>
                </FormActions>
              </>
            )}
          </Panel>
        </Stack>
      </div>
    </section>
  );
}

const AdminShipmentRouteMap = memo(function AdminShipmentRouteMap({
  detail,
}: {
  readonly detail: AdminShipmentDetailView;
}): ReactNode {
  const exceptionMarkers = useMemo(() => exceptionMarkersForDetail(detail), [detail]);

  return (
    <Panel header={<SectionHeader icon="route" title="Route map" />} variant="map">
      <ShipmentMap
        checkpoints={detail.routePreview}
        exceptionMarkers={exceptionMarkers}
        label={`${detail.referenceCode} route map`}
        routeGeometry={detail.routeGeometry}
        routeStatus={detail.routeStatus}
        routeUnavailableReason={detail.routeUnavailableReason}
      />
    </Panel>
  );
});

function exceptionMarkersForDetail(
  detail: AdminShipmentDetailView,
): readonly ShipmentMapExceptionMarker[] {
  const targetCheckpoint =
    detail.routePreview.find((checkpoint) => checkpoint.status === "missed") ??
    detail.routePreview[detail.routePreview.length - 1];

  if (targetCheckpoint === undefined) {
    return [];
  }

  return detail.exceptions
    .filter((exception) => exception.status !== "resolved")
    .map((exception) => ({
      label: exception.description,
      latitude: targetCheckpoint.coordinates.latitude,
      longitude: targetCheckpoint.coordinates.longitude,
    }));
}

function formatStatus(status: AdminShipmentDetailView["status"]): string {
  return formatLabel(status);
}

function formatLabel(value: string): string {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function statusTone(
  status: AdminShipmentDetailView["status"],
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

function riskTone(
  riskLevel: AdminShipmentDetailView["riskLevel"],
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

function priorityTone(
  priority: AdminShipmentDetailView["priority"],
): "neutral" | "primary" | "danger" {
  if (priority === "critical") {
    return "danger";
  }
  if (priority === "expedited") {
    return "primary";
  }
  return "neutral";
}
