import { expect, test, type Locator, type Page } from "@playwright/test";

type ChartHoverPoint = {
  readonly x: number;
  readonly y: number;
};

test("component gallery timelines and chart tooltips respect composed layouts and themes", async ({
  page,
}) => {
  await page.goto("/app/dev/components");
  await setThemeMode(page, "dark");

  await page.getByRole("heading", { exact: true, name: "SP-RISK" }).scrollIntoViewIfNeeded();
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
      '[aria-label="Gallery shipment throughput"] .recharts-wrapper',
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
  const sector = panel.locator('[aria-label="On-time rate chart"] .recharts-pie-sector path');
  await expect(sector.first()).toBeVisible();
  const hoverPoint = await waitForHoverableSectorPoint(page, sector);

  await page.mouse.move(hoverPoint.x, hoverPoint.y);
  const tooltip = page.getByRole("tooltip", { name: /On-time rate chart/u });
  await expect(tooltip).toBeVisible();

  const stack = await tooltip.evaluate((element) => {
    const chartVisual = element.closest('[role="img"]');
    const centerLabel = chartVisual?.querySelector('[class*="doughnutCenter"]') ?? null;
    const chartFrame = chartVisual?.querySelector('[class*="chartFrame"]') ?? null;
    const tooltipWrapper = element.closest(".recharts-tooltip-wrapper");

    return {
      chartFrame: chartFrame === null ? null : getComputedStyle(chartFrame).zIndex,
      centerLabel: centerLabel === null ? null : getComputedStyle(centerLabel).zIndex,
      tooltip: getComputedStyle(element).zIndex,
      tooltipWrapper: tooltipWrapper === null ? null : getComputedStyle(tooltipWrapper).zIndex,
    };
  });

  expect(stack).toEqual({
    chartFrame: "auto",
    centerLabel: "2",
    tooltip: "30",
    tooltipWrapper: "30",
  });
  expect(Number(stack.tooltipWrapper)).toBeGreaterThan(Number(stack.centerLabel));
}

async function waitForHoverableSectorPoint(page: Page, sector: Locator): Promise<ChartHoverPoint> {
  const deadline = Date.now() + 5_000;

  while (Date.now() <= deadline) {
    const hoverPoint = await findHoverableSectorPoint(sector);

    if (hoverPoint !== null) {
      return hoverPoint;
    }

    await page.waitForTimeout(100);
  }

  throw new Error("Expected on-time doughnut sector to expose a hoverable point.");
}

async function findHoverableSectorPoint(sector: Locator): Promise<ChartHoverPoint | null> {
  return sector.evaluateAll((paths) => {
    const ratios = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];

    for (const path of paths) {
      const rect = path.getBoundingClientRect();

      if (rect.width <= 0 || rect.height <= 0) {
        continue;
      }

      for (const xRatio of ratios) {
        for (const yRatio of ratios) {
          const x = rect.left + rect.width * xRatio;
          const y = rect.top + rect.height * yRatio;
          const hitTarget = document.elementFromPoint(x, y);

          if (hitTarget === path || path.contains(hitTarget)) {
            return { x, y };
          }
        }
      }
    }

    return null;
  });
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
