import type { ReactNode } from "react";
import { ShipmentMap, ShipmentTimeline } from "../../../features/shipments/index.js";
import styles from "../../route-styles.module.css";

export function ShipmentDetailRoute(): ReactNode {
  return (
    <section className={styles["projectRoute"]}>
      <div>
        <h2>Shipment detail</h2>
        <p className={styles["muted"]}>Customer-safe route, ETA, checkpoint, and timeline shell.</p>
      </div>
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
      />
      <ShipmentTimeline
        events={[
          {
            createdAt: Date.UTC(2026, 0, 15, 8, 15),
            description: "Shipment left the depot.",
            label: "Pickup completed",
            visibility: "customer",
          },
          {
            createdAt: Date.UTC(2026, 0, 15, 8, 30),
            description: "Dispatcher confirmed the driver handoff.",
            label: "Internal handoff",
            visibility: "internal",
          },
        ]}
      />
    </section>
  );
}
