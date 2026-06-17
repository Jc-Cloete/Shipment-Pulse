import { describe, expect, it } from "vitest";
import { darkTheme, lightTheme, themeModes } from "./themes.js";

describe("themes", () => {
  it("supports system, light, and dark", () => {
    expect(themeModes).toEqual(["system", "light", "dark"]);
  });

  it("keeps semantic token shape aligned", () => {
    expect(Object.keys(darkTheme.color)).toEqual(Object.keys(lightTheme.color));
  });
});
