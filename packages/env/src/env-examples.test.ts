import { describe, expect, it } from "vitest";
import { envMatrix } from "./env-matrix.js";
import { buildEnvContractMarkdown, buildEnvExample, envExampleTargets } from "./env-examples.js";

describe("env example generation", () => {
  it("covers every required Phase 8 variable with fake examples", () => {
    expect(envMatrix.map((entry) => entry.name)).toEqual([
      "APP_ENV",
      "PUBLIC_CONVEX_URL",
      "PUBLIC_CLERK_PUBLISHABLE_KEY",
      "PUBLIC_DEMO_MODE",
      "ALLOW_DEMO_SEED",
      "CLERK_SECRET_KEY",
      "CLERK_JWT_ISSUER_DOMAIN",
      "CLERK_JWT_APPLICATION_ID",
      "LOCAL_AUTH_ISSUER",
      "LOCAL_AUTH_JWKS_URL",
      "LOCAL_AUTH_URL",
      "PUBLIC_TELEMETRY_COLLECTOR_URL",
      "PUBLIC_GEOCODING_URL",
      "PUBLIC_MAP_STYLE_URL",
      "PUBLIC_MAP_LIGHT_STYLE_URL",
      "PUBLIC_MAP_DARK_STYLE_URL",
      "PUBLIC_ROUTE_GEOMETRY_URL",
      "VERCEL_PROJECT_ID",
      "VERCEL_ORG_ID",
      "EAS_PROJECT_ID",
      "MOBILE_APP_SCHEME",
      "MOBILE_IOS_BUNDLE_IDENTIFIER",
      "MOBILE_ANDROID_PACKAGE",
      "GIT_SHA",
      "BUILD_TIME",
    ]);
    expect(envMatrix.every((entry) => entry.example.length > 0)).toBe(true);
    expect(envMatrix.filter((entry) => entry.visibility === "secret")).toEqual([
      expect.objectContaining({ example: "replace-with-clerk-secret-key" }),
    ]);
  });

  it("builds scoped env examples without real-looking secrets", () => {
    expect(envExampleTargets.map((target) => target.path)).toEqual([
      ".env.example",
      "apps/web/.env.example",
      "apps/mobile/.env.example",
      "convex/.env.example",
    ]);

    const rootExample = buildEnvExample("root");
    expect(rootExample).toContain("CLERK_SECRET_KEY=replace-with-clerk-secret-key");
    expect(rootExample).not.toContain("sk_live_");
    expect(rootExample).not.toContain("pk_live_");
  });

  it("builds the generated env contract from matrix metadata", () => {
    const contract = buildEnvContractMarkdown();
    expect(contract).toContain("| `APP_ENV`");
    expect(contract).toContain("Provider destination");
    expect(contract).toContain("Vercel preview/production env");
  });
});
