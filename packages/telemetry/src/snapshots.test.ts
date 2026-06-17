import { describe, expect, it } from "vitest";
import { createProjectStateSnapshot, createShipmentStateSnapshot } from "./snapshots.js";
import type { TelemetryTimelineItem } from "./viewer.js";

describe("safe state snapshots", () => {
  it("stores project name length instead of raw project name", () => {
    const snapshot = createProjectStateSnapshot({
      archived: false,
      descriptionLength: 18,
      nameLength: "Project Apollo".length,
      projectId: "project_123",
    });

    expect(snapshot).toEqual({
      archived: false,
      descriptionLength: 18,
      nameLength: 14,
      projectId: "project_123",
    });
    expect(JSON.stringify(snapshot)).not.toContain("Project Apollo");
  });

  it("stores shipment state without raw addresses, notes, or proof media", () => {
    const snapshot = createShipmentStateSnapshot({
      checkpointCount: 3,
      exceptionCount: 1,
      referenceCode: "SP-1003",
      riskLevel: "high",
      routeCheckpointCount: 4,
      shipmentId: "shipment_123",
      status: "exception",
    });
    const timelineItem: TelemetryTimelineItem = {
      kind: "snapshot",
      name: "shipment.state",
      snapshot,
      status: "ok",
      timestampMs: 1,
    };

    expect(snapshot).toEqual({
      checkpointCount: 3,
      exceptionCount: 1,
      referenceCode: "SP-1003",
      riskLevel: "high",
      routeCheckpointCount: 4,
      shipmentId: "shipment_123",
      status: "exception",
    });
    expect(timelineItem.name).toBe("shipment.state");
    expect(JSON.stringify(snapshot)).not.toContain("Raw Address");
    expect(JSON.stringify(snapshot)).not.toContain("internal note");
    expect(JSON.stringify(snapshot)).not.toContain("signature");
    expect(JSON.stringify(snapshot)).not.toContain("photo");
  });
});
