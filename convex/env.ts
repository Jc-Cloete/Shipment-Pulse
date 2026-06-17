import { appEnvSchema, type AppEnv } from "@starter/env";

const defaultLocalAuthIssuer = "http://127.0.0.1:4522";
const defaultLocalAuthJwksUrl = `${defaultLocalAuthIssuer}/.well-known/jwks.json`;

export type ConvexAuthEnv = {
  readonly appEnv: AppEnv;
  readonly clerkIssuerDomain?: string;
  readonly clerkApplicationId?: string;
  readonly localAuthIssuer?: string;
  readonly localAuthJwksUrl?: string;
};

export function readConvexAuthEnvFromProcess(): ConvexAuthEnv {
  return readConvexAuthEnv(process.env);
}

export function readAppEnvFromProcess(): AppEnv {
  return appEnvSchema.parse(process.env["APP_ENV"] ?? "local");
}

export function readDemoModeFromProcess(): boolean {
  const appEnv = readAppEnvFromProcess();
  const rawValue = process.env["PUBLIC_DEMO_MODE"];

  if (rawValue === "true") {
    return true;
  }

  if (rawValue === "false") {
    return false;
  }

  return appEnv !== "production";
}

export function readConvexAuthEnv(rawEnv: Record<string, string | undefined>): ConvexAuthEnv {
  const appEnv = appEnvSchema.parse(rawEnv["APP_ENV"] ?? "local");

  if (appEnv === "local" || appEnv === "test") {
    const localAuthIssuer = rawEnv["LOCAL_AUTH_ISSUER"] ?? defaultLocalAuthIssuer;

    return {
      appEnv,
      localAuthIssuer,
      localAuthJwksUrl: rawEnv["LOCAL_AUTH_JWKS_URL"] ?? defaultLocalAuthJwksUrl,
    };
  }

  return {
    appEnv,
    ...(rawEnv["CLERK_JWT_ISSUER_DOMAIN"] === undefined
      ? {}
      : { clerkIssuerDomain: rawEnv["CLERK_JWT_ISSUER_DOMAIN"] }),
    ...(rawEnv["CLERK_JWT_APPLICATION_ID"] === undefined
      ? {}
      : { clerkApplicationId: rawEnv["CLERK_JWT_APPLICATION_ID"] }),
  };
}
