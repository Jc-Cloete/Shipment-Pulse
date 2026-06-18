import { expect, test, type Locator, type Page } from "@playwright/test";

test("component gallery timelines and chart tooltips respect composed layouts and themes", async ({
  page,
}) => {
  await page.goto("/app/dev/components");
  await setThemeMode(page, "dark");

  await page
    .getByRole("heading", { exact: true, name: "Admin shipment console" })
    .scrollIntoViewIfNeeded();
  const internalTimeline = page.getByRole("list", { name: "Internal operations timeline" });
  await expect(internalTimeline).toBeVisible();

  const contentWidths = await timelineContentWidths(internalTimeline);
  expect(contentWidths.every((width) => width >= 120)).toBe(true);
  await expectDenseBadgesDoNotWrap(page);

  const darkTooltip = await showThroughputTooltip(page);
  const darkTooltipStyles = await tooltipStyles(darkTooltip);
  expect(darkTooltipStyles.backgroundColor).not.toBe("rgb(255, 255, 255)");
  expect(darkTooltipStyles.color).not.toBe("rgb(17, 24, 39)");
  await expectThroughputLabelsAboveChart(page);
  await expectDoughnutTooltipAboveCenterLabel(page);

  await setThemeMode(page, "light");

  const lightTooltip = await showThroughputTooltip(page);
  const lightTooltipStyles = await tooltipStyles(lightTooltip);
  expect(lightTooltipStyles.backgroundColor).not.toBe(darkTooltipStyles.backgroundColor);
  expect(lightTooltipStyles.color).not.toBe(darkTooltipStyles.color);
});

async function setThemeMode(page: Page, mode: "dark" | "light"): Promise<void> {
  const themeButton = page.getByRole("button", { exact: true, name: mode });
  await themeButton.click();
  await expect(themeButton).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(`[data-theme="${mode}"]`).first()).toBeVisible();
}

async function timelineContentWidths(timeline: Locator): Promise<readonly number[]> {
  return timeline.locator("li").evaluateAll((items) =>
    items.map((item) => {
      const content = Array.from(item.children).find((child) =>
        Array.from(child.classList).some((className) => className.includes("timelineContent")),
      );

      return content?.getBoundingClientRect().width ?? 0;
    }),
  );
}

async function expectDenseBadgesDoNotWrap(page: Page): Promise<void> {
  const exceptionQueue = page.getByTestId("adminOperations.exceptionQueue");
  await exceptionQueue.scrollIntoViewIfNeeded();
  const badgeStyles = await exceptionQueue.locator('[class*="badge"]').evaluateAll((badges) =>
    badges.map((badge) => {
      const styles = getComputedStyle(badge);

      return {
        text: badge.textContent.replace(/\s+/gu, " ").trim(),
        whiteSpace: styles.whiteSpace,
      };
    }),
  );
  const denseStatusBadges = badgeStyles.filter((badge) =>
    ["High", "Medium", "Open", "Acknowledged"].includes(badge.text),
  );

  expect(denseStatusBadges.length).toBeGreaterThan(0);
  expect(denseStatusBadges.every((badge) => badge.whiteSpace === "nowrap")).toBe(true);
}

async function showThroughputTooltip(page: Page): Promise<Locator> {
  const panel = page.getByRole("region", { name: "Gallery throughput" });
  await panel.scrollIntoViewIfNeeded();
  const chart = panel.locator('[aria-label="Gallery shipment throughput"] .recharts-wrapper');
  await expect(chart).toBeVisible();
  const chartBox = await chart.boundingBox();

  if (chartBox === null) {
    throw new Error("Expected gallery throughput chart to have a rendered box.");
  }

  await page.mouse.move(chartBox.x + chartBox.width * 0.58, chartBox.y + chartBox.height * 0.42);
  const tooltip = page.getByRole("tooltip", { name: /Gallery shipment throughput/u });
  await expect(tooltip).toBeVisible();
  return tooltip;
}

async function expectThroughputLabelsAboveChart(page: Page): Promise<void> {
  const panel = page.getByRole("region", { name: "Gallery throughput" });
  const zLayers = await panel.evaluate((element) => {
    const chart = element.querySelector(
      '[aria-label="Gallery shipment throughput"] .recharts-responsive-container',
    );
    const labelLayer = Array.from(element.querySelectorAll("ul")).find((candidate) =>
      candidate.textContent.includes("Scanned"),
    );

    return {
      chart: chart === null ? null : getComputedStyle(chart).zIndex,
      labelLayer: labelLayer === undefined ? null : getComputedStyle(labelLayer).zIndex,
    };
  });

  expect(zLayers).toEqual({ chart: "auto", labelLayer: "2" });
}

async function expectDoughnutTooltipAboveCenterLabel(page: Page): Promise<void> {
  const panel = page.getByRole("region", { name: "On-time rate" });
  await panel.scrollIntoViewIfNeeded();
  const chart = panel.locator('[aria-label="On-time rate chart"] .recharts-wrapper');
  await expect(chart).toBeVisible();
  const sector = panel.locator(".recharts-pie-sector path");
  await expect(sector.first()).toBeVisible();
  const hoverPoint = await sector.evaluateAll((paths) => {
    const ratios: readonly (readonly [number, number])[] = [
      [0.5, 0.5],
      [0.8, 0.5],
      [0.2, 0.5],
      [0.5, 0.25],
      [0.5, 0.75],
      [0.75, 0.25],
      [0.75, 0.75],
      [0.25, 0.25],
      [0.25, 0.75],
    ];

    for (const path of paths) {
      const rect = path.getBoundingClientRect();

      for (const [xRatio, yRatio] of ratios) {
        const x = rect.left + rect.width * xRatio;
        const y = rect.top + rect.height * yRatio;

        if (document.elementFromPoint(x, y) === path) {
          return { x, y };
        }
      }
    }

    return null;
  });

  if (hoverPoint === null || !Number.isFinite(hoverPoint.x) || !Number.isFinite(hoverPoint.y)) {
    throw new Error("Expected on-time doughnut sector to expose a hoverable point.");
  }

  await page.mouse.move(hoverPoint.x, hoverPoint.y);
  const tooltip = page.getByRole("tooltip", { name: /On-time rate chart/u });
  await expect(tooltip).toBeVisible();

  const stack = await tooltip.evaluate((element) => {
    const chartVisual = element.closest('[role="img"]');
    const centerLabel = chartVisual?.querySelector('[class*="doughnutCenter"]') ?? null;
    const responsiveContainer =
      chartVisual?.querySelector(".recharts-responsive-container") ?? null;
    const tooltipWrapper = element.closest(".recharts-tooltip-wrapper");

    return {
      centerLabel: centerLabel === null ? null : getComputedStyle(centerLabel).zIndex,
      responsiveContainer:
        responsiveContainer === null ? null : getComputedStyle(responsiveContainer).zIndex,
      tooltip: getComputedStyle(element).zIndex,
      tooltipWrapper: tooltipWrapper === null ? null : getComputedStyle(tooltipWrapper).zIndex,
    };
  });

  expect(stack).toEqual({
    centerLabel: "2",
    responsiveContainer: "auto",
    tooltip: "30",
    tooltipWrapper: "30",
  });
  expect(Number(stack.tooltipWrapper)).toBeGreaterThan(Number(stack.centerLabel));
}

async function tooltipStyles(tooltip: Locator): Promise<{
  readonly backgroundColor: string;
  readonly color: string;
}> {
  return tooltip.evaluate((element) => {
    const styles = getComputedStyle(element);

    return {
      backgroundColor: styles.backgroundColor,
      color: styles.color,
    };
  });
}
