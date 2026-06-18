import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchLocalAuthAccessToken, localAuthTokenEndpoint } from "./local-auth.js";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("localAuthTokenEndpoint", () => {
  it("uses the same-origin web proxy for local and test token requests", () => {
    expect(
      localAuthTokenEndpoint({
        appEnv: "local",
        localAuthUrl: "http://192.0.2.10:4522",
      }),
    ).toBe("/__local-auth/token");
    expect(
      localAuthTokenEndpoint({
        appEnv: "test",
        localAuthUrl: "http://127.0.0.1:4522",
      }),
    ).toBe("/__local-auth/token");
  });

  it("keeps the configured issuer URL available outside local auth mode", () => {
    expect(
      localAuthTokenEndpoint({
        appEnv: "staging",
        localAuthUrl: "http://127.0.0.1:4522",
      }),
    ).toBe("http://127.0.0.1:4522/token");
  });

  it("falls back to the direct local issuer when the same-origin proxy misses", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: "unavailable" }), { status: 503 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ token: "local-token" }), { status: 200 }),
      );

    await expect(
      fetchLocalAuthAccessToken("test-admin", {
        appEnv: "test",
        localAuthUrl: "http://127.0.0.1:4522",
      }),
    ).resolves.toBe("local-token");

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "/__local-auth/token",
      expect.objectContaining({ method: "POST" }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "http://127.0.0.1:4522/token",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("retries transient local token failures", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new Error("connection reset"))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: "unavailable" }), { status: 503 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ token: "retried-token" }), { status: 200 }),
      );

    await expect(
      fetchLocalAuthAccessToken("test-driver", {
        appEnv: "staging",
        localAuthUrl: "http://127.0.0.1:4522",
      }),
    ).resolves.toBe("retried-token");
  });
});
