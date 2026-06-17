import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { testIds } from "@starter/core";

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
