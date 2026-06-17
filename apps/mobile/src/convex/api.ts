import { api } from "../../../../convex/_generated/api.js";
import type { FunctionReference, PaginationResult } from "convex/server";
import type { GenericId } from "convex/values";

export type ProjectId = GenericId<"projects">;
export type UserId = GenericId<"users">;

export type ProjectDoc = {
  readonly _creationTime: number;
  readonly _id: ProjectId;
  readonly createdAt: number;
  readonly description?: string | undefined;
  readonly name: string;
  readonly ownerUserId: UserId;
  readonly status: "active" | "archived";
  readonly updatedAt: number;
};

export type InternalUser = {
  readonly _creationTime: number;
  readonly _id: UserId;
  readonly createdAt: number;
  readonly displayName?: string | undefined;
  readonly email?: string | undefined;
  readonly externalAuthId: string;
  readonly externalAuthProvider: "clerk" | "test";
  readonly imageUrl?: string | undefined;
  readonly lastSeenAt?: number | undefined;
  readonly updatedAt: number;
};

export type ProjectPage = PaginationResult<ProjectDoc>;

export const mobileApi = {
  projects: {
    archive: api.projects.archive as FunctionReference<
      "mutation",
      "public",
      { readonly projectId: ProjectId },
      ProjectId
    >,
    create: api.projects.create as FunctionReference<
      "mutation",
      "public",
      { readonly description?: string | undefined; readonly name: string },
      ProjectId
    >,
    get: api.projects.get as FunctionReference<
      "query",
      "public",
      { readonly projectId: ProjectId },
      ProjectDoc | null
    >,
    list: api.projects.list as FunctionReference<
      "query",
      "public",
      { readonly cursor?: string | undefined; readonly numItems: number },
      ProjectPage
    >,
    update: api.projects.update as FunctionReference<
      "mutation",
      "public",
      {
        readonly description?: string | undefined;
        readonly name: string;
        readonly projectId: ProjectId;
      },
      ProjectId
    >,
  },
  users: {
    current: api.users.current as FunctionReference<
      "query",
      "public",
      Record<string, never>,
      InternalUser | null
    >,
    ensureCurrentUser: api.users.ensureCurrentUser as FunctionReference<
      "mutation",
      "public",
      Record<string, never>,
      UserId
    >,
  },
} as const;
