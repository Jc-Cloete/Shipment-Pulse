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
        />
      </Screen>,
    );

    const map = screen.getByTestId("shipments.map");

    expect(within(map).getByLabelText("Route line")).toBeInTheDocument();
    expect(within(map).getByLabelText("Active driver")).toBeInTheDocument();
    expect(within(map).getByLabelText("Exception: Vehicle issue")).toBeInTheDocument();
    expect(screen.getByText("Cape Town Depot")).toBeInTheDocument();
    expect(screen.getByText("Stellenbosch Store")).toBeInTheDocument();
  });
});
