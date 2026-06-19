import { describe, expect, it } from "vitest";
import { darkTheme, lightTheme, themeModes } from "./themes.js";

describe("themes", () => {
  it("supports system, light, and dark", () => {
    expect(themeModes).toEqual(["system", "light", "dark"]);
  });

  it("keeps semantic token shape aligned", () => {
    expect(Object.keys(darkTheme.color)).toEqual(Object.keys(lightTheme.color));
  });

  it("exposes Shipment Pulse operational color, motion, and sizing tokens", () => {
    expect(darkTheme.color.surfaceCanvas).toBe("#02070d");
    expect(darkTheme.color.surfacePanel).toBe("#08131f");
    expect(darkTheme.color.success).toBe("#22c55e");
    expect(darkTheme.color.warning).toBe("#f59e0b");
    expect(darkTheme.color.info).toBe("#38bdf8");
    expect(darkTheme.color.mapRouteException).toBe("#ef4444");
    expect(darkTheme.color.chartBlue).toBe("#0b7cff");
    expect(darkTheme.color.primaryText).toBe("#ffffff");
    expect(darkTheme.motion.duration.base).toBe(240);
    expect(darkTheme.motion.easing.standard).toBe("cubic-bezier(0.2, 0, 0, 1)");
    expect(darkTheme.size.controlMinMobile).toBe(44);
  });

  it("keeps action tone foregrounds above AA contrast", () => {
    expect(
      contrastRatio(lightTheme.color.primaryText, lightTheme.color.primary),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(lightTheme.color.dangerText, lightTheme.color.danger),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(lightTheme.color.successText, lightTheme.color.success),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(darkTheme.color.primaryText, darkTheme.color.primary),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(darkTheme.color.dangerText, darkTheme.color.danger),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps light success foreground accessible over soft success fills", () => {
    const softSuccessFill = compositeHexOver(
      darkTheme.color.success,
      0.16,
      lightTheme.color.surfacePanelRaised,
    );

    expect(contrastRatio(lightTheme.color.success, softSuccessFill)).toBeGreaterThanOrEqual(4.5);
  });
});

function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const foreground = relativeLuminance(foregroundHex);
  const background = relativeLuminance(backgroundHex);
  const lighter = Math.max(foreground, background);
  const darker = Math.min(foreground, background);

  return (lighter + 0.05) / (darker + 0.05);
}

function relativeLuminance(hexColor: string): number {
  const red = channelLuminance(hexColor.slice(1, 3));
  const green = channelLuminance(hexColor.slice(3, 5));
  const blue = channelLuminance(hexColor.slice(5, 7));

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function channelLuminance(hexChannel: string): number {
  const channel = Number.parseInt(hexChannel, 16) / 255;
  return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function compositeHexOver(foregroundHex: string, alpha: number, backgroundHex: string): string {
  const foreground = hexToRgb(foregroundHex);
  const background = hexToRgb(backgroundHex);

  return rgbToHex([
    compositeChannel(foreground[0], alpha, background[0]),
    compositeChannel(foreground[1], alpha, background[1]),
    compositeChannel(foreground[2], alpha, background[2]),
  ]);
}

function compositeChannel(foreground: number, alpha: number, background: number): number {
  return Math.round(foreground * alpha + background * (1 - alpha));
}

function hexToRgb(hexColor: string): readonly [number, number, number] {
  return [
    Number.parseInt(hexColor.slice(1, 3), 16),
    Number.parseInt(hexColor.slice(3, 5), 16),
    Number.parseInt(hexColor.slice(5, 7), 16),
  ];
}

function rgbToHex(rgb: readonly [number, number, number]): string {
  return `#${rgb.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}
