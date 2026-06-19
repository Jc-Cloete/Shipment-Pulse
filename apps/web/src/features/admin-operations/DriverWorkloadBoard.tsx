import {
  Badge,
  CapacityBar,
  DataTable,
  EmptyState,
  Panel,
  SectionHeader,
  type DataTableColumn,
  type DataTableRow,
} from "@starter/ui-web";
import type { ReactNode } from "react";
import type { AdminDriverWorkload } from "./admin-operation-types.js";

export type DriverWorkloadBoardProps = {
  readonly workloads: readonly AdminDriverWorkload[];
};

export function DriverWorkloadBoard({ workloads }: DriverWorkloadBoardProps): ReactNode {
  const rows: readonly DataTableRow[] = workloads.map((workload) => ({
    cells: {
      capacity: (
        <CapacityBar
          label={`${workload.displayName} capacity`}
          max={driverCapacityMax}
          tone={capacityTone(workload.activeShipmentCount)}
          value={workload.activeShipmentCount}
        />
      ),
      driver: workload.displayName,
      load: (
        <Badge tone={capacityTone(workload.activeShipmentCount)} variant="count">
          {String(workload.activeShipmentCount)} active
        </Badge>
      ),
    },
    id: workload.userId,
  }));

  return (
    <Panel
      header={
        <SectionHeader
          description="Active driver load against the dispatch planning capacity."
          icon="users"
          title="Driver workload"
        />
      }
    >
      <DataTable
        caption="Driver workload"
        columns={workloadColumns}
        emptyState={
          <EmptyState
            title="No active driver workload"
            description="No active driver workload is available."
            icon="users"
          />
        }
        rows={rows}
        variant="workload"
      />
    </Panel>
  );
}

const driverCapacityMax = 6;

const workloadColumns = [
  { header: "Driver", id: "driver" },
  { header: "Load", id: "load" },
  { header: "Capacity", id: "capacity" },
] satisfies readonly DataTableColumn[];

function capacityTone(activeShipmentCount: number): "danger" | "primary" | "success" | "warning" {
  if (activeShipmentCount >= driverCapacityMax) {
    return "danger";
  }

  if (activeShipmentCount >= driverCapacityMax * 0.75) {
    return "warning";
  }

  if (activeShipmentCount === 0) {
    return "success";
  }

  return "primary";
}
