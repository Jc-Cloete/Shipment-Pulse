import { jwtVerify } from "jose";
import { describe, expect, it } from "vitest";
import { createLocalAuthApp } from "./server.js";
import {
  createLocalAuthJwks,
  createLocalAuthToken,
  importLocalAuthPublicKey,
  isLocalAuthUserId,
  localAuthAudience,
  localAuthIssuer,
  localAuthKeyId,
} from "./issuer.js";

describe("local auth issuer", () => {
  it("publishes the deterministic local key id", async () => {
    const jwks = await createLocalAuthJwks();

    expect(jwks.keys).toHaveLength(1);
    expect(jwks.keys[0]?.kid).toBe(localAuthKeyId);
  });

  it("creates a signed local token for deterministic shipment roles", async () => {
    const token = await createLocalAuthToken("test-driver");
    const publicKey = await importLocalAuthPublicKey();
    const result = await jwtVerify(token, publicKey, {
      issuer: localAuthIssuer,
      audience: localAuthAudience,
    });

    expect(result.payload.iss).toBe(localAuthIssuer);
    expect(result.payload.aud).toBe(localAuthAudience);
    expect(result.payload.sub).toBe("test-driver");
    expect(result.payload["email"]).toBe("driver@example.test");
  });

  it("rejects unknown user ids", () => {
    expect(isLocalAuthUserId("test-customer")).toBe(true);
    expect(isLocalAuthUserId("test-admin")).toBe(true);
    expect(isLocalAuthUserId("test-driver")).toBe(true);
    expect(isLocalAuthUserId("test-user-a")).toBe(false);
    expect(isLocalAuthUserId("unknown-user")).toBe(false);
  });

  it("serves health, jwks, and token endpoints without arbitrary claims", async () => {
    const app = createLocalAuthApp();

    const health = await app(new Request("http://127.0.0.1:4522/health"));
    const jwks = await app(new Request("http://127.0.0.1:4522/.well-known/jwks.json"));
    const token = await app(
      new Request("http://127.0.0.1:4522/token", {
        body: JSON.stringify({ userId: "test-customer", admin: true }),
        headers: { "content-type": "application/json" },
        method: "POST",
      }),
    );
    const invalid = await app(
      new Request("http://127.0.0.1:4522/token", {
        body: JSON.stringify({ userId: "unknown-user" }),
        headers: { "content-type": "application/json" },
        method: "POST",
      }),
    );

    await expect(health.json()).resolves.toEqual({ ok: true });
    await expect(jwks.json()).resolves.toMatchObject({ keys: [{ kid: localAuthKeyId }] });
    await expect(token.json()).resolves.toMatchObject({ expiresAt: 4102444800000 });
    expect(invalid.status).toBe(400);
  });

  it("allows browser requests from local web origins only", async () => {
    const app = createLocalAuthApp();
    const preflight = await app(
      new Request("http://127.0.0.1:4522/token", {
        headers: {
          "access-control-request-method": "POST",
          origin: "http://127.0.0.1:5173",
        },
        method: "OPTIONS",
      }),
    );
    const disallowed = await app(
      new Request("http://127.0.0.1:4522/token", {
        headers: { origin: "https://example.com" },
        method: "OPTIONS",
      }),
    );

    expect(preflight.status).toBe(204);
    expect(preflight.headers.get("access-control-allow-origin")).toBe("http://127.0.0.1:5173");
    expect(preflight.headers.get("access-control-allow-methods")).toBe("GET, POST, OPTIONS");
    expect(disallowed.headers.get("access-control-allow-origin")).toBeNull();
  });
});
