import type { UserIdentity } from "convex/server";
import type { Doc, Id } from "../_generated/dataModel.js";
import type { MutationCtx, QueryCtx } from "../_generated/server.js";
import {
  demoMembershipRoles,
  normalizeOptionalProfileField,
  type DemoMembershipRole,
  type ExternalAuthProvider,
} from "../validators/users.js";

const localAuthIssuer = "http://127.0.0.1:4522";
const convexTestIssuer = "https://convex.test";

export type UserDoc = Doc<"users">;
export type DemoAccessSummary = {
  readonly membershipIds: readonly Id<"memberships">[];
  readonly roles: readonly DemoMembershipRole[];
  readonly userId: Id<"users">;
};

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

export async function getDemoAccessForUser(
  ctx: QueryCtx | MutationCtx,
  userId: Id<"users">,
): Promise<DemoAccessSummary> {
  const memberships = await ctx.db
    .query("memberships")
    .withIndex("by_user", (query) => query.eq("userId", userId))
    .collect();
  const demoMemberships = memberships.filter((membership) =>
    demoMembershipRoles.includes(membership.role),
  );

  return {
    membershipIds: demoMemberships.map((membership) => membership._id),
    roles: sortDemoRoles(demoMemberships.map((membership) => membership.role)),
    userId,
  };
}

export async function grantDemoMembershipRoles(
  ctx: MutationCtx,
  userId: Id<"users">,
  roles: readonly DemoMembershipRole[],
): Promise<DemoAccessSummary> {
  const uniqueRoles = sortDemoRoles(roles);
  const selectedRoleSet = new Set(uniqueRoles);

  if (uniqueRoles.length === 0) {
    throw new Error("Choose at least one demo role");
  }

  const existingMemberships = await ctx.db
    .query("memberships")
    .withIndex("by_user", (query) => query.eq("userId", userId))
    .collect();
  const staleDemoMemberships = existingMemberships.filter(
    (membership) =>
      demoMembershipRoles.includes(membership.role) && !selectedRoleSet.has(membership.role),
  );

  for (const membership of staleDemoMemberships) {
    await ctx.db.delete(membership._id);
  }

  const membershipIds: Id<"memberships">[] = [];

  for (const role of uniqueRoles) {
    const organizationId = await ensureDemoOrganizationForRole(ctx, role);
    membershipIds.push(await ensureDemoMembership(ctx, organizationId, userId, role));
  }

  return {
    membershipIds,
    roles: uniqueRoles,
    userId,
  };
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

async function ensureDemoOrganizationForRole(
  ctx: MutationCtx,
  role: DemoMembershipRole,
): Promise<Id<"organizations">> {
  const input =
    role === "customer"
      ? { displayName: "Northstar Retail Demo", organizationType: "customer" as const }
      : { displayName: "Shipment Pulse Dispatch", organizationType: "internal" as const };
  const existingOrganization = await ctx.db
    .query("organizations")
    .withIndex("by_type", (query) => query.eq("organizationType", input.organizationType))
    .collect()
    .then(
      (organizations) =>
        organizations.find((organization) => organization.displayName === input.displayName) ??
        null,
    );

  if (existingOrganization !== null) {
    return existingOrganization._id;
  }

  const timestampMs = Date.now();
  return await ctx.db.insert("organizations", {
    displayName: input.displayName,
    organizationType: input.organizationType,
    createdAt: timestampMs,
    updatedAt: timestampMs,
  });
}

async function ensureDemoMembership(
  ctx: MutationCtx,
  organizationId: Id<"organizations">,
  userId: Id<"users">,
  role: DemoMembershipRole,
): Promise<Id<"memberships">> {
  const existingMembership = await ctx.db
    .query("memberships")
    .withIndex("by_user", (query) => query.eq("userId", userId))
    .collect()
    .then((memberships) => memberships.find((membership) => membership.role === role) ?? null);

  if (existingMembership !== null) {
    await ctx.db.patch(existingMembership._id, {
      organizationId,
      updatedAt: Date.now(),
    });

    return existingMembership._id;
  }

  const timestampMs = Date.now();
  return await ctx.db.insert("memberships", {
    organizationId,
    role,
    userId,
    createdAt: timestampMs,
    updatedAt: timestampMs,
  });
}

function sortDemoRoles(roles: readonly DemoMembershipRole[]): readonly DemoMembershipRole[] {
  const roleSet = new Set(roles);

  return demoMembershipRoles.filter((role) => roleSet.has(role));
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
