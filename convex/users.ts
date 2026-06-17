import { v } from "convex/values";
import { mutation, query } from "./_generated/server.js";
import { readDemoModeFromProcess } from "./env.js";
import {
  ensureUserForIdentity,
  getCurrentUser,
  getDemoAccessForUser,
  grantDemoMembershipRoles,
  identityToSafeProfile,
} from "./model/users.js";
import { demoMembershipRoleValidator } from "./validators/users.js";

export const current = query({
  args: {},
  handler: async (ctx) => {
    return await getCurrentUser(ctx);
  },
});

export const currentDemoAccess = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);

    return user === null ? null : await getDemoAccessForUser(ctx, user._id);
  },
});

export const ensureCurrentUser = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();

    if (identity === null) {
      throw new Error("Auth required");
    }

    return await ensureUserForIdentity(ctx, identityToSafeProfile(identity));
  },
});

export const assignDemoRoles = mutation({
  args: {
    roles: v.array(demoMembershipRoleValidator),
  },
  handler: async (ctx, args) => {
    assertDemoModeEnabled();
    const identity = await ctx.auth.getUserIdentity();

    if (identity === null) {
      throw new Error("Auth required");
    }

    const userId = await ensureUserForIdentity(ctx, identityToSafeProfile(identity));
    return await grantDemoMembershipRoles(ctx, userId, args.roles);
  },
});

function assertDemoModeEnabled(): void {
  if (!readDemoModeFromProcess()) {
    throw new Error("Demo mode is disabled");
  }
}
