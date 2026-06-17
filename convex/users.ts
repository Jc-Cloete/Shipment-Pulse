import { mutation, query } from "./_generated/server.js";
import { ensureUserForIdentity, getCurrentUser, identityToSafeProfile } from "./model/users.js";

export const current = query({
  args: {},
  handler: async (ctx) => {
    return await getCurrentUser(ctx);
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
