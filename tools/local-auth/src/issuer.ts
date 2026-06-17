import { deterministicUsers } from "@starter/test";
import { exportJWK, importJWK, SignJWT, type CryptoKey, type JWK, type JSONWebKeySet } from "jose";

export const localAuthIssuer = "http://127.0.0.1:4522";
export const localAuthAudience = "shipment-pulse-local";
export const localAuthKeyId = "shipment-pulse-local-key-1";
export const localAuthIssuedAtSeconds = 1_704_067_200;
export const localAuthExpiresAtMs = 4_102_444_800_000;

export const localAuthUserIds = ["test-customer", "test-admin", "test-driver"] as const;
export type LocalAuthUserId = (typeof localAuthUserIds)[number];

const deterministicUserById = {
  "test-customer": deterministicUsers.customer,
  "test-admin": deterministicUsers.admin,
  "test-driver": deterministicUsers.driver,
} as const satisfies Record<
  LocalAuthUserId,
  (typeof deterministicUsers)[keyof typeof deterministicUsers]
>;

// This key is intentionally public in source and is unsafe for real environments.
// It exists only so local/test auth is deterministic and requires no cloud account.
const localOnlyPrivateJwk = {
  kty: "RSA",
  n: "nkK3sz3RqY-_742N56FaMBM2CPC5Jyzent-ULWfpV4crrtKXHx6kcjdGEGttXudUSL1vQEa_IgNdud3CiwxOeZ6EvY4opkxwMiA8dqV-l7vi3MBlKZDfYSY1zUK_kGj1bj9YjMPO9cGqTAlFuX2yRzcEf_Vny827tASSg-tZVGXnbcCC_GCMB6xcfzHSV5te7YGXy4nx-6--NYxmfk2onhFpnmmRF8c0zWtZ6KnUawbMBU13_zpkXdCLZTTC6NkygDrUH7uu6QB5e_-Sch9R4wcca_W-Sk77aySEs6g91mLrHX3ptwNlwweEfpvjtvcuwOP7TGYQ4FRbgFM4GdAXMw",
  e: "AQAB",
  d: "NS3qGJrfRwD81_xTANChQ6JQ9_Qb42QacnxiiFdwe276aMZu7ZAYZiDYtE_E8qz9D2xIY-rh8wX6iqhP5PV_sTJpHGEWm7r3wIBAkQXPYiFKfC9STwNVbImwbobNZDNAtYknsjVh6AbpuJ8tBMWOEIwWQQEvnbZGKpmWuiltXQRRsZ98id5lQkxegcscv-zV7vZQ22023DksJLVa5D8EmcAq1WCku8yfNQtzSU5faevkJ5ntMceW9WIP8rpLZeq2TIVeyARML7Lo5E_KbAWf3YB_Kcpu7KzJhWisdncIgrfdj_MAKXcc_VflOUpU7R7m9qJnnV8tVcvfuDCjNfgOsQ",
  p: "0vlUb12Q8L1zx2orJJ_KdpkdP4urhN07qPlSFECvYkwHvMZmOXGKssTSzu0ax4dFwBNCm3YosXHpQlk4mWtKl0ulLcJrWQCZn6ZD0TRyO7ComwhwsB1LhNPV50aE5cFPPhwuMwPWRy3hskFyIpo94ca82blJNSXPShNDLNBVVL0",
  q: "wAleK-xuG8IrXgaF2M99JC0Y8uJ_hL85JCmuOXwRQbs7lcMqEyDEwu0_MPmiD1-6d1c5JFVOgs6Y5VgH_p2vwey5amlGVgA4QIlxpnWu_pXfaoIHGsmUMGAWWkq2IUNQ0ZQmBqw1t2tbrwaCPUVRxRDr43pXw6dw8Izu_YQrcq8",
  dp: "0lfOLD6QbMWmspKSszAxjy83bwzVFGHywpTZleGsOwfsyvTQJMOkcno0aCUUBw1CqK9LQG59QfV9iC4mdSf4tYGxDT-DAbjMcdU2VlXA8uw-Hlw65gw_KA6AfNbdV6j1VcqI8UoJEOyY0r3XitJXkkwwK69FYxzwYD12Qy7vdM0",
  dq: "KXrciIhNUFmknG60Qpyu3z2OgghCmx3i7djC9U_DOnuC51p8oB0X4zLzz1RcmQ2IbXa9tQdoKgEOLZvSPkE5UZ4cfsu2kaUCgY4uqlIJNpyQ4aSsfDDGfZyDt4UjyhOMRXjGrfJMuA3MhAXX4_wxKWv6R-yJQI3Oa2dFyCTgbak",
  qi: "mqjOWhQtFH13gCqTKerroE0_Lib1OB1VuNith5QWPTKee05fSzrU8Dm_-7gMmzYJJX9JosjKuxJCI5TaZmSd7WZf5iSyQlGOkeo0xVoVR8zoIQ62HbRrB94uRIeB-PlBX63bo2GmuoDd3uLH4iXyrJdt3cAK9MMQoJCn5U_rgmA",
} as const satisfies JWK;

export function isLocalAuthUserId(value: string): value is LocalAuthUserId {
  return localAuthUserIds.includes(value as LocalAuthUserId);
}

export async function createLocalAuthToken(userId: LocalAuthUserId): Promise<string> {
  const privateKey = await importLocalAuthPrivateKey();
  const user = deterministicUserById[userId];

  return await new SignJWT({
    email: user.email,
    name: user.displayName,
    provider: user.externalAuthProvider,
  })
    .setProtectedHeader({ alg: "RS256", kid: localAuthKeyId, typ: "JWT" })
    .setIssuer(localAuthIssuer)
    .setAudience(localAuthAudience)
    .setSubject(user.externalAuthId)
    .setIssuedAt(localAuthIssuedAtSeconds)
    .setExpirationTime(Math.floor(localAuthExpiresAtMs / 1000))
    .sign(privateKey);
}

export async function createLocalAuthJwks(): Promise<JSONWebKeySet> {
  const publicJwk = await exportJWK(await importLocalAuthPublicKey());
  return {
    keys: [
      {
        ...publicJwk,
        alg: "RS256",
        kid: localAuthKeyId,
        use: "sig",
      },
    ],
  };
}

export async function importLocalAuthPublicKey(): Promise<CryptoKey> {
  return await importRsaJwk(toPublicJwk(), "public");
}

async function importLocalAuthPrivateKey(): Promise<CryptoKey> {
  return await importRsaJwk(localOnlyPrivateJwk, "private");
}

async function importRsaJwk(jwk: JWK, label: "public" | "private"): Promise<CryptoKey> {
  const key = await importJWK(jwk, "RS256");

  if (key instanceof Uint8Array) {
    throw new Error(`Expected ${label} RSA JWK to import as CryptoKey`);
  }

  return key;
}

function toPublicJwk(): JWK {
  return {
    kty: localOnlyPrivateJwk.kty,
    n: localOnlyPrivateJwk.n,
    e: localOnlyPrivateJwk.e,
  };
}
