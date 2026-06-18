import { describe, expect, it, vi } from "vitest";
import { searchAddressSuggestions } from "./address-geocoding.js";

describe("searchAddressSuggestions", () => {
  it("parses Photon places into selectable geocoded addresses", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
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
                state: "Western Cape",
              },
              type: "Feature",
            },
          ],
          type: "FeatureCollection",
        }),
      ok: true,
    });

    await expect(
      searchAddressSuggestions({
        fetchImpl,
        provider: { baseUrl: "https://photon.example.invalid/api", kind: "photon" },
        query: "Cape Town depot",
      }),
    ).resolves.toEqual([
      {
        coordinates: { latitude: -33.9137193, longitude: 18.4193922 },
        label: "MyCiTi Bus Depot, Cape Town, Western Cape, South Africa",
        provider: "photon",
        providerPlaceId: "N:123",
      },
    ]);
    expect(fetchImpl).toHaveBeenCalledWith(
      "https://photon.example.invalid/api?q=Cape%20Town%20depot&limit=6",
      {},
    );
  });

  it("returns no suggestions when geocoding is disabled or the provider fails", async () => {
    await expect(
      searchAddressSuggestions({
        fetchImpl: vi.fn(),
        provider: { kind: "none" },
        query: "Cape Town",
      }),
    ).resolves.toEqual([]);

    await expect(
      searchAddressSuggestions({
        fetchImpl: vi.fn().mockResolvedValue({ ok: false }),
        provider: { baseUrl: "https://photon.example.invalid/api", kind: "photon" },
        query: "Cape Town",
      }),
    ).resolves.toEqual([]);
  });
});
