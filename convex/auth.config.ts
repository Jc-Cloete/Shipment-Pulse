import type { AuthConfig } from "convex/server";
import { readConvexAuthEnvFromProcess } from "./env.js";

const authEnv = readConvexAuthEnvFromProcess();

const providers: AuthConfig["providers"] = [];

if (authEnv.appEnv === "local" || authEnv.appEnv === "test") {
  if (authEnv.localAuthIssuer === undefined || authEnv.localAuthJwksUrl === undefined) {
    throw new Error(
      "LOCAL_AUTH_ISSUER and LOCAL_AUTH_JWKS_URL are required in local/test Convex auth",
    );
  }

  providers.push({
    type: "customJwt",
    applicationID: "shipment-pulse-local",
    issuer: authEnv.localAuthIssuer,
    jwks: authEnv.localAuthJwksUrl,
    algorithm: "RS256",
  });
}

if (authEnv.appEnv === "staging" || authEnv.appEnv === "production") {
  if (authEnv.clerkIssuerDomain === undefined || authEnv.clerkApplicationId === undefined) {
    throw new Error("Clerk JWT issuer and application id are required outside local/test");
  }

  providers.push({
    domain: authEnv.clerkIssuerDomain,
    applicationID: authEnv.clerkApplicationId,
  });
}

export default { providers } satisfies AuthConfig;
