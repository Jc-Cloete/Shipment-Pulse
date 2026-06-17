import { formatDateTime } from "@starter/core";
import { shipmentStatuses } from "@starter/domain";
import { Button, EmptyState, ErrorState, LoadingState, Stack, TextInput } from "@starter/ui-web";
import { useState, type ReactNode } from "react";
import { ShipmentMap, ShipmentTimeline } from "../shipments/index.js";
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
    return <EmptyState title="Shipment not found" description="No admin shipment detail exists." />;
  }

  const actionableException = detail.exceptions.find(
    (exception) => exception.status === "open" || exception.status === "acknowledged",
  );

  return (
    <section className={styles["section"]}>
      <div className={styles["actionRow"]}>
        <div>
          <h2>Admin shipment console</h2>
          <p className={styles["muted"]}>
            {detail.referenceCode} · {detail.laneLabel}
          </p>
        </div>
        <Button onClick={onBack} variant="secondary">
          Back to operations
        </Button>
      </div>
      {actionMessage === undefined ? null : (
        <p className={styles["successMessage"]}>{actionMessage}</p>
      )}
      <div className={styles["consoleGrid"]}>
        <Stack gap="lg">
          <section className={styles["panel"]}>
            <h3>Route map</h3>
            <ShipmentMap checkpoints={detail.routePreview} />
          </section>
          <section className={styles["panel"]}>
            <h3>Audit waterfall</h3>
            <ol className={styles["waterfallList"]}>
              {detail.events.map((event) => (
                <li
                  className={styles["waterfallItem"]}
                  key={`${event.label}-${String(event.createdAt)}`}
                >
                  <strong>{event.label}</strong>
                  <span className={styles["muted"]}>{formatDateTime(event.createdAt)}</span>
                  <span>{event.description}</span>
                </li>
              ))}
            </ol>
          </section>
          <ShipmentTimeline events={detail.events} />
        </Stack>
        <Stack gap="lg">
          <section className={styles["panel"]}>
            <h3>Risk breakdown</h3>
            <div className={styles["riskGrid"]}>
              <RiskItem label="Status" value={formatStatus(detail.status)} />
              <RiskItem label="Risk" value={detail.riskLevel} />
              <RiskItem label="Priority" value={detail.priority} />
            </div>
            <p className={styles["muted"]}>{detail.riskReason}</p>
          </section>
          <section className={styles["panel"]}>
            <h3>Assignment</h3>
            <label className={styles["fieldLabel"]} htmlFor="admin-console-driver">
              Driver
              <select
                className={styles["select"]}
                disabled={pendingAction === "assign"}
                id="admin-console-driver"
                onChange={(event) => {
                  setSelectedDriverUserId(event.target.value);
                }}
                value={selectedDriverUserId}
              >
                {driverOptions.map((driver) => (
                  <option key={driver.userId} value={driver.userId}>
                    {driver.displayName}
                  </option>
                ))}
              </select>
            </label>
            <Button
              disabled={selectedDriverUserId.length === 0}
              loading={pendingAction === "assign"}
              onClick={() => {
                void onAssignDriver(selectedDriverUserId);
              }}
            >
              Assign driver
            </Button>
          </section>
          <section className={styles["panel"]}>
            <h3>Internal note</h3>
            <label className={styles["fieldLabel"]} htmlFor="admin-internal-note">
              Internal note
              <textarea
                className={styles["textarea"]}
                id="admin-internal-note"
                onChange={(event) => {
                  setInternalNote(event.target.value);
                }}
                value={internalNote}
              />
            </label>
            <Button
              disabled={internalNote.trim().length === 0}
              loading={pendingAction === "note"}
              onClick={() => {
                void onAddInternalNote(internalNote.trim());
                setInternalNote("");
              }}
              variant="secondary"
            >
              Add internal note
            </Button>
          </section>
          <section className={styles["panel"]}>
            <h3>ETA and customer status</h3>
            <TextInput
              id="admin-current-eta"
              label="Current ETA"
              onChange={(event) => {
                setCurrentEta(event.target.value);
              }}
              value={currentEta}
            />
            <label className={styles["fieldLabel"]} htmlFor="admin-status">
              Status
              <select
                className={styles["select"]}
                id="admin-status"
                onChange={(event) => {
                  setStatus(event.target.value as AdminShipmentDetailView["status"]);
                }}
                value={status}
              >
                {shipmentStatuses.map((shipmentStatus) => (
                  <option key={shipmentStatus} value={shipmentStatus}>
                    {formatStatus(shipmentStatus)}
                  </option>
                ))}
              </select>
            </label>
            <Button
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
          </section>
          <section className={styles["panel"]}>
            <h3>Resolve exception</h3>
            {actionableException === undefined ? (
              <p className={styles["muted"]}>No open exception is available.</p>
            ) : (
              <>
                <p>{actionableException.description}</p>
                <div className={styles["formActions"]}>
                  <Button
                    loading={pendingAction === "acknowledge"}
                    onClick={() => {
                      void onAcknowledgeException(actionableException.id);
                    }}
                    variant="secondary"
                  >
                    Acknowledge exception
                  </Button>
                </div>
                <label className={styles["fieldLabel"]} htmlFor="admin-resolution-note">
                  Resolution note
                  <textarea
                    className={styles["textarea"]}
                    id="admin-resolution-note"
                    onChange={(event) => {
                      setResolutionNote(event.target.value);
                    }}
                    value={resolutionNote}
                  />
                </label>
                <label className={styles["actionRow"]} htmlFor="admin-send-customer-update">
                  <input
                    checked={sendCustomerUpdate}
                    id="admin-send-customer-update"
                    onChange={(event) => {
                      setSendCustomerUpdate(event.target.checked);
                    }}
                    type="checkbox"
                  />
                  Send customer update
                </label>
                {sendCustomerUpdate ? (
                  <label className={styles["fieldLabel"]} htmlFor="admin-customer-update">
                    Customer-visible update
                    <textarea
                      className={styles["textarea"]}
                      id="admin-customer-update"
                      onChange={(event) => {
                        setCustomerVisibleUpdate(event.target.value);
                      }}
                      value={customerVisibleUpdate}
                    />
                  </label>
                ) : null}
                <Button
                  disabled={resolutionNote.trim().length === 0}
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
              </>
            )}
          </section>
        </Stack>
      </div>
    </section>
  );
}

function RiskItem({ label, value }: { readonly label: string; readonly value: string }): ReactNode {
  return (
    <div className={styles["riskItem"]}>
      <span className={styles["muted"]}>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function formatStatus(status: AdminShipmentDetailView["status"]): string {
  return status
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
