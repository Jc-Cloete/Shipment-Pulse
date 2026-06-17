import { mutation, query } from "./_generated/server.js";
import {
  archiveProjectForOwner,
  createProjectForOwner,
  getProjectForOwner,
  listActiveProjectsByOwner,
  updateProjectForOwner,
} from "./model/projects.js";
import { requireCurrentUser } from "./model/users.js";
import {
  createProjectArgsValidator,
  projectIdArgsValidator,
  projectPaginationArgsValidator,
  updateProjectArgsValidator,
} from "./validators/projects.js";

export const list = query({
  args: projectPaginationArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await listActiveProjectsByOwner(ctx, user._id, args);
  },
});

export const get = query({
  args: projectIdArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await getProjectForOwner(ctx, user._id, args.projectId);
  },
});

export const create = mutation({
  args: createProjectArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await createProjectForOwner(ctx, user._id, args);
  },
});

export const update = mutation({
  args: updateProjectArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await updateProjectForOwner(ctx, user._id, args.projectId, args);
  },
});

export const archive = mutation({
  args: projectIdArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await archiveProjectForOwner(ctx, user._id, args.projectId);
  },
});
