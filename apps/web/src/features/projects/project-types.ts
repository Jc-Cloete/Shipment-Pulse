import type { ProjectId } from "../../convex/api.js";

export type ProjectSummary = {
  readonly description?: string;
  readonly id: ProjectId;
  readonly name: string;
  readonly updatedAt: number;
};

export type ProjectListState = "loading" | "error" | "empty" | "ready";
