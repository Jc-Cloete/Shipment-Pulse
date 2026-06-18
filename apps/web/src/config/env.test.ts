import { describe, expect, it } from "vitest";
import { readWebPublicConfigFromImportMeta } from "./env.js";

describe("readWebPublicConfigFromImportMeta", () => {
  it("defaults maps to the deterministic renderer when no style URL is configured", () => {
    expect(readWebPublicConfigFromImportMeta({}).mapProvider).toEqual({
      kind: "deterministic",
    });
  });

  it("enables MapLibre when a public map style URL is configured", () => {
    expect(
      readWebPublicConfigFromImportMeta({
        VITE_PUBLIC_MAP_STYLE_URL: "https://maps.example.invalid/style.json",
      }).mapProvider,
    ).toEqual({
      kind: "maplibre",
      styleUrls: {
        dark: "https://maps.example.invalid/style.json",
        light: "https://maps.example.invalid/style.json",
      },
    });
  });

  it("supports separate light and dark MapLibre styles", () => {
    expect(
      readWebPublicConfigFromImportMeta({
        VITE_PUBLIC_MAP_DARK_STYLE_URL: "https://maps.example.invalid/dark.json",
        VITE_PUBLIC_MAP_LIGHT_STYLE_URL: "https://maps.example.invalid/light.json",
      }).mapProvider,
    ).toEqual({
      kind: "maplibre",
      styleUrls: {
        dark: "https://maps.example.invalid/dark.json",
        light: "https://maps.example.invalid/light.json",
      },
    });
  });

  it("enables an OSRM-compatible route geometry provider when configured", () => {
    expect(
      readWebPublicConfigFromImportMeta({
        VITE_PUBLIC_ROUTE_GEOMETRY_URL: "https://router.example.invalid/route/v1/driving",
      }).routeGeometryProvider,
    ).toEqual({
      baseUrl: "https://router.example.invalid/route/v1/driving",
      kind: "osrm",
    });
  });

  it("enables a Photon-compatible geocoding provider when configured", () => {
    expect(
      readWebPublicConfigFromImportMeta({
        VITE_PUBLIC_GEOCODING_URL: "https://photon.example.invalid/api",
      }).geocodingProvider,
    ).toEqual({
      baseUrl: "https://photon.example.invalid/api",
      kind: "photon",
    });
  });

  it("allows telemetry to be disabled explicitly outside local and test", () => {
    expect(
      readWebPublicConfigFromImportMeta({
        VITE_APP_ENV: "production",
        VITE_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_live_production",
        VITE_PUBLIC_TELEMETRY_COLLECTOR_URL: "disabled",
      }).telemetryCollectorUrl,
    ).toBeUndefined();
  });

  it("keeps production bootable with Clerk development keys while flagging the diagnostic state", () => {
    expect(
      readWebPublicConfigFromImportMeta({
        VITE_APP_ENV: "production",
        VITE_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_development",
        VITE_PUBLIC_TELEMETRY_COLLECTOR_URL: "disabled",
      }).usesDevelopmentClerkKey,
    ).toBe(true);
  });
});
