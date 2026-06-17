import { describe, expect, it } from "vitest";
import { localAuthTokenEndpoint } from "./local-auth.js";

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
});
