import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api } from "./_generated/api.js";
import schema from "./schema.js";

type ConvexModuleLoader = () => Promise<Record<string, never>>;
type ConvexModuleGlob = (pattern: readonly string[]) => Record<string, ConvexModuleLoader>;
type ImportMetaWithGlob = ImportMeta & {
  readonly glob: ConvexModuleGlob;
};

const modules = (import.meta as ImportMetaWithGlob).glob(["./**/*.*s", "!./**/*.test.ts"]);

const localUserAIdentity = {
  issuer: "http://127.0.0.1:4522",
  subject: "test-user-a",
  tokenIdentifier: "http://127.0.0.1:4522|test-user-a",
  email: "test-user-a@example.test",
  name: "Test User A",
} as const;

const updatedLocalUserAIdentity = {
  ...localUserAIdentity,
  email: "updated-user-a@example.test",
  name: "Updated User A",
  pictureUrl: "https://example.test/avatar-a.png",
} as const;

const clerkIdentity = {
  issuer: "https://starter.clerk.accounts.dev",
  subject: "test-user-a",
  tokenIdentifier: "https://starter.clerk.accounts.dev|test-user-a",
  email: "clerk-user-a@example.test",
  name: "Clerk User A",
} as const;

describe("users API", () => {
  it("returns null for signed-out current user", async () => {
    const t = convexTest({ schema, modules });

    await expect(t.query(api.users.current)).resolves.toBeNull();
  });

  it("creates the current user from the authenticated identity", async () => {
    const t = convexTest({ schema, modules });
    const authed = t.withIdentity(localUserAIdentity);

    const userId = await authed.mutation(api.users.ensureCurrentUser);
    const currentUser = await authed.query(api.users.current);

    expect(currentUser).toMatchObject({
      _id: userId,
      externalAuthProvider: "test",
      externalAuthId: "test-user-a",
      email: "test-user-a@example.test",
      displayName: "Test User A",
    });
  });

  it("updates the existing user instead of duplicating it", async () => {
    const t = convexTest({ schema, modules });

    await t.withIdentity(localUserAIdentity).mutation(api.users.ensureCurrentUser);
    const userId = await t
      .withIdentity(updatedLocalUserAIdentity)
      .mutation(api.users.ensureCurrentUser);

    const users = await t.run(async (ctx) => await ctx.db.query("users").collect());

    expect(users).toHaveLength(1);
    expect(users[0]).toMatchObject({
      _id: userId,
      email: "updated-user-a@example.test",
      displayName: "Updated User A",
      imageUrl: "https://example.test/avatar-a.png",
    });
  });

  it("keeps test and Clerk identities separated by provider", async () => {
    const t = convexTest({ schema, modules });

    const testUserId = await t
      .withIdentity(localUserAIdentity)
      .mutation(api.users.ensureCurrentUser);
    const clerkUserId = await t.withIdentity(clerkIdentity).mutation(api.users.ensureCurrentUser);
    const users = await t.run(async (ctx) => await ctx.db.query("users").collect());

    expect(testUserId).not.toBe(clerkUserId);
    expect(users.map((user) => user.externalAuthProvider).sort()).toEqual(["clerk", "test"]);
  });
});
