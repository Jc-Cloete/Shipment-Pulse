import { describe, expect, it, vi } from "vitest";
import { establishShipmentRoute } from "./shipment-route-establishment.js";

const origin = {
  coordinates: { latitude: -33.9137193, longitude: 18.4193922 },
  label: "MyCiTi Bus Depot, Cape Town, South Africa",
  provider: "photon" as const,
  providerPlaceId: "N:123",
};

const destination = {
  coordinates: { latitude: -33.9321, longitude: 18.8602 },
  label: "Stellenbosch Store, Stellenbosch, South Africa",
  provider: "photon" as const,
  providerPlaceId: "N:456",
};

describe("establishShipmentRoute", () => {
  it("returns OSRM route geometry and sampled real route checkpoints", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      json: () =>
        Promise.resolve({
          code: "Ok",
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
                type: "LineString",
              },
            },
          ],
        }),
      ok: true,
    });

    await expect(
      establishShipmentRoute({
        destination,
        fetchImpl,
        origin,
        provider: {
          baseUrl: "https://router.example.invalid/route/v1/driving",
          kind: "osrm",
        },
      }),
    ).resolves.toEqual({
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
    });
    expect(fetchImpl).toHaveBeenCalledWith(
      "https://router.example.invalid/route/v1/driving/18.4193922,-33.9137193;18.8602,-33.9321?overview=full&geometries=geojson&steps=false",
      {},
    );
  });

  it("returns an explicit unavailable state when no provider route exists", async () => {
    await expect(
      establishShipmentRoute({
        destination,
        fetchImpl: vi.fn().mockResolvedValue({ ok: false }),
        origin,
        provider: {
          baseUrl: "https://router.example.invalid/route/v1/driving",
          kind: "osrm",
        },
      }),
    ).resolves.toEqual({
      provider: "osrm",
      reason: "Route provider did not return a drivable route for the selected addresses.",
      status: "unavailable",
    });
  });
});
