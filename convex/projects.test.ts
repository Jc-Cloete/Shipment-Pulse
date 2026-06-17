import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api, internal } from "./_generated/api.js";
import schema from "./schema.js";

type ConvexModuleLoader = () => Promise<Record<string, never>>;
type ConvexModuleGlob = (pattern: readonly string[]) => Record<string, ConvexModuleLoader>;
type ImportMetaWithGlob = ImportMeta & {
  readonly glob: ConvexModuleGlob;
};

const modules = (import.meta as ImportMetaWithGlob).glob(["./**/*.*s", "!./**/*.test.ts"]);

const userAIdentity = {
  issuer: "http://127.0.0.1:4522",
  subject: "test-user-a",
  tokenIdentifier: "http://127.0.0.1:4522|test-user-a",
  email: "test-user-a@example.test",
  name: "Test User A",
} as const;

const userBIdentity = {
  issuer: "http://127.0.0.1:4522",
  subject: "test-user-b",
  tokenIdentifier: "http://127.0.0.1:4522|test-user-b",
  email: "test-user-b@example.test",
  name: "Test User B",
} as const;

describe("projects API", () => {
  it("requires auth for project mutations", async () => {
    const t = convexTest({ schema, modules });

    await expect(t.mutation(api.projects.create, { name: "Launch" })).rejects.toThrow(
      "Auth required",
    );
  });

  it("prevents user A from reading or archiving user B projects", async () => {
    const t = convexTest({ schema, modules });
    const userB = t.withIdentity(userBIdentity);
    const userA = t.withIdentity(userAIdentity);

    await userA.mutation(api.users.ensureCurrentUser);
    await userB.mutation(api.users.ensureCurrentUser);
    const projectId = await userB.mutation(api.projects.create, {
      name: "User B project",
    });

    await expect(userA.query(api.projects.get, { projectId })).resolves.toBeNull();
    await expect(userA.mutation(api.projects.archive, { projectId })).rejects.toThrow(
      "Project not found",
    );
    await expect(userB.query(api.projects.get, { projectId })).resolves.toMatchObject({
      _id: projectId,
      ownerUserId: expect.any(String) as string,
    });
  });

  it("lists active projects only by default", async () => {
    const t = convexTest({ schema, modules });
    const userA = t.withIdentity(userAIdentity);

    await userA.mutation(api.users.ensureCurrentUser);
    await userA.mutation(api.projects.create, { name: "Active project" });
    const archivedProjectId = await userA.mutation(api.projects.create, {
      name: "Archived project",
    });
    await userA.mutation(api.projects.archive, { projectId: archivedProjectId });

    const result = await userA.query(api.projects.list, { numItems: 10 });

    expect(result.page.map((project) => project.name)).toEqual(["Active project"]);
  });

  it("hides archived projects from the active list", async () => {
    const t = convexTest({ schema, modules });
    const userA = t.withIdentity(userAIdentity);

    await userA.mutation(api.users.ensureCurrentUser);
    const projectId = await userA.mutation(api.projects.create, { name: "Temporary" });

    await expect(userA.query(api.projects.list, { numItems: 10 })).resolves.toMatchObject({
      page: [expect.objectContaining({ _id: projectId })],
    });

    await userA.mutation(api.projects.archive, { projectId });

    await expect(userA.query(api.projects.list, { numItems: 10 })).resolves.toMatchObject({
      page: [],
    });
  });

  it("paginates active projects", async () => {
    const t = convexTest({ schema, modules });
    const userA = t.withIdentity(userAIdentity);

    await userA.mutation(api.users.ensureCurrentUser);
    await userA.mutation(api.projects.create, { name: "First" });
    await userA.mutation(api.projects.create, { name: "Second" });

    const firstPage = await userA.query(api.projects.list, { numItems: 1 });
    const secondPage = await userA.query(api.projects.list, {
      cursor: firstPage.continueCursor,
      numItems: 1,
    });

    expect(firstPage.page).toHaveLength(1);
    expect(firstPage.isDone).toBe(false);
    expect(secondPage.page).toHaveLength(1);
  });

  it("seeds deterministic local data idempotently", async () => {
    const t = convexTest({ schema, modules });

    await t.mutation(internal.internal.seed.seedLocalData);
    await t.mutation(internal.internal.seed.seedLocalData);

    const users = await t.run(async (ctx) => await ctx.db.query("users").collect());
    const projects = await t.run(async (ctx) => await ctx.db.query("projects").collect());
    const userB = users.find((user) => user.externalAuthId === "test-user-b");
    const userBProjects = projects.filter((project) => project.ownerUserId === userB?._id);

    expect(users).toHaveLength(2);
    expect(projects).toHaveLength(2);
    expect(projects.map((project) => project.status).sort()).toEqual(["active", "archived"]);
    expect(userBProjects).toHaveLength(0);
  });
});
