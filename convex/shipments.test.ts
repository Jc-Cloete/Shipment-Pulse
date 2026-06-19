import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api, internal } from "./_generated/api.js";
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
type TestRunCtx = Parameters<Parameters<ReturnType<typeof convexTest>["run"]>[0]>[0];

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

const capeTownDepotPlace = {
  coordinates: { latitude: -33.9137193, longitude: 18.4193922 },
  label: "MyCiTi Bus Depot, Cape Town, South Africa",
  provider: "photon",
  providerPlaceId: "N:123",
} as const;

const stellenboschPlace = {
  coordinates: { latitude: -33.9321, longitude: 18.8602 },
  label: "Stellenbosch Store, Stellenbosch, South Africa",
  provider: "photon",
  providerPlaceId: "N:456",
} as const;

const establishedRoutePlan = {
  checkpoints: [
    { coordinates: capeTownDepotPlace.coordinates, label: capeTownDepotPlace.label },
    { coordinates: { latitude: -33.92, longitude: 18.5 }, label: "Route checkpoint 1" },
    { coordinates: { latitude: -33.93, longitude: 18.7 }, label: "Route checkpoint 2" },
    { coordinates: stellenboschPlace.coordinates, label: stellenboschPlace.label },
  ],
  distanceMeters: 54_183.2,
  durationSeconds: 2_507.7,
  geometry: [
    capeTownDepotPlace.coordinates,
    { latitude: -33.92, longitude: 18.5 },
    { latitude: -33.93, longitude: 18.7 },
    stellenboschPlace.coordinates,
  ],
  provider: "osrm",
  status: "established" as const,
};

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

describe("shipments public API", () => {
  it("covers the customer, admin, and driver shipment journey", async () => {
    const t = convexTest({ schema, modules });
    await t.mutation(internal.internal.seed.seedLocalData);
    const customer = t.withIdentity(customerIdentity);
    const admin = t.withIdentity(adminIdentity);
    const driver = t.withIdentity(driverIdentity);
    const driverUserId = await driver.mutation(api.users.ensureCurrentUser);

    const shipmentId = await customer.mutation(api.shipments.create, {
      contactReference: "NSR-PO-501",
      currentEta: 1_704_153_600_000,
      deliveryWindowEnd: 1_704_153_600_000,
      deliveryWindowStart: 1_704_139_200_000,
      destinationName: stellenboschPlace.label,
      destinationPlace: stellenboschPlace,
      laneLabel: `${capeTownDepotPlace.label} to ${stellenboschPlace.label}`,
      originName: capeTownDepotPlace.label,
      originPlace: capeTownDepotPlace,
      plannedPickupWindowEnd: 1_704_067_200_000,
      plannedPickupWindowStart: 1_704_063_600_000,
      priority: "critical",
      routePlan: establishedRoutePlan,
    });

    await expect(customer.query(api.shipments.customerGet, { shipmentId })).resolves.toMatchObject({
      shipment: { _id: shipmentId, status: "booked" },
    });

    await admin.mutation(api.shipments.assignDriver, { driverUserId, shipmentId });
    const assignedDetail = await admin.query(api.shipments.adminGet, { shipmentId });

    if (assignedDetail === null) {
      throw new Error("Expected admin shipment detail");
    }

    const firstCheckpoint = assignedDetail.checkpoints[0];

    if (firstCheckpoint === undefined) {
      throw new Error("Expected seeded checkpoints for created shipment");
    }

    expect(assignedDetail.shipment).toMatchObject({
      assignedDriverUserId: driverUserId,
      status: "assigned",
    });
    expect(assignedDetail.events.map((event) => event.eventKind)).toContain("shipment_assigned");

    const driverToday = await driver.query(api.shipments.driverToday, {});
    expect(driverToday.shipments.map((shipment) => shipment._id)).toContain(shipmentId);

    await driver.mutation(api.shipments.completeCheckpoint, {
      checkpointId: firstCheckpoint._id,
      shipmentId,
    });
    await driver.mutation(api.shipments.reportException, {
      description: "Vehicle inspection requires dispatcher review.",
      kind: "vehicle_issue",
      severity: "high",
      shipmentId,
    });

    const exceptionDetail = await admin.query(api.shipments.adminGet, { shipmentId });

    if (exceptionDetail === null) {
      throw new Error("Expected shipment detail with exception");
    }

    const exception = exceptionDetail.exceptions[0];

    if (exception === undefined) {
      throw new Error("Expected reported exception");
    }

    expect(exceptionDetail.shipment).toMatchObject({
      riskLevel: "high",
      status: "exception",
    });

    await admin.mutation(api.shipments.acknowledgeException, {
      exceptionId: exception._id,
      shipmentId,
    });
    await admin.mutation(api.shipments.resolveException, {
      exceptionId: exception._id,
      resolutionNote: "Replacement vehicle dispatched and customer ETA updated.",
      shipmentId,
    });
    await admin.mutation(api.shipments.addInternalNote, {
      internalMessage: "Ops note: keep this shipment on dispatch watch.",
      shipmentId,
    });
    const internalNoteDetail = await admin.query(api.shipments.adminGet, { shipmentId });

    expect(internalNoteDetail?.events).toContainEqual(
      expect.objectContaining({
        eventKind: "internal_note_added",
        internalMessage: "Ops note: keep this shipment on dispatch watch.",
        shipmentId,
      }),
    );
    await admin.mutation(api.shipments.adjustEtaAndCustomerStatus, {
      customerVisibleMessage: "Updated ETA shared by dispatch.",
      currentEta: 1_704_157_200_000,
      shipmentId,
      status: "in_transit",
    });
    await driver.mutation(api.shipments.submitProofOfDelivery, {
      confirmationType: "signature_on_file",
      recipientName: "Sam Receiver",
      shipmentId,
    });

    const customerDetail = await customer.query(api.shipments.customerGet, { shipmentId });

    expect(customerDetail).toMatchObject({
      proofOfDelivery: { recipientName: "Sam Receiver" },
      shipment: { status: "delivered", riskLevel: "none" },
    });
    const driverTodayAfterProof = await driver.query(api.shipments.driverToday, {});
    expect(driverTodayAfterProof.shipments).toContainEqual(
      expect.objectContaining({
        _id: shipmentId,
        status: "delivered",
      }),
    );
    expect(customerDetail?.events.map((event) => event.eventKind)).toEqual(
      expect.arrayContaining([
        "checkpoint_completed",
        "exception_reported",
        "exception_resolved",
        "proof_of_delivery_submitted",
      ]),
    );
  });

  it("rejects ad hoc shipment lanes without selected provider route data", async () => {
    const t = convexTest({ schema, modules });
    await t.mutation(internal.internal.seed.seedLocalData);
    const customer = t.withIdentity(customerIdentity);

    await expect(
      customer.mutation(api.shipments.create, {
        currentEta: 1_704_153_600_000,
        deliveryWindowEnd: 1_704_153_600_000,
        deliveryWindowStart: 1_704_139_200_000,
        destinationName: "Cape Town",
        laneLabel: "Pretoria to Cape Town",
        originName: "Pretoria",
        plannedPickupWindowEnd: 1_704_067_200_000,
        plannedPickupWindowStart: 1_704_063_600_000,
        priority: "standard",
      }),
    ).rejects.toThrow("Selected origin, destination, and route plan are required");
  });

  it("persists selected places, route geometry, and sampled checkpoints for established routes", async () => {
    const t = convexTest({ schema, modules });
    await t.mutation(internal.internal.seed.seedLocalData);
    const customer = t.withIdentity(customerIdentity);

    const shipmentId = await customer.mutation(api.shipments.create, {
      currentEta: 1_704_153_600_000,
      deliveryWindowEnd: 1_704_153_600_000,
      deliveryWindowStart: 1_704_139_200_000,
      destinationName: "Stellenbosch Store, Stellenbosch, South Africa",
      destinationPlace: stellenboschPlace,
      laneLabel:
        "MyCiTi Bus Depot, Cape Town, South Africa to Stellenbosch Store, Stellenbosch, South Africa",
      originName: "MyCiTi Bus Depot, Cape Town, South Africa",
      originPlace: capeTownDepotPlace,
      plannedPickupWindowEnd: 1_704_067_200_000,
      plannedPickupWindowStart: 1_704_063_600_000,
      priority: "standard",
      routePlan: establishedRoutePlan,
    });
    const detail = await customer.query(api.shipments.customerGet, { shipmentId });

    expect(detail?.shipment).toMatchObject({
      destinationPlace: stellenboschPlace,
      originPlace: capeTownDepotPlace,
      routeDistanceMeters: 54_183.2,
      routeDurationSeconds: 2_507.7,
      routeProvider: "osrm",
      routeStatus: "established",
    });
    expect(detail?.checkpoints.map((checkpoint) => checkpoint.label)).toEqual([
      "MyCiTi Bus Depot, Cape Town, South Africa",
      "Route checkpoint 1",
      "Route checkpoint 2",
      "Stellenbosch Store, Stellenbosch, South Africa",
    ]);
    expect(detail?.routeGeometry).toMatchObject({
      coordinates: establishedRoutePlan.geometry,
      provider: "osrm",
    });
  });

  it("creates a truthful route-unavailable shipment without synthetic intermediate checkpoints", async () => {
    const t = convexTest({ schema, modules });
    await t.mutation(internal.internal.seed.seedLocalData);
    const customer = t.withIdentity(customerIdentity);

    const shipmentId = await customer.mutation(api.shipments.create, {
      currentEta: 1_704_153_600_000,
      deliveryWindowEnd: 1_704_153_600_000,
      deliveryWindowStart: 1_704_139_200_000,
      destinationName: "Stellenbosch Store, Stellenbosch, South Africa",
      destinationPlace: stellenboschPlace,
      laneLabel:
        "MyCiTi Bus Depot, Cape Town, South Africa to Stellenbosch Store, Stellenbosch, South Africa",
      originName: "MyCiTi Bus Depot, Cape Town, South Africa",
      originPlace: capeTownDepotPlace,
      plannedPickupWindowEnd: 1_704_067_200_000,
      plannedPickupWindowStart: 1_704_063_600_000,
      priority: "standard",
      routePlan: {
        provider: "osrm",
        reason: "Route provider did not return a drivable route for the selected addresses.",
        status: "unavailable",
      },
    });
    const detail = await customer.query(api.shipments.customerGet, { shipmentId });

    expect(detail?.shipment).toMatchObject({
      routeFailureReason:
        "Route provider did not return a drivable route for the selected addresses.",
      routeProvider: "osrm",
      routeStatus: "unavailable",
    });
    expect(detail?.checkpoints.map((checkpoint) => checkpoint.label)).toEqual([
      "MyCiTi Bus Depot, Cape Town, South Africa",
      "Stellenbosch Store, Stellenbosch, South Africa",
    ]);
    expect(detail?.routeGeometry).toBeNull();
  });

  it("enforces role access at public function boundaries", async () => {
    const t = convexTest({ schema, modules });
    await t.mutation(internal.internal.seed.seedLocalData);
    const customer = t.withIdentity(customerIdentity);
    const driver = t.withIdentity(driverIdentity);

    await expect(
      t.mutation(api.shipments.create, {
        currentEta: 1_704_153_600_000,
        deliveryWindowEnd: 1_704_153_600_000,
        deliveryWindowStart: 1_704_139_200_000,
        destinationName: "Stellenbosch Store",
        laneLabel: "Cape Town Depot to Stellenbosch Store",
        originName: "Cape Town Depot",
        plannedPickupWindowEnd: 1_704_067_200_000,
        plannedPickupWindowStart: 1_704_063_600_000,
        priority: "standard",
      }),
    ).rejects.toThrow("Auth required");
    await expect(customer.query(api.shipments.adminOperations, {})).rejects.toThrow(
      "Admin access required",
    );
    await expect(driver.query(api.shipments.customerList, { numItems: 10 })).rejects.toThrow(
      "customer access required",
    );
  });

  it("seeds the deterministic logistics scenario idempotently", async () => {
    const t = convexTest({ schema, modules });
    const staleShipmentId = await t.run(async (ctx) => {
      const organizationId = await ctx.db.insert("organizations", {
        displayName: "Northstar Retail Demo",
        organizationType: "customer",
        createdAt: 1,
        updatedAt: 1,
      });

      return await ctx.db.insert("shipments", {
        archived: false,
        currentEta: 1,
        deliveryWindowEnd: 1,
        deliveryWindowStart: 1,
        destinationName: "Legacy Text Destination",
        laneLabel: "Legacy Text Origin to Legacy Text Destination",
        originName: "Legacy Text Origin",
        ownerOrganizationId: organizationId,
        plannedPickupWindowEnd: 1,
        plannedPickupWindowStart: 1,
        priority: "standard",
        referenceCode: "SP-DEMO-0999",
        riskLevel: "low",
        riskReason: "Legacy non-geo seed row",
        status: "booked",
        createdAt: 1,
        updatedAt: 1,
      });
    });

    await t.mutation(internal.internal.seed.seedLocalData);
    await t.mutation(internal.internal.seed.seedLocalData);

    const seeded = await t.run(async (ctx) => {
      const users = await ctx.db.query("users").collect();
      const organizations = await ctx.db.query("organizations").collect();
      const memberships = await ctx.db.query("memberships").collect();
      const shipments = await ctx.db.query("shipments").collect();
      const checkpoints = await ctx.db.query("shipmentCheckpoints").collect();
      const exceptions = await ctx.db.query("shipmentExceptions").collect();
      const proofsOfDelivery = await ctx.db.query("proofsOfDelivery").collect();
      const routeGeometries = await ctx.db.query("shipmentRouteGeometries").collect();

      return {
        checkpoints,
        exceptions,
        memberships,
        organizations,
        proofsOfDelivery,
        routeGeometries,
        shipments,
        users,
      };
    });

    expect(seeded.users.map((user) => user.externalAuthId).sort()).toEqual([
      "test-admin",
      "test-customer",
      "test-driver",
    ]);
    expect(seeded.organizations.map((organization) => organization.displayName).sort()).toEqual([
      "Northstar Retail Demo",
      "Shipment Pulse Dispatch",
    ]);
    expect(seeded.memberships).toHaveLength(3);
    expect(seeded.shipments).toHaveLength(50);
    expect(seeded.shipments.some((shipment) => shipment._id === staleShipmentId)).toBe(false);
    expect(seeded.shipments.map((shipment) => shipment.referenceCode).sort()).toEqual(
      Array.from({ length: 50 }, (_, index) => `SP-DEMO-${String(1001 + index)}`),
    );
    expect(new Set(seeded.shipments.map((shipment) => shipment.status))).toEqual(
      new Set(["assigned", "booked", "delayed", "delivered", "draft", "exception", "in_transit"]),
    );
    expect(new Set(seeded.shipments.map((shipment) => shipment.priority))).toEqual(
      new Set(["critical", "expedited", "standard"]),
    );
    expect(new Set(seeded.shipments.map((shipment) => shipment.riskLevel))).toEqual(
      new Set(["high", "low", "medium", "none"]),
    );
    expect(seeded.routeGeometries).toHaveLength(50);
    for (const shipment of seeded.shipments) {
      const checkpoints = seeded.checkpoints.filter(
        (checkpoint) => checkpoint.shipmentId === shipment._id,
      );
      const routeGeometry = seeded.routeGeometries.find(
        (geometry) => geometry.shipmentId === shipment._id,
      );

      expect(shipment.originPlace).toBeDefined();
      expect(shipment.destinationPlace).toBeDefined();
      expect(shipment.routeStatus).toBe("established");
      expect(shipment.routeProvider).toBe("seed");
      expect(shipment.routeDistanceMeters).toBeGreaterThan(0);
      expect(shipment.routeDurationSeconds).toBeGreaterThan(0);
      expect(checkpoints.length).toBeGreaterThanOrEqual(3);
      expect(checkpoints.length).toBeLessThanOrEqual(5);
      expect(
        checkpoints.map((checkpoint) => checkpoint.sequence).sort((left, right) => left - right),
      ).toEqual(Array.from({ length: checkpoints.length }, (_, index) => index + 1));
      expect(routeGeometry).toBeDefined();
      expect(routeGeometry?.coordinates).toHaveLength(checkpoints.length);
      expect(routeGeometry?.distanceMeters).toBe(shipment.routeDistanceMeters);
      expect(routeGeometry?.durationSeconds).toBe(shipment.routeDurationSeconds);

      for (const coordinate of [
        shipment.originPlace?.coordinates,
        shipment.destinationPlace?.coordinates,
        ...checkpoints.map((checkpoint) => checkpoint.coordinates),
        ...(routeGeometry?.coordinates ?? []),
      ]) {
        expect(isSouthAfricaCoordinate(coordinate)).toBe(true);
      }
    }
    expect(seeded.exceptions).toHaveLength(9);
    expect(seeded.proofsOfDelivery).toHaveLength(8);
  });

  it("returns seeded checkpoint previews from customer and admin list queries", async () => {
    const t = convexTest({ schema, modules });
    await t.mutation(internal.internal.seed.seedLocalData);

    const customer = t.withIdentity(customerIdentity);
    const admin = t.withIdentity(adminIdentity);
    const customerPage = await customer.query(api.shipments.customerList, { numItems: 10 });
    const adminOperations = await admin.query(api.shipments.adminOperations, {});

    const expectedDurbanRoute = [
      "Durban Cold Store",
      "Pinetown Ramp",
      "Camperdown Checkpoint",
      "Pietermaritzburg Clinic",
    ];
    const customerShipment = customerPage.page.find(
      (shipment) => shipment.referenceCode === "SP-DEMO-1003",
    );
    const adminShipment = adminOperations.shipments.find(
      (shipment) => shipment.referenceCode === "SP-DEMO-1003",
    );

    expect(customerShipment?.routePreview.map((checkpoint) => checkpoint.label)).toEqual(
      expectedDurbanRoute,
    );
    expect(adminShipment?.routePreview.map((checkpoint) => checkpoint.label)).toEqual(
      expectedDurbanRoute,
    );
  });
});

function isSouthAfricaCoordinate(
  coordinate: { readonly latitude: number; readonly longitude: number } | undefined,
): boolean {
  return (
    coordinate !== undefined &&
    coordinate.latitude >= -35 &&
    coordinate.latitude <= -22 &&
    coordinate.longitude >= 16 &&
    coordinate.longitude <= 33
  );
}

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
  ctx: TestRunCtx,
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
  ctx: TestRunCtx,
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
