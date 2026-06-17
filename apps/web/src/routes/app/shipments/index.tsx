import type { ReactNode } from "react";
import {
  ShipmentForm,
  ShipmentMap,
  ShipmentMetrics,
  type ShipmentChartDatum,
} from "../../../features/shipments/index.js";
import styles from "../../route-styles.module.css";

const statusDistribution: readonly ShipmentChartDatum[] = [
  { count: 5, label: "In transit", tone: "info" },
  { count: 2, label: "Delayed", tone: "warning" },
  { count: 1, label: "Exception", tone: "danger" },
];

const exceptionMix: readonly ShipmentChartDatum[] = [
  { count: 2, label: "Traffic", tone: "warning" },
  { count: 1, label: "Vehicle", tone: "danger" },
];

export function ShipmentsIndexRoute(): ReactNode {
  return (
    <section className={styles["projectRoute"]}>
      <div>
        <h2>Shipments</h2>
        <p className={styles["muted"]}>
          Customer shipment visibility shell with deterministic route and metric components.
        </p>
      </div>
      <ShipmentMetrics
        exceptionMix={exceptionMix}
        metrics={{
          activeCount: 8,
          atRiskCount: 3,
          deliveredThisWeekCount: 12,
          inTransitCount: 5,
          onTimeRate: 92,
        }}
        slaRisk={[
          { count: 1, label: "High", tone: "danger" },
          { count: 2, label: "Medium", tone: "warning" },
        ]}
        statusDistribution={statusDistribution}
      />
      <ShipmentMap
        activeDriver={{ latitude: -33.94, longitude: 18.62 }}
        checkpoints={[
          {
            coordinates: { latitude: -33.9189, longitude: 18.4233 },
            label: "Cape Town Depot",
            status: "completed",
          },
          {
            coordinates: { latitude: -33.9321, longitude: 18.8602 },
            label: "Stellenbosch Store",
            status: "pending",
          },
        ]}
        exceptionMarkers={[{ latitude: -33.93, longitude: 18.74, label: "Vehicle issue" }]}
      />
      <div className={styles["diagnostics"]}>
        <h3>Create shipment</h3>
        <ShipmentForm onSubmit={async () => {}} submitLabel="Create shipment" />
      </div>
    </section>
  );
}
