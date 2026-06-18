import { describe, expect, it } from "vitest";
import { canSeedData, readConvexAuthEnv } from "./env.js";

describe("readConvexAuthEnv", () => {
  it("does not read Clerk variables in local mode", () => {
    const env = createTrackedEnv(
      {
        APP_ENV: "local",
        LOCAL_AUTH_ISSUER: "http://127.0.0.1:4522",
        LOCAL_AUTH_JWKS_URL: "http://127.0.0.1:4522/.well-known/jwks.json",
      },
      ["APP_ENV", "LOCAL_AUTH_ISSUER", "LOCAL_AUTH_JWKS_URL"],
    );

    expect(readConvexAuthEnv(env)).toEqual({
      appEnv: "local",
      localAuthIssuer: "http://127.0.0.1:4522",
      localAuthJwksUrl: "http://127.0.0.1:4522/.well-known/jwks.json",
    });
  });

  it("does not read local auth variables in staging mode", () => {
    const env = createTrackedEnv(
      {
        APP_ENV: "staging",
        CLERK_JWT_ISSUER_DOMAIN: "https://example.clerk.accounts.dev",
        CLERK_JWT_APPLICATION_ID: "convex",
      },
      ["APP_ENV", "CLERK_JWT_ISSUER_DOMAIN", "CLERK_JWT_APPLICATION_ID"],
    );

    expect(readConvexAuthEnv(env)).toEqual({
      appEnv: "staging",
      clerkIssuerDomain: "https://example.clerk.accounts.dev",
      clerkApplicationId: "convex",
    });
  });
});

describe("canSeedData", () => {
  it("allows local and test seed data", () => {
    expect(canSeedData({ APP_ENV: "local" })).toBe(true);
    expect(canSeedData({ APP_ENV: "test" })).toBe(true);
  });

  it("allows staging seed data only when demo mode is enabled", () => {
    expect(canSeedData({ APP_ENV: "staging", PUBLIC_DEMO_MODE: "true" })).toBe(true);
    expect(canSeedData({ APP_ENV: "staging", PUBLIC_DEMO_MODE: "false" })).toBe(false);
  });

  it("blocks production seed data when explicit seed allow is missing", () => {
    expect(canSeedData({ APP_ENV: "production", PUBLIC_DEMO_MODE: "true" })).toBe(false);
  });

  it("allows production seed data only when demo mode and explicit seed allow are enabled", () => {
    expect(
      canSeedData({
        ALLOW_DEMO_SEED: "true",
        APP_ENV: "production",
        PUBLIC_DEMO_MODE: "true",
      }),
    ).toBe(true);
    expect(
      canSeedData({
        ALLOW_DEMO_SEED: "false",
        APP_ENV: "production",
        PUBLIC_DEMO_MODE: "true",
      }),
    ).toBe(false);
  });
});

function createTrackedEnv(
  values: Record<string, string | undefined>,
  allowedKeys: readonly string[],
): Record<string, string | undefined> {
  const allowedKeySet = new Set(allowedKeys);

  return new Proxy(values, {
    get(target, property): string | undefined {
      if (typeof property !== "string") {
        return undefined;
      }

      if (!allowedKeySet.has(property)) {
        throw new Error(`Unexpected env read: ${property}`);
      }

      return target[property];
    },
  });
}
