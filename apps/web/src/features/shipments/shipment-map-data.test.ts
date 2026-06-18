import { describe, expect, it } from "vitest";
import { buildShipmentMapData } from "./shipment-map-data.js";

describe("buildShipmentMapData", () => {
  it("prefers route geometry over checkpoint-only route lines", () => {
    const data = buildShipmentMapData({
      activeDriver: { latitude: -33.94, longitude: 18.62 },
      checkpoints: [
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
      ],
      exceptionMarkers: [{ latitude: -33.93, longitude: 18.74, label: "Vehicle issue" }],
      routeGeometry: [
        { latitude: -33.9189, longitude: 18.4233 },
        { latitude: -33.925, longitude: 18.57 },
        { latitude: -33.9321, longitude: 18.8602 },
      ],
    });

    expect(data.route.features[0]?.geometry.coordinates).toEqual([
      [18.4233, -33.9189],
      [18.57, -33.925],
      [18.8602, -33.9321],
    ]);
    expect(data.bounds).toEqual([18.4233, -33.94, 18.8602, -33.9189]);
  });

  it("emits typed checkpoint, exception, and driver point features", () => {
    const data = buildShipmentMapData({
      activeDriver: { latitude: -33.94, longitude: 18.62 },
      checkpoints: [
        {
          coordinates: { latitude: -33.9189, longitude: 18.4233 },
          label: "Cape Town Depot",
          status: "completed",
        },
      ],
      exceptionMarkers: [{ latitude: -33.93, longitude: 18.74, label: "Vehicle issue" }],
    });

    expect(data.checkpoints.features).toEqual([
      {
        geometry: { coordinates: [18.4233, -33.9189], type: "Point" },
        properties: {
          kind: "checkpoint",
          label: "Cape Town Depot",
          status: "completed",
        },
        type: "Feature",
      },
    ]);
    expect(data.exceptions.features[0]?.properties).toEqual({
      kind: "exception",
      label: "Vehicle issue",
    });
    expect(data.driver.features[0]?.properties).toEqual({
      kind: "driver",
      label: "Active driver",
    });
  });

  it("keeps exceptions as point overlays instead of route progress averages", () => {
    const data = buildShipmentMapData({
      checkpoints: [
        {
          coordinates: { latitude: -33.9189, longitude: 18.4233 },
          label: "Cape Town Depot",
          status: "completed",
        },
        {
          coordinates: { latitude: -33.925, longitude: 18.57 },
          label: "Route checkpoint",
          status: "pending",
        },
        {
          coordinates: { latitude: -33.9321, longitude: 18.8602 },
          label: "Stellenbosch Store",
          status: "pending",
        },
      ],
      exceptionMarkers: [{ latitude: -33.93, longitude: 18.74, label: "Vehicle issue" }],
    });

    expect(data.exceptions.features).toHaveLength(1);
    expect(data.route.features[0]?.properties).toEqual({ kind: "route" });
    expect(data).not.toHaveProperty("routeProgress");
  });
});
