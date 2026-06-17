import type { PaginationResult } from "convex/server";
import type { Doc, Id } from "../_generated/dataModel.js";
import type { MutationCtx, QueryCtx } from "../_generated/server.js";
import {
  normalizeProjectDescription,
  normalizeProjectName,
  validateProjectPageSize,
} from "../validators/projects.js";

export type ProjectDoc = Doc<"projects">;
export type ProjectStatus = ProjectDoc["status"];

export type ProjectPageInput = {
  readonly cursor?: string;
  readonly numItems: number;
};

export type ProjectWriteInput = {
  readonly name: string;
  readonly description?: string;
};

export async function listActiveProjectsByOwner(
  ctx: QueryCtx,
  ownerUserId: Id<"users">,
  input: ProjectPageInput,
): Promise<PaginationResult<ProjectDoc>> {
  return await ctx.db
    .query("projects")
    .withIndex("by_owner_status_updatedAt", (query) =>
      query.eq("ownerUserId", ownerUserId).eq("status", "active"),
    )
    .order("desc")
    .paginate({
      cursor: input.cursor ?? null,
      numItems: validateProjectPageSize(input.numItems),
    });
}

export async function getProjectForOwner(
  ctx: QueryCtx | MutationCtx,
  ownerUserId: Id<"users">,
  projectId: Id<"projects">,
): Promise<ProjectDoc | null> {
  const project = await ctx.db.get(projectId);

  if (project === null || project.ownerUserId !== ownerUserId) {
    return null;
  }

  return project;
}

export async function createProjectForOwner(
  ctx: MutationCtx,
  ownerUserId: Id<"users">,
  input: ProjectWriteInput,
): Promise<Id<"projects">> {
  const timestampMs = Date.now();
  const normalizedDescription = normalizeProjectDescription(input.description);

  return await ctx.db.insert("projects", {
    ownerUserId,
    name: normalizeProjectName(input.name),
    ...(normalizedDescription === undefined ? {} : { description: normalizedDescription }),
    status: "active",
    createdAt: timestampMs,
    updatedAt: timestampMs,
  });
}

export async function updateProjectForOwner(
  ctx: MutationCtx,
  ownerUserId: Id<"users">,
  projectId: Id<"projects">,
  input: ProjectWriteInput,
): Promise<Id<"projects">> {
  await requireProjectOwner(ctx, ownerUserId, projectId);

  const normalizedDescription = normalizeProjectDescription(input.description);
  await ctx.db.patch(projectId, {
    name: normalizeProjectName(input.name),
    ...(normalizedDescription === undefined ? {} : { description: normalizedDescription }),
    updatedAt: Date.now(),
  });

  return projectId;
}

export async function archiveProjectForOwner(
  ctx: MutationCtx,
  ownerUserId: Id<"users">,
  projectId: Id<"projects">,
): Promise<Id<"projects">> {
  await requireProjectOwner(ctx, ownerUserId, projectId);

  await ctx.db.patch(projectId, {
    status: "archived",
    updatedAt: Date.now(),
  });

  return projectId;
}

export async function requireProjectOwner(
  ctx: QueryCtx | MutationCtx,
  ownerUserId: Id<"users">,
  projectId: Id<"projects">,
): Promise<ProjectDoc> {
  const project = await getProjectForOwner(ctx, ownerUserId, projectId);

  if (project === null) {
    throw new Error("Project not found");
  }

  return project;
}
