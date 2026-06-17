import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api } from "./_generated/api.js";
import type { Id } from "./_generated/dataModel.js";
import {
  assignShipmentDriver,
  completeShipmentCheckpoint,
  getCustomerShipment,
  listCustomerShipments,
  requireAdminAccess,
} from "./model/shipments.js";
import schema from "./schema.js";

type ConvexModuleLoader = () => Promise<Record<string, never>>;
type ConvexModuleGlob = (pattern: readonly string[]) => Record<string, ConvexModuleLoader>;
type ImportMetaWithGlob = ImportMeta & {
  readonly glob: ConvexModuleGlob;
};

const modules = (import.meta as ImportMetaWithGlob).glob(["./**/*.*s", "!./**/*.test.ts"]);

const customerIdentity = {
  issuer: "http://127.0.0.1:4522",
  subject: "test-customer",
  tokenIdentifier: "http://127.0.0.1:4522|test-customer",
  email: "customer@example.test",
  name: "Riley Customer",
} as const;

const adminIdentity = {
  issuer: "http://127.0.0.1:4522",
  subject: "test-admin",
  tokenIdentifier: "http://127.0.0.1:4522|test-admin",
  email: "dispatcher@example.test",
  name: "Avery Dispatcher",
} as const;

const driverIdentity = {
  issuer: "http://127.0.0.1:4522",
  subject: "test-driver",
  tokenIdentifier: "http://127.0.0.1:4522|test-driver",
  email: "driver@example.test",
  name: "Maya Driver",
} as const;

describe("shipment model access", () => {
  it("blocks customers from reading other organizations shipments", async () => {
    const t = convexTest({ schema, modules });
    const ids = await seedAccessFixture(t);

    const customerShipments = await t.run(
      async (ctx) => await listCustomerShipments(ctx, ids.customerUserId, { numItems: 10 }),
    );
    const otherShipment = await t.run(
      async (ctx) => await getCustomerShipment(ctx, ids.customerUserId, ids.otherShipmentId),
    );

    expect(customerShipments.page.map((shipment) => shipment._id)).toEqual([
      ids.customerShipmentId,
    ]);
    expect(otherShipment).toBeNull();
  });

  it("allows admins to assign a driver and writes an assignment event", async () => {
    const t = convexTest({ schema, modules });
    const ids = await seedAccessFixture(t);

    await t.run(
      async (ctx) =>
        await assignShipmentDriver(ctx, ids.adminUserId, {
          driverUserId: ids.driverUserId,
          shipmentId: ids.customerShipmentId,
        }),
    );

    const shipment = await t.run(async (ctx) => await ctx.db.get(ids.customerShipmentId));
    const events = await t.run(async (ctx) => await ctx.db.query("shipmentEvents").collect());

    expect(shipment).toMatchObject({ assignedDriverUserId: ids.driverUserId, status: "assigned" });
    expect(events).toContainEqual(
      expect.objectContaining({
        eventKind: "shipment_assigned",
        shipmentId: ids.customerShipmentId,
      }),
    );
  });

  it("allows drivers to complete assigned checkpoints only", async () => {
    const t = convexTest({ schema, modules });
    const ids = await seedAccessFixture(t);

    await expect(
      t.run(
        async (ctx) =>
          await completeShipmentCheckpoint(ctx, ids.driverUserId, {
            checkpointId: ids.unassignedCheckpointId,
            shipmentId: ids.otherShipmentId,
          }),
      ),
    ).rejects.toThrow("Shipment not assigned to driver");

    await t.run(
      async (ctx) =>
        await assignShipmentDriver(ctx, ids.adminUserId, {
          driverUserId: ids.driverUserId,
          shipmentId: ids.customerShipmentId,
        }),
    );
    await t.run(
      async (ctx) =>
        await completeShipmentCheckpoint(ctx, ids.driverUserId, {
          checkpointId: ids.customerCheckpointId,
          shipmentId: ids.customerShipmentId,
        }),
    );

    const checkpoint = await t.run(async (ctx) => await ctx.db.get(ids.customerCheckpointId));

    expect(checkpoint).toMatchObject({ status: "completed" });
  });

  it("rejects non-admin users from admin model helpers", async () => {
    const t = convexTest({ schema, modules });
    const ids = await seedAccessFixture(t);

    await expect(
      t.run(async (ctx) => await requireAdminAccess(ctx, ids.customerUserId)),
    ).rejects.toThrow("Admin access required");
  });
});

async function seedAccessFixture(t: ReturnType<typeof convexTest>): Promise<{
  readonly adminUserId: Id<"users">;
  readonly customerCheckpointId: Id<"shipmentCheckpoints">;
  readonly customerShipmentId: Id<"shipments">;
  readonly customerUserId: Id<"users">;
  readonly driverUserId: Id<"users">;
  readonly otherShipmentId: Id<"shipments">;
  readonly unassignedCheckpointId: Id<"shipmentCheckpoints">;
}> {
  const customer = t.withIdentity(customerIdentity);
  const admin = t.withIdentity(adminIdentity);
  const driver = t.withIdentity(driverIdentity);
  const customerUserId = await customer.mutation(api.users.ensureCurrentUser);
  const adminUserId = await admin.mutation(api.users.ensureCurrentUser);
  const driverUserId = await driver.mutation(api.users.ensureCurrentUser);

  return await t.run(async (ctx) => {
    const customerOrgId = await ctx.db.insert("organizations", {
      displayName: "Northstar Retail Demo",
      organizationType: "customer",
      createdAt: 1,
      updatedAt: 1,
    });
    const otherOrgId = await ctx.db.insert("organizations", {
      displayName: "Other Retail Demo",
      organizationType: "customer",
      createdAt: 1,
      updatedAt: 1,
    });
    await ctx.db.insert("memberships", {
      organizationId: customerOrgId,
      role: "customer",
      userId: customerUserId,
      createdAt: 1,
      updatedAt: 1,
    });
    await ctx.db.insert("memberships", {
      organizationId: customerOrgId,
      role: "admin",
      userId: adminUserId,
      createdAt: 1,
      updatedAt: 1,
    });
    await ctx.db.insert("memberships", {
      organizationId: customerOrgId,
      role: "driver",
      userId: driverUserId,
      createdAt: 1,
      updatedAt: 1,
    });
    const customerShipmentId = await insertShipment(ctx, customerOrgId, "SP-1001");
    const otherShipmentId = await insertShipment(ctx, otherOrgId, "SP-2001");
    const customerCheckpointId = await insertCheckpoint(ctx, customerShipmentId, 1);
    const unassignedCheckpointId = await insertCheckpoint(ctx, otherShipmentId, 1);

    return {
      adminUserId,
      customerCheckpointId,
      customerShipmentId,
      customerUserId,
      driverUserId,
      otherShipmentId,
      unassignedCheckpointId,
    };
  });
}

async function insertShipment(
  ctx: Parameters<Parameters<ReturnType<typeof convexTest>["run"]>[0]>[0],
  ownerOrganizationId: Id<"organizations">,
  referenceCode: string,
): Promise<Id<"shipments">> {
  return await ctx.db.insert("shipments", {
    archived: false,
    contactReference: "PO-1942",
    currentEta: 1_704_153_600_000,
    deliveryWindowEnd: 1_704_153_600_000,
    deliveryWindowStart: 1_704_067_200_000,
    destinationName: "Stellenbosch Store",
    laneLabel: "Cape Town Depot to Stellenbosch Store",
    latestEventAt: 1,
    originName: "Cape Town Demo Depot",
    ownerOrganizationId,
    plannedPickupWindowEnd: 1_704_067_200_000,
    plannedPickupWindowStart: 1_704_063_600_000,
    priority: "standard",
    referenceCode,
    riskLevel: "low",
    riskReason: "No active exception",
    status: "booked",
    createdAt: 1,
    updatedAt: 1,
  });
}

async function insertCheckpoint(
  ctx: Parameters<Parameters<ReturnType<typeof convexTest>["run"]>[0]>[0],
  shipmentId: Id<"shipments">,
  sequence: number,
): Promise<Id<"shipmentCheckpoints">> {
  return await ctx.db.insert("shipmentCheckpoints", {
    coordinates: { latitude: -33.9249, longitude: 18.4241 },
    label: "Cape Town Demo Depot",
    plannedTime: 1_704_067_200_000,
    sequence,
    shipmentId,
    status: "pending",
    createdAt: 1,
    updatedAt: 1,
  });
}
