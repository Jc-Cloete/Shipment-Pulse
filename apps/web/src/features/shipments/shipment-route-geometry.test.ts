import { describe, expect, it, vi } from "vitest";
import { fetchShipmentRouteGeometry } from "./shipment-route-geometry.js";

describe("fetchShipmentRouteGeometry", () => {
  it("requests full GeoJSON route geometry from an OSRM-compatible provider", async () => {
    const fetchImpl = vi.fn((): Promise<Response> => {
      return Promise.resolve(
        new Response(
          JSON.stringify(
            routeResponse([
              [18.4233, -33.9189],
              [18.5125, -33.905],
              [18.8602, -33.9321],
            ]),
          ),
        ),
      );
    });

    await expect(
      fetchShipmentRouteGeometry({
        checkpoints: routeCheckpoints(),
        fetchImpl,
        provider: {
          baseUrl: "https://router.example.invalid/route/v1/driving",
          kind: "osrm",
        },
      }),
    ).resolves.toEqual([
      { latitude: -33.9189, longitude: 18.4233 },
      { latitude: -33.905, longitude: 18.5125 },
      { latitude: -33.9321, longitude: 18.8602 },
    ]);

    expect(fetchImpl).toHaveBeenCalledWith(
      "https://router.example.invalid/route/v1/driving/18.4233,-33.9189;18.8602,-33.9321?overview=full&geometries=geojson&steps=false",
      {},
    );
  });

  it("passes an abort signal to the route provider", async () => {
    const abortController = new AbortController();
    const fetchImpl = vi.fn((): Promise<Response> => {
      return Promise.resolve(
        new Response(
          JSON.stringify(
            routeResponse([
              [18.4233, -33.9189],
              [18.8602, -33.9321],
            ]),
          ),
        ),
      );
    });

    await fetchShipmentRouteGeometry({
      checkpoints: routeCheckpoints(),
      fetchImpl,
      provider: {
        baseUrl: "https://router.example.invalid/route/v1/driving",
        kind: "osrm",
      },
      signal: abortController.signal,
    });

    expect(fetchImpl).toHaveBeenCalledWith(expect.any(String), {
      signal: abortController.signal,
    });
  });

  it("returns undefined when no route provider is configured", async () => {
    await expect(
      fetchShipmentRouteGeometry({
        checkpoints: routeCheckpoints(),
        fetchImpl: vi.fn(),
        provider: { kind: "none" },
      }),
    ).resolves.toBeUndefined();
  });
});

function routeCheckpoints() {
  return [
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
}

function routeResponse(coordinates: readonly (readonly [number, number])[]) {
  return {
    code: "Ok",
    routes: [
      {
        geometry: {
          coordinates,
          type: "LineString",
        },
      },
    ],
  };
}
