import type { ReactNode } from "react";
import { ShipmentTimeline } from "../../../../features/shipments/index.js";
import styles from "../../../route-styles.module.css";

export function AdminShipmentDetailRoute(): ReactNode {
  return (
    <section className={styles["projectRoute"]}>
      <div>
        <h2>Admin shipment console</h2>
        <p className={styles["muted"]}>
          Internal shipment console shell for assignment, notes, exceptions, and customer status.
        </p>
      </div>
      <ShipmentTimeline
        events={[
          {
            createdAt: Date.UTC(2026, 0, 15, 8, 15),
            description: "Customer-visible checkpoint update.",
            label: "Checkpoint completed",
            visibility: "customer",
          },
          {
            createdAt: Date.UTC(2026, 0, 15, 8, 30),
            description: "Dispatcher added an internal operations note.",
            label: "Internal note",
            visibility: "internal",
          },
        ]}
      />
    </section>
  );
}
