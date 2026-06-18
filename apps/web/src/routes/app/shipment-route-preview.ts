import type { ShipmentCheckpointDoc } from "../../convex/api.js";
import type { ShipmentMapCheckpoint } from "../../features/shipments/index.js";

export function checkpointDocsToRoutePreview(
  checkpoints: readonly ShipmentCheckpointDoc[],
): readonly ShipmentMapCheckpoint[] {
  return checkpoints.map((checkpoint) => ({
    coordinates: checkpoint.coordinates,
    label: checkpoint.label,
    status: checkpoint.status === "arrived" ? "completed" : checkpoint.status,
  }));
}
