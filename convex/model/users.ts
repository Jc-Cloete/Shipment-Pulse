import type { UserIdentity } from "convex/server";
import type { Doc, Id } from "../_generated/dataModel.js";
import type { MutationCtx, QueryCtx } from "../_generated/server.js";
import { normalizeOptionalProfileField, type ExternalAuthProvider } from "../validators/users.js";

const localAuthIssuer = "http://127.0.0.1:4522";
const convexTestIssuer = "https://convex.test";

export type UserDoc = Doc<"users">;

export type SafeIdentityProfile = {
  readonly externalAuthProvider: ExternalAuthProvider;
  readonly externalAuthId: string;
  readonly email?: string;
  readonly displayName?: string;
  readonly imageUrl?: string;
};

export async function getCurrentUser(ctx: QueryCtx | MutationCtx): Promise<UserDoc | null> {
  const identity = await ctx.auth.getUserIdentity();

  if (identity === null) {
    return null;
  }

  const profile = identityToSafeProfile(identity);
  return await getUserByExternalAuth(ctx, profile.externalAuthProvider, profile.externalAuthId);
}

export async function requireCurrentUser(ctx: QueryCtx | MutationCtx): Promise<UserDoc> {
  const user = await getCurrentUser(ctx);

  if (user === null) {
    throw new Error("Auth required");
  }

  return user;
}

export async function ensureUserForIdentity(
  ctx: MutationCtx,
  input: SafeIdentityProfile,
): Promise<Id<"users">> {
  const timestampMs = Date.now();
  const existingUser = await getUserByExternalAuth(
    ctx,
    input.externalAuthProvider,
    input.externalAuthId,
  );
  const profileFields = safeProfileFieldsFromInput(input);

  if (existingUser !== null) {
    await ctx.db.patch(existingUser._id, {
      ...profileFields,
      lastSeenAt: timestampMs,
      updatedAt: timestampMs,
    });

    return existingUser._id;
  }

  return await ctx.db.insert("users", {
    externalAuthProvider: input.externalAuthProvider,
    externalAuthId: input.externalAuthId,
    ...profileFields,
    lastSeenAt: timestampMs,
    createdAt: timestampMs,
    updatedAt: timestampMs,
  });
}

export function identityToSafeProfile(identity: UserIdentity): SafeIdentityProfile {
  const email = normalizeOptionalProfileField(identity.email);
  const displayName = normalizeOptionalProfileField(
    identity.name ?? identity.preferredUsername ?? identity.nickname,
  );
  const imageUrl = normalizeOptionalProfileField(identity.pictureUrl ?? identity.profileUrl);

  return {
    externalAuthProvider: providerFromIdentity(identity),
    externalAuthId: identity.subject,
    ...(email === undefined ? {} : { email }),
    ...(displayName === undefined ? {} : { displayName }),
    ...(imageUrl === undefined ? {} : { imageUrl }),
  };
}

async function getUserByExternalAuth(
  ctx: QueryCtx | MutationCtx,
  externalAuthProvider: ExternalAuthProvider,
  externalAuthId: string,
): Promise<UserDoc | null> {
  return await ctx.db
    .query("users")
    .withIndex("by_external_auth", (query) =>
      query.eq("externalAuthProvider", externalAuthProvider).eq("externalAuthId", externalAuthId),
    )
    .unique();
}

function providerFromIdentity(identity: UserIdentity): ExternalAuthProvider {
  if (identity.issuer === localAuthIssuer || identity.issuer === convexTestIssuer) {
    return "test";
  }

  return "clerk";
}

function safeProfileFieldsFromInput(
  input: SafeIdentityProfile,
): Pick<SafeIdentityProfile, "email" | "displayName" | "imageUrl"> {
  return {
    ...(input.email === undefined ? {} : { email: input.email }),
    ...(input.displayName === undefined ? {} : { displayName: input.displayName }),
    ...(input.imageUrl === undefined ? {} : { imageUrl: input.imageUrl }),
  };
}
