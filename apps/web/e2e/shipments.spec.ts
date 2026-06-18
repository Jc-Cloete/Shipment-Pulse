import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { testIds } from "@starter/core";
import { ConvexHttpClient } from "convex/browser";
import { type ShipmentDetail, type ShipmentId, webApi } from "../src/convex/api.js";

const customerDetailTelemetryOperations = new Set([
  "shipments.customerDetail",
  "shipments.customerGet",
]);
const e2eDeliveryWindowEnd = "2026-07-01T12:00";
const e2eDeliveryWindowStart = "2026-07-01T10:00";

test.beforeEach(async ({ page }) => {
  await clearLocalTelemetry();
  await installE2eProviderRoutes(page);
});

test("customer shipment flow creates a customer-safe shipment detail", async ({
  page,
}, testInfo) => {
  const shipmentName = webE2eShipmentName(testInfo);

  await page.goto("/sign-in");
  await expect(page.getByRole("heading", { name: "Local sign in" })).toBeVisible();

  await page.getByRole("link", { name: "Continue to shipments" }).click();
  await expectCustomerShipmentsRouteReady(page);
  await expectNoAxeViolations(page);

  await openCreateShipmentForm(page);
  await selectShipmentPlace(page, testIds.shipments.originInput, `${shipmentName} origin`);
  await selectShipmentPlace(
    page,
    testIds.shipments.destinationInput,
    `${shipmentName} destination`,
  );
  await page.getByLabel("Delivery window start").fill(e2eDeliveryWindowStart);
  await page.getByLabel("Delivery window end").fill(e2eDeliveryWindowEnd);
  await page.getByLabel("Priority").selectOption("critical");
  await page.getByLabel("Contact reference").fill(`PO ${shipmentName}`);
  await page.getByTestId(testIds.shipments.submitButton).click();

  await expect(page).toHaveURL(/\/app\/shipments\/.+/u);
  await expect(page.getByRole("heading", { name: /Shipment SP-/u })).toBeVisible();
  const routeMap = page.getByTestId(testIds.shipments.map);
  await expect(routeMap).toBeVisible();
  const routeCheckpoints = routeMap.getByLabel("Route checkpoints");
  await expect(
    routeCheckpoints.getByRole("listitem", {
      name: `${e2ePlaceLabel(`${shipmentName} origin`)}, Pending`,
    }),
  ).toBeVisible();
  await expect(
    routeCheckpoints.getByRole("listitem", {
      name: `${e2ePlaceLabel(`${shipmentName} destination`)}, Pending`,
    }),
  ).toBeVisible();
  await expect(page.getByRole("region", { name: "Customer-visible timeline" })).toBeVisible();
  const summary = page.getByLabel("Customer shipment summary");
  await expect(summary.getByLabel("Current ETA")).toBeVisible();
  await expect(summary.getByLabel("Risk")).toContainText("Low");
  await expect(page.getByRole("button", { name: "Archive or cancel shipment" })).toBeVisible();
  await expectNoAxeViolations(page);
});

test("admin operations flow assigns a shipment and resolves an exception", async ({
  page,
}, testInfo) => {
  const shipmentName = webE2eShipmentName(testInfo);

  await page.goto("/sign-in");
  await page.getByRole("link", { name: "Continue to shipments" }).click();
  await expectCustomerShipmentsRouteReady(page);
  await createCustomerShipment(page, shipmentName);
  const shipmentId = shipmentIdFromUrl(page) as ShipmentId;

  const customerHeading = page.getByRole("heading", { name: /Shipment SP-/u });
  await expect(customerHeading).toBeVisible();
  const createdReferenceCode = (await customerHeading.textContent())?.replace("Shipment ", "");

  if (createdReferenceCode === undefined || createdReferenceCode.length === 0) {
    throw new Error("Expected created shipment detail heading to include a reference code");
  }

  await switchLocalUser(page, "Avery Dispatcher");
  await page.goto("/app/admin/operations");
  await expect(page.getByRole("heading", { name: "Operations board" })).toBeVisible();
  await expect(page.getByText("Exception queue")).toBeVisible();

  await selectAssignmentDriver(page, "Maya Driver");
  await page.getByRole("button", { name: `Assign ${createdReferenceCode}` }).click();
  await expect(page.getByText("Assigned to Maya Driver.")).toBeVisible();

  const driverClient = await authenticatedConvexClient("test-driver");
  await driverClient.mutation(webApi.shipments.reportException, {
    description: "Traffic delay reported by admin operations smoke.",
    kind: "traffic_delay",
    severity: "high",
    shipmentId,
  });

  await page.goto(`/app/admin/shipments/${shipmentId}`);
  await expect(page.getByRole("heading", { name: createdReferenceCode })).toBeVisible();
  await expect(
    page.getByText("Traffic delay reported by admin operations smoke.").first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Acknowledge exception" }).click();
  await page.getByLabel("Resolution note").fill("Resolved by admin operations smoke.");
  await page.getByLabel("Send customer update").check();
  await page.getByLabel("Customer-visible update").fill("A dispatcher resolved the exception.");
  await page.getByRole("button", { name: "Resolve exception" }).click();
  await expect(page.getByText("Exception resolved.")).toBeVisible();
  await expectNoAxeViolations(page);
});

test("full shipment pulse journey reaches delivered state and trace evidence", async ({
  page,
}, testInfo) => {
  const shipmentName = webE2eShipmentName(testInfo);

  await page.goto("/sign-in");
  await page.getByRole("link", { name: "Continue to shipments" }).click();
  await expectCustomerShipmentsRouteReady(page);
  await createCustomerShipment(page, shipmentName);

  const shipmentId = shipmentIdFromUrl(page) as ShipmentId;
  const customerHeading = page.getByRole("heading", { name: /Shipment SP-/u });
  await expect(customerHeading).toBeVisible();
  const createdReferenceCode = (await customerHeading.textContent())?.replace("Shipment ", "");

  if (createdReferenceCode === undefined || createdReferenceCode.length === 0) {
    throw new Error("Expected created shipment detail heading to include a reference code");
  }

  await switchLocalUser(page, "Avery Dispatcher");
  await page.goto("/app/admin/operations");
  await expect(page.getByRole("heading", { name: "Operations board" })).toBeVisible();
  await selectAssignmentDriver(page, "Maya Driver");
  await page.getByRole("button", { name: `Assign ${createdReferenceCode}` }).click();
  await expect(page.getByText("Assigned to Maya Driver.")).toBeVisible();

  const driverClient = await authenticatedConvexClient("test-driver");
  const assignedDetail = await driverClient.query(webApi.shipments.driverGet, { shipmentId });
  const checkpointId = nextCheckpointId(assignedDetail);
  await driverClient.mutation(webApi.shipments.completeCheckpoint, { checkpointId, shipmentId });
  await driverClient.mutation(webApi.shipments.reportException, {
    description: "Traffic delay reported by full journey smoke.",
    kind: "traffic_delay",
    severity: "high",
    shipmentId,
  });

  await page.goto(`/app/admin/shipments/${shipmentId}`);
  await expect(page.getByRole("heading", { name: createdReferenceCode })).toBeVisible();
  await expect(
    page.getByText("Traffic delay reported by full journey smoke.").first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Acknowledge exception" }).click();
  await expect(page.getByText("Exception acknowledged.")).toBeVisible();
  await page.getByLabel("Resolution note").fill("Resolved by full journey smoke.");
  await page.getByLabel("Send customer update").check();
  await page.getByLabel("Customer-visible update").fill("Your shipment is back on track.");
  await page.getByRole("button", { name: "Resolve exception" }).click();
  await expect(page.getByText("Exception resolved.")).toBeVisible();

  await driverClient.mutation(webApi.shipments.submitProofOfDelivery, {
    confirmationType: "signature_on_file",
    recipientName: "Casey Receiver",
    shipmentId,
  });

  await switchLocalUser(page, "Riley Customer");
  await page.goto(`/app/shipments/${shipmentId}`);
  await expect(
    page.getByRole("heading", { name: `Shipment ${createdReferenceCode}` }),
  ).toBeVisible();
  const summary = page.getByLabel("Customer shipment summary");
  await expect(summary.getByLabel("Status")).toContainText("Delivered");
  await expect(summary.getByLabel("Risk")).toContainText("None");
  const proofOfDelivery = page.getByRole("region", { name: "Proof of delivery" });
  await expect(proofOfDelivery.getByLabel("Recipient")).toContainText("Casey Receiver");
  await expect(proofOfDelivery.getByLabel("Confirmation")).toContainText("Signature on file");

  await page.waitForTimeout(2_500);
  await waitForDeliveredShipmentTrace(shipmentId);
  await page.goto("/app/telemetry");
  await expect(page.getByRole("heading", { name: "Trace viewer" })).toBeVisible();
  const shipmentStateJson = await selectCustomerTraceForShipment(page, shipmentId);
  await expect(page.getByText("shipment.state", { exact: true })).toBeVisible();
  await expect(shipmentStateJson).toContainText(shipmentId);
  await expect(shipmentStateJson).toContainText('"status": "delivered"');
  await expectNoAxeViolations(page);
});

test("mobile app shell wraps navigation and filters without covering content", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile shell layout guard.");

  await switchLocalUser(page, "Riley Customer");
  await page.goto("/app/shipments");
  await expectCustomerShipmentsRouteReady(page);

  const layout = await page.evaluate(() => {
    const rectFor = (
      selector: string,
    ): null | {
      readonly height: number;
      readonly scrollWidth: number;
      readonly width: number;
      readonly x: number;
      readonly y: number;
    } => {
      const element = document.querySelector(selector);

      if (element === null) {
        return null;
      }

      const rect = element.getBoundingClientRect();

      return {
        height: Math.round(rect.height),
        scrollWidth: element.scrollWidth,
        width: Math.round(rect.width),
        x: Math.round(rect.x),
        y: Math.round(rect.y),
      };
    };
    const allStatuses = Array.from(document.querySelectorAll("button")).find((button) =>
      button.textContent.includes("All statuses"),
    );

    return {
      allStatuses:
        allStatuses === undefined
          ? null
          : {
              height: Math.round(allStatuses.getBoundingClientRect().height),
              whiteSpace: getComputedStyle(allStatuses).whiteSpace,
            },
      bodyClientWidth: document.body.clientWidth,
      bodyScrollWidth: document.body.scrollWidth,
      content: rectFor('[class*="appContent_"]'),
      localTools: rectFor('[class*="appLocalTools"]'),
      sideNav: rectFor('[class*="sideNav"]'),
      topBar: rectFor('[class*="topBar"]'),
    };
  });

  expect(layout.topBar).not.toBeNull();
  expect(layout.sideNav).not.toBeNull();
  expect(layout.localTools).not.toBeNull();
  expect(layout.content).not.toBeNull();
  expect(layout.allStatuses).not.toBeNull();
  expect(layout.bodyScrollWidth).toBe(layout.bodyClientWidth);
  expect(layout.topBar?.height).toBeLessThanOrEqual(132);
  expect(layout.sideNav?.width).toBe(layout.bodyClientWidth);
  expect(layout.sideNav?.y).toBeGreaterThanOrEqual(
    (layout.topBar?.y ?? 0) + (layout.topBar?.height ?? 0) - 1,
  );
  expect(layout.content?.y).toBeGreaterThanOrEqual(
    (layout.localTools?.y ?? 0) + (layout.localTools?.height ?? 0) - 1,
  );
  expect(layout.content?.y).toBeLessThanOrEqual(260);
  expect(layout.allStatuses?.whiteSpace).toBe("nowrap");
  expect(layout.allStatuses?.height).toBeLessThanOrEqual(46);

  await page.goto("/app/demo-access");
  await expect(
    page.getByRole("heading", { name: "Choose your Shipment Pulse demo access" }),
  ).toBeVisible();
  const shortPageLayout = await page.evaluate(() => {
    const rectFor = (
      selector: string,
    ): null | {
      readonly height: number;
      readonly left: number;
      readonly right: number;
      readonly y: number;
    } => {
      const element = document.querySelector(selector);

      if (element === null) {
        return null;
      }

      const rect = element.getBoundingClientRect();

      return {
        height: Math.round(rect.height),
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        y: Math.round(rect.y),
      };
    };

    return {
      activeNav: rectFor('[class*="sideNavItem"][data-active="true"]'),
      bodyClientWidth: document.body.clientWidth,
      bodyScrollWidth: document.body.scrollWidth,
      content: rectFor('[class*="appContent_"]'),
      localTools: rectFor('[class*="appLocalTools"]'),
      sideNav: rectFor('[class*="sideNav"]'),
      topBar: rectFor('[class*="topBar"]'),
    };
  });

  expect(shortPageLayout.bodyScrollWidth).toBe(shortPageLayout.bodyClientWidth);
  expect(shortPageLayout.topBar?.height).toBeLessThanOrEqual(132);
  expect(shortPageLayout.sideNav?.height).toBeLessThanOrEqual(60);
  expect(shortPageLayout.localTools?.y).toBeGreaterThanOrEqual(
    (shortPageLayout.sideNav?.y ?? 0) + (shortPageLayout.sideNav?.height ?? 0) - 1,
  );
  expect(shortPageLayout.content?.y).toBeLessThanOrEqual(260);
  expect(shortPageLayout.activeNav?.left).toBeGreaterThanOrEqual(0);
  expect(shortPageLayout.activeNav?.right).toBeLessThanOrEqual(shortPageLayout.bodyClientWidth);
  await expectNoAxeViolations(page);
});

test("mobile shipment detail keeps hero actions readable", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile hero layout guard.");

  await switchLocalUser(page, "Riley Customer");
  await page.goto("/app/shipments");
  await expectCustomerShipmentsRouteReady(page);

  const detailLink = page.locator('a[href*="/app/shipments/"]').first();
  const detailHref = await detailLink.getAttribute("href");

  if (detailHref === null) {
    throw new Error("Expected a seeded customer shipment detail link.");
  }

  await page.goto(detailHref);
  await expect(page.getByRole("heading", { name: /Shipment SP-/u })).toBeVisible();

  const backButton = page.getByRole("button", { name: "Back to shipments" });
  await expect(backButton).toBeVisible();
  const backButtonBox = await backButton.boundingBox();

  if (backButtonBox === null) {
    throw new Error("Expected the back button to have a rendered box.");
  }

  expect(backButtonBox.width).toBeGreaterThan(120);
  expect(backButtonBox.height).toBeLessThanOrEqual(52);
  await expectNoAxeViolations(page);
});

async function expectCustomerShipmentsRouteReady(page: Page): Promise<void> {
  await expect(page.getByRole("heading", { exact: true, name: "Shipments" })).toBeVisible();
  await expect(
    page.getByText("Track active shipments, delivery risk, and proof of delivery"),
  ).toBeVisible();
}

async function expectNoAxeViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
}

async function createCustomerShipment(page: Page, shipmentName: string): Promise<void> {
  await openCreateShipmentForm(page);
  await selectShipmentPlace(page, testIds.shipments.originInput, `${shipmentName} origin`);
  await selectShipmentPlace(
    page,
    testIds.shipments.destinationInput,
    `${shipmentName} destination`,
  );
  await page.getByLabel("Delivery window start").fill(e2eDeliveryWindowStart);
  await page.getByLabel("Delivery window end").fill(e2eDeliveryWindowEnd);
  await page.getByLabel("Priority").selectOption("critical");
  await page.getByLabel("Contact reference").fill(`PO ${shipmentName}`);
  await page.getByTestId(testIds.shipments.submitButton).click();
  await expect(page).toHaveURL(/\/app\/shipments\/.+/u);
}

async function selectShipmentPlace(page: Page, testId: string, query: string): Promise<void> {
  await page.getByTestId(testId).fill(query);
  await page.getByRole("option", { name: e2ePlaceLabel(query) }).click();
}

async function installE2eProviderRoutes(page: Page): Promise<void> {
  await page.route("**/__e2e-geocode**", async (route) => {
    const url = new URL(route.request().url());
    const query = url.searchParams.get("q")?.trim() ?? "Shipment Pulse E2E";
    const coordinate = e2eCoordinate(query);

    await route.fulfill({
      contentType: "application/json",
      json: {
        features: [
          {
            geometry: {
              coordinates: [coordinate.longitude, coordinate.latitude],
            },
            properties: {
              city: "Cape Town",
              country: "South Africa",
              name: query,
              osm_id: e2eNumericId(query),
              osm_type: "N",
            },
          },
        ],
      },
    });
  });

  await page.route("**/__e2e-route/**", async (route) => {
    const url = new URL(route.request().url());
    const coordinateSegment = url.pathname.split("/").at(-1) ?? "";
    const [origin, destination] = coordinateSegment
      .split(";")
      .map((coordinateText) => e2eCoordinateFromOsrmCoordinate(coordinateText));
    const start = origin ?? { latitude: -33.92, longitude: 18.42 };
    const end = destination ?? { latitude: -33.94, longitude: 18.86 };
    const midpoint = {
      latitude: (start.latitude + end.latitude) / 2,
      longitude: (start.longitude + end.longitude) / 2,
    };

    await route.fulfill({
      contentType: "application/json",
      json: {
        routes: [
          {
            distance: 54_183.2,
            duration: 2_507.7,
            geometry: {
              coordinates: [
                [start.longitude, start.latitude],
                [midpoint.longitude, midpoint.latitude],
                [end.longitude, end.latitude],
              ],
            },
          },
        ],
      },
    });
  });
}

function e2ePlaceLabel(query: string): string {
  return `${query}, Cape Town, South Africa`;
}

function e2eCoordinate(query: string): { readonly latitude: number; readonly longitude: number } {
  const offset = (e2eNumericId(query) % 1000) / 100_000;

  return {
    latitude: -33.92 - offset,
    longitude: 18.42 + offset,
  };
}

function e2eNumericId(value: string): number {
  return Array.from(value).reduce(
    (hash, character) => (hash * 31 + character.charCodeAt(0)) % 1_000_000,
    17,
  );
}

function e2eCoordinateFromOsrmCoordinate(
  value: string,
): { readonly latitude: number; readonly longitude: number } | undefined {
  const [longitudeText, latitudeText] = value.split(",");
  const longitude = Number(longitudeText);
  const latitude = Number(latitudeText);

  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) {
    return undefined;
  }

  return { latitude, longitude };
}

async function selectAssignmentDriver(page: Page, driverName: string): Promise<void> {
  const assignment = page.getByRole("region", { name: "Driver assignment" });
  await assignment.getByRole("combobox", { name: "Driver" }).selectOption({ label: driverName });
}

async function openCreateShipmentForm(page: Page): Promise<void> {
  const workflow = page.getByRole("region", { name: "Create shipment workflow" });

  if (!(await workflow.isVisible())) {
    await page.getByRole("button", { name: "Open create shipment form" }).click();
  }

  await expect(workflow).toBeVisible();
}

async function switchLocalUser(page: Page, displayName: string): Promise<void> {
  await page.goto("/sign-in");
  await expect(page.getByRole("heading", { name: "Local sign in" })).toBeVisible();
  const userButton = page.getByRole("button", { name: displayName });
  await userButton.click();
  await expect(userButton).toHaveAttribute("aria-pressed", "true");
}

async function selectCustomerTraceForShipment(
  page: Page,
  shipmentId: ShipmentId,
): Promise<Locator> {
  const traceButtons = page.getByRole("button", {
    name: /shipments\.customer(?:Detail|Get)/u,
  });

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const traceCount = await traceButtons.count();

    for (let index = 0; index < traceCount; index += 1) {
      await traceButtons.nth(index).click();
      const shipmentStateJson = page
        .locator("pre")
        .filter({ hasText: '"name": "shipment.state"' })
        .filter({ hasText: shipmentId })
        .first();

      try {
        await expect(shipmentStateJson).toContainText('"status": "delivered"', { timeout: 750 });
        return shipmentStateJson;
      } catch {
        // Try the next trace. The viewer can include multiple customer detail traces.
      }
    }

    await page.waitForTimeout(500);
    await page.reload();
    await expect(page.getByRole("heading", { name: "Trace viewer" })).toBeVisible();
  }

  throw new Error(`Expected a customer detail trace with delivered shipment ${shipmentId}`);
}

function webE2eShipmentName(testInfo: TestInfo): string {
  const projectLabel = testInfo.project.name.includes("mobile") ? "m" : "d";

  return `E2E ${projectLabel} ${String(Date.now()).slice(-8)}`;
}

type LocalE2eUserId = "test-admin" | "test-driver";

async function authenticatedConvexClient(userId: LocalE2eUserId): Promise<ConvexHttpClient> {
  const client = new ConvexHttpClient(convexUrl());
  client.setAuth(await localAuthToken(userId));
  return client;
}

async function localAuthToken(userId: LocalE2eUserId): Promise<string> {
  const response = await fetch("http://127.0.0.1:4522/token", {
    body: JSON.stringify({ userId }),
    headers: { "content-type": "application/json" },
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(`Local auth token request failed with status ${String(response.status)}`);
  }

  const body = (await response.json()) as { readonly token?: string };

  if (typeof body.token !== "string") {
    throw new Error("Local auth token response did not include a token");
  }

  return body.token;
}

async function clearLocalTelemetry(): Promise<void> {
  const response = await fetch(
    "http://127.0.0.1:4510/v1/local-data?confirm=delete-local-telemetry",
    { method: "DELETE" },
  );

  if (!response.ok) {
    throw new Error(`Local telemetry reset failed with status ${String(response.status)}`);
  }
}

async function waitForDeliveredShipmentTrace(shipmentId: ShipmentId): Promise<void> {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    if (await collectorHasDeliveredShipmentTrace(shipmentId)) {
      return;
    }

    await new Promise((resolve) => {
      setTimeout(resolve, 500);
    });
  }

  throw new Error(`Expected local collector to store delivered shipment trace ${shipmentId}`);
}

async function collectorHasDeliveredShipmentTrace(shipmentId: ShipmentId): Promise<boolean> {
  const tracesResponse = await fetch("http://127.0.0.1:4510/v1/traces");

  if (!tracesResponse.ok) {
    throw new Error(`Trace list failed with status ${String(tracesResponse.status)}`);
  }

  const traces = (await tracesResponse.json()) as {
    readonly traces?: readonly { readonly operationName?: string; readonly traceId?: string }[];
  };

  for (const trace of traces.traces ?? []) {
    if (
      typeof trace.operationName !== "string" ||
      !customerDetailTelemetryOperations.has(trace.operationName) ||
      typeof trace.traceId !== "string"
    ) {
      continue;
    }

    const traceResponse = await fetch(`http://127.0.0.1:4510/v1/traces/${trace.traceId}`);

    if (!traceResponse.ok) {
      continue;
    }

    const traceDetail = await traceResponse.text();

    if (
      traceDetail.includes(shipmentId) &&
      traceDetail.includes('"name":"shipment.state"') &&
      traceDetail.includes('"status":"delivered"')
    ) {
      return true;
    }
  }

  return false;
}

function convexUrl(): string {
  return "http://127.0.0.1:3210";
}

function shipmentIdFromUrl(page: Page): string {
  const shipmentId = new URL(page.url()).pathname.split("/").pop();

  if (shipmentId === undefined || shipmentId.length === 0) {
    throw new Error(`Expected shipment detail URL, got ${page.url()}`);
  }

  return shipmentId;
}

function nextCheckpointId(
  detail: ShipmentDetail | null,
): ShipmentDetail["checkpoints"][number]["_id"] {
  if (detail === null) {
    throw new Error("Expected driver shipment detail after admin assignment");
  }

  const checkpoint = detail.checkpoints.find((candidate) => candidate.status !== "completed");

  if (checkpoint === undefined) {
    throw new Error("Expected assigned shipment to include an incomplete checkpoint");
  }

  return checkpoint._id;
}
