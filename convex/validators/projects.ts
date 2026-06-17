import { v } from "convex/values";

export const projectStatusValidator = v.union(v.literal("active"), v.literal("archived"));

export const createProjectArgsValidator = {
  name: v.string(),
  description: v.optional(v.string()),
};

export const updateProjectArgsValidator = {
  projectId: v.id("projects"),
  name: v.string(),
  description: v.optional(v.string()),
};

export const projectIdArgsValidator = {
  projectId: v.id("projects"),
};

export const projectPaginationArgsValidator = {
  cursor: v.optional(v.string()),
  numItems: v.number(),
};

export function normalizeProjectName(name: string): string {
  const normalizedName = name.trim();

  if (normalizedName.length === 0) {
    throw new Error("Project name is required");
  }

  if (normalizedName.length > 80) {
    throw new Error("Project name must be 80 characters or less");
  }

  return normalizedName;
}

export function normalizeProjectDescription(description: string | undefined): string | undefined {
  if (description === undefined) {
    return undefined;
  }

  const normalizedDescription = description.trim();

  if (normalizedDescription.length === 0) {
    return undefined;
  }

  if (normalizedDescription.length > 500) {
    throw new Error("Project description must be 500 characters or less");
  }

  return normalizedDescription;
}

export function validateProjectPageSize(numItems: number): number {
  if (!Number.isInteger(numItems) || numItems < 1 || numItems > 50) {
    throw new Error("Page size must be between 1 and 50");
  }

  return numItems;
}
