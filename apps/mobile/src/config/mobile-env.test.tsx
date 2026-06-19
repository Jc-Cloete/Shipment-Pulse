import {
  readMobilePublicConfigFromExpoExtra,
  readMobilePublicConfigFromRawEnv,
} from "./mobile-env";

const runtimeMobileConfig = {
  androidPackage: "com.shipmentpulse.mobile",
  appEnv: "production",
  appName: "Shipment Pulse",
  build: {
    builtAt: "2026-06-19T00:00:00Z",
    commit: "test-sha",
    version: "0.0.0",
  },
  clerkPublishableKey: "pk_test_runtime",
  convexUrl: "https://fortunate-hornet-43.convex.cloud",
  featureFlags: {
    componentGallery: false,
    demoMode: true,
    localTraceViewerLink: false,
  },
  iosBundleIdentifier: "com.shipmentpulse.mobile",
  mapProvider: {
    kind: "maplibre",
    styleUrls: {
      dark: "https://maps.example.invalid/dark.json",
      light: "https://maps.example.invalid/light.json",
    },
  },
  routeGeometryProvider: {
    baseUrl: "https://router.example.invalid/route/v1/driving",
    kind: "osrm",
  },
  scheme: "shipmentpulse",
  slug: "shipment-pulse",
  usesDevelopmentClerkKey: true,
};

describe("mobile runtime config", () => {
  it("reads Expo Constants embedded runtime config", () => {
    const mobileConfig = readMobilePublicConfigFromExpoExtra({
      mobileConfig: runtimeMobileConfig,
    });

    expect(mobileConfig?.appEnv).toBe("production");
    expect(mobileConfig?.convexUrl).toBe("https://fortunate-hornet-43.convex.cloud");
    expect(mobileConfig?.clerkPublishableKey).toBe("pk_test_runtime");
    expect(mobileConfig?.featureFlags.demoMode).toBe(true);
    expect(mobileConfig?.localAuthUrl).toBeUndefined();
    expect(mobileConfig?.mapProvider).toEqual({
      kind: "maplibre",
      styleUrls: {
        dark: "https://maps.example.invalid/dark.json",
        light: "https://maps.example.invalid/light.json",
      },
    });
    expect(mobileConfig?.routeGeometryProvider).toEqual({
      baseUrl: "https://router.example.invalid/route/v1/driving",
      kind: "osrm",
    });
    expect(mobileConfig?.telemetryCollectorUrl).toBeUndefined();
  });

  it("maps shared public map and route env values into mobile config", () => {
    const mobileConfig = readMobilePublicConfigFromRawEnv({
      APP_ENV: "local",
      PUBLIC_MAP_DARK_STYLE_URL: "https://maps.example.invalid/dark.json",
      PUBLIC_MAP_LIGHT_STYLE_URL: "https://maps.example.invalid/light.json",
      PUBLIC_ROUTE_GEOMETRY_URL: "https://router.example.invalid/route/v1/driving",
    });

    expect(mobileConfig.mapProvider).toEqual({
      kind: "maplibre",
      styleUrls: {
        dark: "https://maps.example.invalid/dark.json",
        light: "https://maps.example.invalid/light.json",
      },
    });
    expect(mobileConfig.routeGeometryProvider).toEqual({
      baseUrl: "https://router.example.invalid/route/v1/driving",
      kind: "osrm",
    });
  });
});
