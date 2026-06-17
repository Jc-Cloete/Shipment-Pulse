import type { ReactNode } from "react";
import { ShipmentMap, ShipmentMetrics } from "../../../features/shipments/index.js";
import styles from "../../route-styles.module.css";

export function AdminOperationsRoute(): ReactNode {
  return (
    <section className={styles["projectRoute"]}>
      <div>
        <h2>Admin operations</h2>
        <p className={styles["muted"]}>
          Operations board shell for shipment risk, exceptions, workload, and map context.
        </p>
      </div>
      <ShipmentMetrics
        exceptionMix={[
          { count: 2, label: "Traffic", tone: "warning" },
          { count: 1, label: "Vehicle", tone: "danger" },
        ]}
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
        statusDistribution={[
          { count: 5, label: "In transit", tone: "info" },
          { count: 1, label: "Exception", tone: "danger" },
        ]}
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
    </section>
  );
}
