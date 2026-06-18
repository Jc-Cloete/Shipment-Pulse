import { devices, defineConfig } from "@playwright/test";

const baseUrl = "http://127.0.0.1:5173";

export default defineConfig({
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  outputDir: "../../test-results/web",
  projects: [
    {
      name: "chromium-desktop",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
    {
      name: "chromium-mobile",
      use: {
        ...devices["Pixel 7"],
      },
    },
  ],
  reporter: [["list"]],
  testDir: "./e2e",
  timeout: 60_000,
  use: {
    baseURL: baseUrl,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command:
      "VITE_PUBLIC_GEOCODING_URL=http://127.0.0.1:5173/__e2e-geocode VITE_PUBLIC_ROUTE_GEOMETRY_URL=http://127.0.0.1:5173/__e2e-route pnpm dev",
    reuseExistingServer: true,
    timeout: 30_000,
    url: baseUrl,
  },
  workers: 1,
});
