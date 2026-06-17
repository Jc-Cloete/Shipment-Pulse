import { formatDateTime, testIds } from "@starter/core";
import type { ReactNode } from "react";
import styles from "./admin-operations.module.css";
import type { AdminExceptionItem } from "./admin-operation-types.js";

export type ExceptionQueueProps = {
  readonly exceptions: readonly AdminExceptionItem[];
};

export function ExceptionQueue({ exceptions }: ExceptionQueueProps): ReactNode {
  const sortedExceptions = [...exceptions].sort(compareExceptions);

  return (
    <section className={styles["panel"]} data-testid={testIds.adminOperations.exceptionQueue}>
      <h3>Exception queue</h3>
      {sortedExceptions.length === 0 ? (
        <p className={styles["muted"]}>No open exceptions require dispatcher action.</p>
      ) : (
        <ul className={styles["queueList"]}>
          {sortedExceptions.map((exception) => (
            <li className={styles["queueItem"]} key={exception.id}>
              <h4>
                <a
                  className={styles["queueLink"]}
                  href={`/app/admin/shipments/${exception.shipmentId}`}
                >
                  {exception.referenceCode}
                </a>
              </h4>
              <p>{exception.description}</p>
              <p className={styles["muted"]}>
                {formatExceptionKind(exception.kind)} · Severity {exception.severity} · Risk{" "}
                {exception.riskLevel} · {exception.status}
              </p>
              <p className={styles["muted"]}>Reported {formatDateTime(exception.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function compareExceptions(left: AdminExceptionItem, right: AdminExceptionItem): number {
  return (
    severityRank(right.severity) - severityRank(left.severity) ||
    riskRank(right.riskLevel) - riskRank(left.riskLevel) ||
    left.createdAt - right.createdAt
  );
}

function severityRank(severity: AdminExceptionItem["severity"]): number {
  switch (severity) {
    case "high":
      return 3;
    case "medium":
      return 2;
    case "low":
      return 1;
  }
}

function riskRank(riskLevel: AdminExceptionItem["riskLevel"]): number {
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

function formatExceptionKind(kind: AdminExceptionItem["kind"]): string {
  return kind
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
