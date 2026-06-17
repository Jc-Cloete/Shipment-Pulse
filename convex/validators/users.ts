import { v } from "convex/values";

export const externalAuthProviders = ["clerk", "test"] as const;
export type ExternalAuthProvider = (typeof externalAuthProviders)[number];

export const externalAuthProviderValidator = v.union(v.literal("clerk"), v.literal("test"));
export const demoMembershipRoles = ["admin", "customer", "driver"] as const;
export type DemoMembershipRole = (typeof demoMembershipRoles)[number];

export const demoMembershipRoleValidator = v.union(
  v.literal("admin"),
  v.literal("customer"),
  v.literal("driver"),
);

export const safeProfileFieldsValidator = {
  email: v.optional(v.string()),
  displayName: v.optional(v.string()),
  imageUrl: v.optional(v.string()),
};

export function normalizeOptionalProfileField(value: string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  const normalizedValue = value.trim();
  return normalizedValue.length === 0 ? undefined : normalizedValue;
}
