import { readMobilePublicConfigFromExpoExtra } from "./mobile-env";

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
    expect(mobileConfig?.telemetryCollectorUrl).toBeUndefined();
  });
});
