import type { ProjectId } from "../../convex/api";

export type ProjectSummary = {
  readonly description?: string | undefined;
  readonly id: ProjectId;
  readonly name: string;
  readonly updatedAt: number;
};

export type ProjectListState = "loading" | "error" | "empty" | "ready";
