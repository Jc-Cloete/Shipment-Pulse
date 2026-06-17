import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { testIds } from "@starter/core";

test("public shell renders without protected-route readiness", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Agent Starter" })).toBeVisible();
  await expect(page.getByRole("link", { exact: true, name: "Projects" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign in" }).first()).toBeVisible();
  await expectNoAxeViolations(page);
});

test("local projects flow covers live data, editing, archiving, and user isolation", async ({
  page,
}, testInfo) => {
  const projectName = webE2eProjectName(testInfo);
  const updatedProjectName = `${projectName} edited`;

  await page.goto("/sign-in");
  await expect(page.getByRole("heading", { name: "Local sign in" })).toBeVisible();

  await page.getByRole("link", { name: "Continue to projects" }).click();
  await expectProjectsRouteReady(page);
  await expectNoAxeViolations(page);

  await page.getByTestId(testIds.projects.nameInput).fill(projectName);
  await page.getByTestId(testIds.projects.descriptionInput).fill("Created by Playwright.");
  await page.getByTestId(testIds.projects.submitButton).click();
  const projectLink = page.getByRole("link", { name: projectName });
  await expect(projectLink).toBeVisible();

  await page.goto(await hrefFor(projectLink));
  await expect(page.getByRole("heading", { name: projectName })).toBeVisible();

  await page.getByTestId(testIds.projects.nameInput).fill(updatedProjectName);
  await page.getByTestId(testIds.projects.descriptionInput).fill("Updated by Playwright.");
  await page.getByRole("button", { name: "Save project" }).click();
  await expect(page.getByRole("heading", { name: updatedProjectName })).toBeVisible();
  await expectNoAxeViolations(page);

  await page.getByRole("button", { name: "Archive project" }).click();
  await expect(page).toHaveURL(/\/app\/projects$/u);
  await expectProjectsRouteReady(page);
  await expect(page.getByRole("link", { name: updatedProjectName })).toHaveCount(0);

  await page.getByRole("button", { name: "Test User B" }).click();
  await expectProjectsRouteReady(page);
  await expect(page.getByText("No projects yet.")).toBeVisible();
  await expect(page.getByText(updatedProjectName)).toHaveCount(0);

  await page.getByLabel("Workspace").getByRole("link", { name: "Profile" }).click();
  await expect(page.getByTestId(testIds.profile.diagnosticsPanel)).toBeVisible();
  await expect(page.getByText("test-user-b@example.test")).toBeVisible();
  await expectNoAxeViolations(page);
});

async function expectProjectsRouteReady(page: Page): Promise<void> {
  await expect(page.getByRole("heading", { exact: true, name: "Projects" })).toBeVisible();
  await expect(page.getByText("Convex live queries keep this list current")).toBeVisible();
}

async function expectNoAxeViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
}

function webE2eProjectName(testInfo: TestInfo): string {
  return `E2E ${testInfo.project.name} ${String(Date.now())}`;
}

async function hrefFor(locator: Locator): Promise<string> {
  const href = await locator.getAttribute("href");

  if (href === null) {
    throw new Error("Expected project link to expose an href");
  }

  return href;
}
