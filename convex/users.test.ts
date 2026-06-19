import { convexTest } from "convex-test";
import type { FunctionReference } from "convex/server";
import { describe, expect, it } from "vitest";
import { api, internal } from "./_generated/api.js";
import type { Id } from "./_generated/dataModel.js";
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
  issuer: "https://shipment-pulse.clerk.accounts.dev",
  subject: "test-user-a",
  tokenIdentifier: "https://shipment-pulse.clerk.accounts.dev|test-user-a",
  email: "clerk-user-a@example.test",
  name: "Clerk User A",
} as const;

type DemoRole = "admin" | "customer" | "driver";

type AssignDemoRolesReference = FunctionReference<
  "mutation",
  "public",
  { readonly roles: readonly DemoRole[] },
  {
    readonly membershipIds: readonly Id<"memberships">[];
    readonly roles: readonly DemoRole[];
    readonly userId: Id<"users">;
  }
>;
type PrepareMobileDriverDemoReference = FunctionReference<
  "mutation",
  "public",
  Record<string, never>,
  {
    readonly membershipIds: readonly Id<"memberships">[];
    readonly roles: readonly DemoRole[];
    readonly userId: Id<"users">;
  }
>;

const usersApi = api.users as typeof api.users & {
  readonly assignDemoRoles: AssignDemoRolesReference;
  readonly prepareMobileDriverDemo: PrepareMobileDriverDemoReference;
};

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

  it("lets a signed-in demo user assign Shipment Pulse roles to themselves", async () => {
    const t = convexTest({ schema, modules });
    const authed = t.withIdentity(clerkIdentity);

    await t.mutation(internal.internal.seed.seedLocalData);
    const result = await authed.mutation(usersApi.assignDemoRoles, {
      roles: ["customer", "admin", "driver"],
    });
    const memberships = await t.run(
      async (ctx) =>
        await ctx.db
          .query("memberships")
          .withIndex("by_user", (query) => query.eq("userId", result.userId))
          .collect(),
    );

    expect(result.roles).toEqual(["admin", "customer", "driver"]);
    expect(memberships.map((membership) => membership.role).sort()).toEqual([
      "admin",
      "customer",
      "driver",
    ]);
  });

  it("replaces existing demo roles when a narrower demo role set is selected", async () => {
    const t = convexTest({ schema, modules });
    const authed = t.withIdentity(clerkIdentity);

    await t.mutation(internal.internal.seed.seedLocalData);
    await authed.mutation(usersApi.assignDemoRoles, {
      roles: ["customer", "admin", "driver"],
    });

    const result = await authed.mutation(usersApi.assignDemoRoles, {
      roles: ["customer"],
    });
    const currentAccess = await authed.query(api.users.currentDemoAccess);
    const memberships = await t.run(
      async (ctx) =>
        await ctx.db
          .query("memberships")
          .withIndex("by_user", (query) => query.eq("userId", result.userId))
          .collect(),
    );

    expect(result.roles).toEqual(["customer"]);
    expect(currentAccess?.roles).toEqual(["customer"]);
    expect(memberships.map((membership) => membership.role)).toEqual(["customer"]);
  });

  it("prepares idempotent mobile driver demo shipments for a signed-in Clerk account", async () => {
    const t = convexTest({ schema, modules });
    const authed = t.withIdentity(clerkIdentity);

    await t.mutation(internal.internal.seed.seedLocalData);
    const result = await authed.mutation(usersApi.prepareMobileDriverDemo, {});
    const firstDriverToday = await authed.query(api.shipments.driverToday, {});
    await authed.mutation(usersApi.prepareMobileDriverDemo, {});
    const secondDriverToday = await authed.query(api.shipments.driverToday, {});

    expect(result.roles).toEqual(["driver"]);
    expect(firstDriverToday.shipments.length).toBeGreaterThan(0);
    expect(secondDriverToday.shipments.map((shipment) => shipment._id)).toEqual(
      firstDriverToday.shipments.map((shipment) => shipment._id),
    );
    expect(
      firstDriverToday.shipments.every(
        (shipment) => shipment.assignedDriverUserId === result.userId,
      ),
    ).toBe(true);
  });

  it("prepares fallback mobile driver work when seeded shipments are unavailable", async () => {
    const t = convexTest({ schema, modules });
    const authed = t.withIdentity(clerkIdentity);

    const result = await authed.mutation(usersApi.prepareMobileDriverDemo, {});
    const driverToday = await authed.query(api.shipments.driverToday, {});
    const firstShipment = driverToday.shipments[0];

    if (firstShipment === undefined) {
      throw new Error("Expected fallback mobile driver shipment");
    }

    expect(result.roles).toEqual(["driver"]);
    expect(driverToday.shipments).toHaveLength(1);
    expect(firstShipment).toMatchObject({
      assignedDriverUserId: result.userId,
      status: "assigned",
    });
    expect(firstShipment.referenceCode.startsWith("SP-MOBILE-")).toBe(true);
  });
});
