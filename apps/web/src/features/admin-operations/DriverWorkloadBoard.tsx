import type { ReactNode } from "react";
import styles from "./admin-operations.module.css";
import type { AdminDriverWorkload } from "./admin-operation-types.js";

export type DriverWorkloadBoardProps = {
  readonly workloads: readonly AdminDriverWorkload[];
};

export function DriverWorkloadBoard({ workloads }: DriverWorkloadBoardProps): ReactNode {
  return (
    <section className={styles["panel"]}>
      <h3>Driver workload</h3>
      {workloads.length === 0 ? (
        <p className={styles["muted"]}>No active driver workload is available.</p>
      ) : (
        <ul className={styles["workloadList"]}>
          {workloads.map((workload) => (
            <li className={styles["riskItem"]} key={workload.userId}>
              <strong>{workload.displayName}</strong>
              <span className={styles["muted"]}>
                {workload.activeShipmentCount} active shipments
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
