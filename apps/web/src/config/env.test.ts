import { describe, expect, it } from "vitest";
import { readWebPublicConfigFromImportMeta } from "./env.js";

describe("readWebPublicConfigFromImportMeta", () => {
  it("defaults maps to the deterministic renderer when no style URL is configured", () => {
    expect(readWebPublicConfigFromImportMeta({}).mapProvider).toEqual({
      kind: "deterministic",
    });
  });

  it("enables MapLibre when a public map style URL is configured", () => {
    expect(
      readWebPublicConfigFromImportMeta({
        VITE_PUBLIC_MAP_STYLE_URL: "https://maps.example.invalid/style.json",
      }).mapProvider,
    ).toEqual({
      kind: "maplibre",
      styleUrl: "https://maps.example.invalid/style.json",
    });
  });
});
