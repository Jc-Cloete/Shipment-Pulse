// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ShipmentMap } from "./ShipmentMap.js";

afterEach(cleanup);

describe("ShipmentMap", () => {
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
});
