// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ShipmentMap } from "./ShipmentMap.js";

const mapLibreMock = vi.hoisted(() => {
  const remove = vi.fn();
  const addLayer = vi.fn();
  const fitBounds = vi.fn();
  const setDataCalls: unknown[] = [];
  const source = {
    setData(this: { readonly setData: unknown }, data: unknown): void {
      if (this !== source) {
        throw new TypeError("MapLibre source setData lost its receiver");
      }
      setDataCalls.push(data);
    },
  };
  const setLayoutProperty = vi.fn();
  const mapConstructor = vi.fn().mockImplementation(function TestMap() {
    return {
      addLayer,
      addSource: vi.fn(),
      fitBounds,
      getCanvas: () => document.createElement("canvas"),
      getSource: () => source,
      once: (_event: string, callback: () => void) => {
        callback();
      },
      remove,
      setLayoutProperty,
      zoomIn: vi.fn(),
    };
  });

  return {
    addLayer,
    fitBounds,
    mapConstructor,
    remove,
    setDataCalls,
    setLayoutProperty,
  };
});

vi.mock("maplibre-gl", () => ({
  Map: mapLibreMock.mapConstructor,
}));

afterEach(cleanup);

describe("ShipmentMap", () => {
  beforeEach(() => {
    mapLibreMock.mapConstructor.mockClear();
    mapLibreMock.addLayer.mockClear();
    mapLibreMock.fitBounds.mockClear();
    mapLibreMock.remove.mockClear();
    mapLibreMock.setDataCalls.length = 0;
    mapLibreMock.setLayoutProperty.mockClear();
    vi.stubGlobal("Worker", function TestWorker() {});
    vi.stubGlobal("WebGLRenderingContext", function TestWebGLRenderingContext() {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders deterministic route, checkpoint, driver, and exception markers", () => {
    render(
      <Screen>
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
          mapProvider={{ kind: "deterministic" }}
        />
      </Screen>,
    );

    const map = screen.getByTestId("shipments.map");

    expect(screen.getByRole("region", { name: "Shipment route map" })).toHaveAttribute(
      "data-variant",
      "shipmentDetail",
    );
    expect(within(map).getByRole("img", { name: "Shipment route map" })).toBeInTheDocument();
    expect(within(map).getByRole("toolbar", { name: "Route map controls" })).toBeInTheDocument();
    expect(within(map).getByRole("button", { name: "Zoom in" })).toBeInTheDocument();
    expect(within(map).getByRole("button", { name: "Center route" })).toBeInTheDocument();
    expect(within(map).getByRole("button", { name: "Toggle labels" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(map).getByRole("list", { name: "Route map legend" })).toHaveTextContent(
      "Completed",
    );
    expect(within(map).getByRole("list", { name: "Route map legend" })).toHaveTextContent(
      "Pending",
    );
    expect(within(map).getByRole("list", { name: "Route map legend" })).toHaveTextContent("Driver");
    expect(within(map).getByRole("list", { name: "Route map legend" })).toHaveTextContent(
      "Exception",
    );
    const checkpointList = within(map).getByRole("list", { name: "Route checkpoints" });
    expect(
      within(checkpointList).getByRole("listitem", { name: "Cape Town Depot, Completed" }),
    ).toBeInTheDocument();
    expect(
      within(checkpointList).getByRole("listitem", {
        name: "Stellenbosch Store, Pending",
      }),
    ).toBeInTheDocument();
    expect(
      within(checkpointList).getByRole("listitem", { name: "Vehicle issue, Exception" }),
    ).toBeInTheDocument();
    expect(map.querySelectorAll("[data-map-layer='exception-marker']")).toHaveLength(1);
    expect(
      within(checkpointList).getByRole("listitem", { name: "Active driver, Current" }),
    ).toBeInTheDocument();
  });

  it("does not draw a synthetic route line when route status is unavailable", () => {
    render(
      <Screen>
        <ShipmentMap
          checkpoints={[
            {
              coordinates: { latitude: -33.9137193, longitude: 18.4193922 },
              label: "MyCiTi Bus Depot",
              status: "pending",
            },
            {
              coordinates: { latitude: -33.9321, longitude: 18.8602 },
              label: "Stellenbosch Store",
              status: "pending",
            },
          ]}
          mapProvider={{ kind: "deterministic" }}
          routeStatus="unavailable"
          routeUnavailableReason="Route provider did not return a drivable route for the selected addresses."
        />
      </Screen>,
    );

    const map = screen.getByTestId("shipments.map");

    expect(within(map).getByText("Route unavailable")).toBeInTheDocument();
    expect(
      within(map).getByText(
        "Route provider did not return a drivable route for the selected addresses.",
      ),
    ).toBeInTheDocument();
    expect(map.querySelector("polyline")).not.toBeInTheDocument();
  });

  it("renders a real basemap region when a MapLibre provider is configured", () => {
    render(
      <Screen>
        <ShipmentMap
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
          mapProvider={{
            kind: "maplibre",
            styleUrls: {
              dark: "https://maps.example.invalid/dark.json",
              light: "https://maps.example.invalid/light.json",
            },
          }}
        />
      </Screen>,
    );

    const map = screen.getByTestId("shipments.map");
    const realMap = map.querySelector("[data-map-provider='maplibre']");

    expect(realMap).toBeInTheDocument();
    expect(within(map).getByRole("list", { name: "Route checkpoints" })).toBeInTheDocument();
  });

  it("uses the OpenFreeMap font stack for MapLibre shipment symbol overlays", async () => {
    render(
      <Screen>
        <ShipmentMap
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
          mapProvider={{
            kind: "maplibre",
            styleUrls: {
              dark: "https://tiles.openfreemap.org/styles/liberty",
              light: "https://tiles.openfreemap.org/styles/liberty",
            },
          }}
        />
      </Screen>,
    );

    await waitFor(() => {
      expect(mapLibreMock.mapConstructor).toHaveBeenCalledTimes(1);
    });

    const symbolLayers = mapLibreMock.addLayer.mock.calls
      .map((call) => call[0] as unknown)
      .filter(
        (layer): layer is { readonly layout?: Record<string, unknown>; readonly type: string } =>
          typeof layer === "object" &&
          layer !== null &&
          "type" in layer &&
          (layer as { readonly type?: unknown }).type === "symbol",
      );

    expect(symbolLayers).not.toEqual([]);
    for (const layer of symbolLayers) {
      expect(layer.layout?.["text-font"]).toEqual(mapLibreTextFont());
    }
  });

  it("uses the dark MapLibre style when rendered in dark mode", () => {
    render(
      <Screen mode="dark">
        <ShipmentMap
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
          mapProvider={{
            kind: "maplibre",
            styleUrls: {
              dark: "https://maps.example.invalid/dark.json",
              light: "https://maps.example.invalid/light.json",
            },
          }}
          resolvedTheme="dark"
        />
      </Screen>,
    );

    const realMap = screen
      .getByTestId("shipments.map")
      .querySelector("[data-map-provider='maplibre']");

    expect(realMap).toHaveAttribute("data-map-style-url", "https://maps.example.invalid/dark.json");
  });

  it("keeps the MapLibre instance mounted when parent forms re-render with equivalent route data", async () => {
    const checkpoints = [
      {
        coordinates: { latitude: -33.9189, longitude: 18.4233 },
        label: "Cape Town Depot",
        status: "completed" as const,
      },
      {
        coordinates: { latitude: -33.9321, longitude: 18.8602 },
        label: "Stellenbosch Store",
        status: "pending" as const,
      },
    ];
    const mapProvider = {
      kind: "maplibre" as const,
      styleUrls: {
        dark: "https://maps.example.invalid/dark.json",
        light: "https://maps.example.invalid/light.json",
      },
    };

    const { rerender } = render(
      <Screen>
        <ShipmentMap
          checkpoints={checkpoints}
          exceptionMarkers={[{ latitude: -33.93, longitude: 18.74, label: "Vehicle issue" }]}
          mapProvider={mapProvider}
          routeGeometryProvider={{ kind: "none" }}
        />
      </Screen>,
    );

    await waitFor(() => {
      expect(mapLibreMock.mapConstructor).toHaveBeenCalledTimes(1);
    });

    rerender(
      <Screen>
        <ShipmentMap
          checkpoints={checkpoints.map((checkpoint) => ({ ...checkpoint }))}
          exceptionMarkers={[{ latitude: -33.93, longitude: 18.74, label: "Vehicle issue" }]}
          mapProvider={mapProvider}
          routeGeometryProvider={{ kind: "none" }}
        />
      </Screen>,
    );

    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });

    expect(mapLibreMock.mapConstructor).toHaveBeenCalledTimes(1);
    expect(mapLibreMock.remove).not.toHaveBeenCalled();
  });

  it("updates MapLibre source data with the source receiver when route data changes", async () => {
    const checkpoints = [
      {
        coordinates: { latitude: -33.9189, longitude: 18.4233 },
        label: "Cape Town Depot",
        status: "completed" as const,
      },
      {
        coordinates: { latitude: -33.9321, longitude: 18.8602 },
        label: "Stellenbosch Store",
        status: "pending" as const,
      },
    ];
    const mapProvider = {
      kind: "maplibre" as const,
      styleUrls: {
        dark: "https://maps.example.invalid/dark.json",
        light: "https://maps.example.invalid/light.json",
      },
    };

    const { rerender } = render(
      <Screen>
        <ShipmentMap
          checkpoints={checkpoints}
          mapProvider={mapProvider}
          routeGeometryProvider={{ kind: "none" }}
        />
      </Screen>,
    );

    await waitFor(() => {
      expect(mapLibreMock.mapConstructor).toHaveBeenCalledTimes(1);
    });

    rerender(
      <Screen>
        <ShipmentMap
          activeDriver={{ latitude: -33.94, longitude: 18.62 }}
          checkpoints={checkpoints}
          mapProvider={mapProvider}
          routeGeometryProvider={{ kind: "none" }}
        />
      </Screen>,
    );

    await waitFor(() => {
      expect(mapLibreMock.setDataCalls.length).toBeGreaterThan(0);
    });
  });

  it("refits MapLibre bounds when the shipment route changes", async () => {
    const mapProvider = {
      kind: "maplibre" as const,
      styleUrls: {
        dark: "https://maps.example.invalid/dark.json",
        light: "https://maps.example.invalid/light.json",
      },
    };
    const { rerender } = render(
      <Screen>
        <ShipmentMap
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
          mapProvider={mapProvider}
          routeGeometryProvider={{ kind: "none" }}
        />
      </Screen>,
    );

    await waitFor(() => {
      expect(mapLibreMock.mapConstructor).toHaveBeenCalledTimes(1);
    });

    rerender(
      <Screen>
        <ShipmentMap
          checkpoints={[
            {
              coordinates: { latitude: -29.8587, longitude: 31.0218 },
              label: "Durban Cold Store",
              status: "completed",
            },
            {
              coordinates: { latitude: -29.8136, longitude: 30.8594 },
              label: "Pinetown Ramp",
              status: "completed",
            },
            {
              coordinates: { latitude: -29.7271, longitude: 30.5385 },
              label: "Camperdown Checkpoint",
              status: "pending",
            },
            {
              coordinates: { latitude: -29.6006, longitude: 30.3794 },
              label: "Pietermaritzburg Clinic",
              status: "missed",
            },
          ]}
          mapProvider={mapProvider}
          routeGeometryProvider={{ kind: "none" }}
        />
      </Screen>,
    );

    await waitFor(() => {
      expect(mapLibreMock.fitBounds).toHaveBeenCalledWith(
        [
          [30.3794, -29.8587],
          [31.0218, -29.6006],
        ],
        { duration: 240, padding: 48 },
      );
    });
  });
});

function mapLibreTextFont(): readonly string[] {
  return ["Noto Sans Regular"];
}
