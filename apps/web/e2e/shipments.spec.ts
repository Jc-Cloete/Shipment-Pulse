import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { testIds } from "@starter/core";
import { ConvexHttpClient } from "convex/browser";
import { type ShipmentDetail, type ShipmentId, webApi } from "../src/convex/api.js";

test("customer shipment flow creates a customer-safe shipment detail", async ({
  page,
}, testInfo) => {
  const shipmentName = webE2eShipmentName(testInfo);

  await page.goto("/sign-in");
  await expect(page.getByRole("heading", { name: "Local sign in" })).toBeVisible();

  await page.getByRole("link", { name: "Continue to shipments" }).click();
  await expectCustomerShipmentsRouteReady(page);
  await expectNoAxeViolations(page);

  await page.getByTestId(testIds.shipments.originInput).fill(`${shipmentName} origin`);
  await page.getByTestId(testIds.shipments.destinationInput).fill(`${shipmentName} destination`);
  await page.getByLabel("Delivery window start").fill("2026-07-01T10:00:00.000Z");
  await page.getByLabel("Delivery window end").fill("2026-07-01T12:00:00.000Z");
  await page.getByLabel("Priority").selectOption("critical");
  await page.getByLabel("Contact reference").fill(`PO ${shipmentName}`);
  await page.getByTestId(testIds.shipments.submitButton).click();

  await expect(page).toHaveURL(/\/app\/shipments\/.+/u);
  await expect(page.getByRole("heading", { name: /Shipment SP-/u })).toBeVisible();
  await expect(page.getByText(`${shipmentName} origin`)).toBeVisible();
  await expect(page.getByText(`${shipmentName} destination`)).toBeVisible();
  await expect(page.getByTestId(testIds.shipments.map)).toBeVisible();
  await expect(page.getByText("Customer-visible timeline")).toBeVisible();
  await expect(page.getByText("Current ETA")).toBeVisible();
  await expect(page.getByText("Risk: Low")).toBeVisible();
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

  const customerHeading = page.getByRole("heading", { name: /Shipment SP-/u });
  await expect(customerHeading).toBeVisible();
  const createdReferenceCode = (await customerHeading.textContent())?.replace("Shipment ", "");

  if (createdReferenceCode === undefined || createdReferenceCode.length === 0) {
    throw new Error("Expected created shipment detail heading to include a reference code");
  }

  await page.getByRole("button", { name: "Avery Dispatcher" }).click();
  await page.goto("/app/admin/operations");
  await expect(page.getByRole("heading", { name: "Operations board" })).toBeVisible();
  await expect(page.getByText("Exception queue")).toBeVisible();

  await page.getByLabel("Driver").selectOption({ label: "Maya Driver" });
  await page.getByRole("button", { name: `Assign ${createdReferenceCode}` }).click();
  await expect(page.getByText("Assigned to Maya Driver.")).toBeVisible();

  await page.getByRole("link", { name: "SP-DEMO-1003" }).click();
  await expect(page.getByRole("heading", { name: "Admin shipment console" })).toBeVisible();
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

  await page.getByRole("button", { name: "Avery Dispatcher" }).click();
  await page.goto("/app/admin/operations");
  await expect(page.getByRole("heading", { name: "Operations board" })).toBeVisible();
  await page.getByLabel("Driver").selectOption({ label: "Maya Driver" });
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
  await expect(page.getByRole("heading", { name: "Admin shipment console" })).toBeVisible();
  await expect(page.getByText("Traffic delay reported by full journey smoke.")).toBeVisible();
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

  await page.getByRole("button", { name: "Riley Customer" }).click();
  await page.goto(`/app/shipments/${shipmentId}`);
  await expect(
    page.getByRole("heading", { name: `Shipment ${createdReferenceCode}` }),
  ).toBeVisible();
  await expect(page.getByText("Delivered")).toBeVisible();
  await expect(page.getByText("Risk: None")).toBeVisible();
  await expect(page.getByText("Signed by Casey Receiver")).toBeVisible();
  await expect(page.getByText("Signature on file")).toBeVisible();

  await page.waitForTimeout(2_500);
  await page.goto("/app/telemetry");
  await expect(page.getByRole("heading", { name: "Trace viewer" })).toBeVisible();
  await page
    .getByRole("button", { name: /shipments\.customerGet/u })
    .first()
    .click();
  await expect(page.getByText("shipment.state")).toBeVisible();
  await expect(page.getByText(shipmentId)).toBeVisible();
  await expect(page.getByText('"status": "delivered"')).toBeVisible();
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
  await page.getByTestId(testIds.shipments.originInput).fill(`${shipmentName} origin`);
  await page.getByTestId(testIds.shipments.destinationInput).fill(`${shipmentName} destination`);
  await page.getByLabel("Delivery window start").fill("2026-07-01T10:00:00.000Z");
  await page.getByLabel("Delivery window end").fill("2026-07-01T12:00:00.000Z");
  await page.getByLabel("Priority").selectOption("critical");
  await page.getByLabel("Contact reference").fill(`PO ${shipmentName}`);
  await page.getByTestId(testIds.shipments.submitButton).click();
  await expect(page).toHaveURL(/\/app\/shipments\/.+/u);
}

function webE2eShipmentName(testInfo: TestInfo): string {
  return `E2E ${testInfo.project.name} ${String(Date.now())}`;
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
