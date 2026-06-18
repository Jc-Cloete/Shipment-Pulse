// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import type { ShipmentCreateFormValues } from "@starter/domain";
import { Screen } from "@starter/ui-web";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShipmentForm } from "./ShipmentForm.js";

afterEach(cleanup);

describe("ShipmentForm", () => {
  it("requires provider-selected origin and destination places", async () => {
    const submissions: ShipmentCreateFormValues[] = [];

    render(
      <Screen>
        <ShipmentForm
          onSubmit={(values) => {
            submissions.push(values);
            return Promise.resolve();
          }}
          submitLabel="Create shipment"
        />
      </Screen>,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Origin" }), {
      target: { value: "Cape Town Depot" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Destination" }), {
      target: { value: "Stellenbosch Store" },
    });
    fireEvent.change(screen.getByLabelText(/Delivery window start/u), {
      target: { value: "2026-01-15T08:00" },
    });
    fireEvent.change(screen.getByLabelText(/Delivery window end/u), {
      target: { value: "2026-01-15T14:00" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create shipment" }));

    await waitFor(() => {
      expect(submissions).toEqual([]);
    });
    expect(screen.getByText("Select an origin from address search results.")).toBeInTheDocument();
    expect(
      screen.getByText("Select a destination from address search results."),
    ).toBeInTheDocument();
  });

  it("submits selected geocoded places with an established provider route", async () => {
    const submissions: ShipmentCreateFormValues[] = [];
    const fetchImpl = vi.fn((url: string) => {
      if (url.includes("q=Cape")) {
        return Promise.resolve({
          json: () =>
            Promise.resolve({
              features: [
                {
                  geometry: { coordinates: [18.4193922, -33.9137193] },
                  properties: {
                    city: "Cape Town",
                    country: "South Africa",
                    name: "MyCiTi Bus Depot",
                    osm_id: 123,
                    osm_type: "N",
                  },
                },
              ],
            }),
          ok: true,
        });
      }

      if (url.includes("q=Stellenbosch")) {
        return Promise.resolve({
          json: () =>
            Promise.resolve({
              features: [
                {
                  geometry: { coordinates: [18.8602, -33.9321] },
                  properties: {
                    city: "Stellenbosch",
                    country: "South Africa",
                    name: "Stellenbosch Store",
                    osm_id: 456,
                    osm_type: "N",
                  },
                },
              ],
            }),
          ok: true,
        });
      }

      return Promise.resolve({
        json: () =>
          Promise.resolve({
            routes: [
              {
                distance: 54_183.2,
                duration: 2_507.7,
                geometry: {
                  coordinates: [
                    [18.4193922, -33.9137193],
                    [18.5, -33.92],
                    [18.7, -33.93],
                    [18.8602, -33.9321],
                  ],
                },
              },
            ],
          }),
        ok: true,
      });
    });

    render(
      <Screen>
        <ShipmentForm
          fetchImpl={fetchImpl as unknown as typeof fetch}
          geocodingProvider={{ baseUrl: "https://photon.example.invalid/api", kind: "photon" }}
          onSubmit={(values) => {
            submissions.push(values);
            return Promise.resolve();
          }}
          routeGeometryProvider={{
            baseUrl: "https://router.example.invalid/route/v1/driving",
            kind: "osrm",
          }}
          submitLabel="Create shipment"
        />
      </Screen>,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Origin" }), {
      target: { value: "Cape" },
    });
    fireEvent.click(await screen.findByRole("option", { name: /MyCiTi Bus Depot/u }));
    fireEvent.change(screen.getByRole("textbox", { name: "Destination" }), {
      target: { value: "Stellenbosch" },
    });
    fireEvent.click(await screen.findByRole("option", { name: /Stellenbosch Store/u }));
    await screen.findByText("Route established");

    const deliveryWindowStartInput = screen.getByLabelText(/Delivery window start/u);
    const deliveryWindowEndInput = screen.getByLabelText(/Delivery window end/u);

    expect(deliveryWindowStartInput).toHaveAttribute("type", "datetime-local");
    expect(deliveryWindowEndInput).toHaveAttribute("type", "datetime-local");

    fireEvent.change(deliveryWindowStartInput, {
      target: { value: "2026-01-15T08:00" },
    });
    fireEvent.change(deliveryWindowEndInput, {
      target: { value: "2026-01-15T14:00" },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "Priority" }), {
      target: { value: "critical" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Contact reference" }), {
      target: { value: "NSR-PO-501" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create shipment" }));

    await waitFor(() => {
      expect(submissions).toEqual([
        {
          contactReference: "NSR-PO-501",
          deliveryWindowEnd: new Date("2026-01-15T14:00").toISOString(),
          deliveryWindowStart: new Date("2026-01-15T08:00").toISOString(),
          destinationName: "Stellenbosch Store, Stellenbosch, South Africa",
          destinationPlace: {
            coordinates: { latitude: -33.9321, longitude: 18.8602 },
            label: "Stellenbosch Store, Stellenbosch, South Africa",
            provider: "photon",
            providerPlaceId: "N:456",
          },
          originName: "MyCiTi Bus Depot, Cape Town, South Africa",
          originPlace: {
            coordinates: { latitude: -33.9137193, longitude: 18.4193922 },
            label: "MyCiTi Bus Depot, Cape Town, South Africa",
            provider: "photon",
            providerPlaceId: "N:123",
          },
          priority: "critical",
          routePlan: {
            checkpoints: [
              {
                coordinates: { latitude: -33.9137193, longitude: 18.4193922 },
                label: "MyCiTi Bus Depot, Cape Town, South Africa",
              },
              { coordinates: { latitude: -33.92, longitude: 18.5 }, label: "Route checkpoint 1" },
              { coordinates: { latitude: -33.93, longitude: 18.7 }, label: "Route checkpoint 2" },
              {
                coordinates: { latitude: -33.9321, longitude: 18.8602 },
                label: "Stellenbosch Store, Stellenbosch, South Africa",
              },
            ],
            distanceMeters: 54_183.2,
            durationSeconds: 2_507.7,
            geometry: [
              { latitude: -33.9137193, longitude: 18.4193922 },
              { latitude: -33.92, longitude: 18.5 },
              { latitude: -33.93, longitude: 18.7 },
              { latitude: -33.9321, longitude: 18.8602 },
            ],
            provider: "osrm",
            status: "established",
          },
        },
      ]);
    });
  });

  it("blocks invalid shipment values", async () => {
    const submissions: ShipmentCreateFormValues[] = [];

    render(
      <Screen>
        <ShipmentForm
          onSubmit={(values) => {
            submissions.push(values);
            return Promise.resolve();
          }}
          submitLabel="Create shipment"
        />
      </Screen>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Create shipment" }));

    await waitFor(() => {
      expect(submissions).toEqual([]);
    });
  });
});
