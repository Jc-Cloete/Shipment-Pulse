import { formatDateTime, testIds } from "@starter/core";
import {
  Badge,
  DataTable,
  EmptyState,
  Panel,
  SectionHeader,
  type DataTableColumn,
  type DataTableRow,
} from "@starter/ui-web";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import styles from "./admin-operations.module.css";
import type { AdminExceptionItem } from "./admin-operation-types.js";

export type ExceptionQueueProps = {
  readonly exceptions: readonly AdminExceptionItem[];
};

export function ExceptionQueue({ exceptions }: ExceptionQueueProps): ReactNode {
  const sortedExceptions = [...exceptions].sort(compareExceptions);
  const rows: readonly DataTableRow[] = sortedExceptions.map((exception) => ({
    cells: {
      issue: (
        <div>
          <p>{exception.description}</p>
          <p className={styles["muted"]}>{formatExceptionKind(exception.kind)}</p>
        </div>
      ),
      reported: formatDateTime(exception.createdAt),
      risk: (
        <Badge tone={riskTone(exception.riskLevel)} variant="risk">
          {formatLabel(exception.riskLevel)}
        </Badge>
      ),
      severity: (
        <Badge tone={severityTone(exception.severity)} variant="severity">
          {formatLabel(exception.severity)}
        </Badge>
      ),
      shipment: (
        <Link
          className={styles["queueLink"]}
          params={{ shipmentId: exception.shipmentId }}
          to="/app/admin/shipments/$shipmentId"
        >
          {exception.referenceCode}
        </Link>
      ),
      status: <Badge tone={statusTone(exception.status)}>{formatLabel(exception.status)}</Badge>,
    },
    id: exception.id,
  }));

  return (
    <Panel
      data-testid={testIds.adminOperations.exceptionQueue}
      header={
        <SectionHeader
          badge={<Badge tone="danger">{String(sortedExceptions.length)}</Badge>}
          description="Sorted by severity, SLA risk, then oldest report."
          icon="alert"
          title="Exception queue"
        />
      }
    >
      <DataTable
        caption="Open exceptions"
        columns={exceptionColumns}
        emptyState={
          <EmptyState
            title="No open exceptions"
            description="No open exceptions require dispatcher action."
            icon="shieldCheck"
          />
        }
        rows={rows}
        variant="queue"
      />
    </Panel>
  );
}

const exceptionColumns = [
  { header: "Shipment", id: "shipment" },
  { header: "Issue", id: "issue" },
  { header: "Severity", id: "severity" },
  { header: "Risk", id: "risk" },
  { header: "Status", id: "status" },
  { align: "end", header: "Reported", id: "reported" },
] satisfies readonly DataTableColumn[];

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
  return sentenceCase(kind);
}

function formatLabel(value: string): string {
  return sentenceCase(value);
}

function sentenceCase(value: string): string {
  const spaced = value.split("_").join(" ");

  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function severityTone(severity: AdminExceptionItem["severity"]): "danger" | "warning" | "neutral" {
  if (severity === "high") {
    return "danger";
  }
  if (severity === "medium") {
    return "warning";
  }
  return "neutral";
}

function riskTone(
  riskLevel: AdminExceptionItem["riskLevel"],
): "danger" | "warning" | "success" | "neutral" {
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

function statusTone(status: AdminExceptionItem["status"]): "danger" | "primary" | "success" {
  if (status === "open") {
    return "danger";
  }
  if (status === "acknowledged") {
    return "primary";
  }
  return "success";
}
