import { describe, expect, it } from "vitest";
import { buttonSizes, buttonVariants, fieldStates } from "./index.js";

describe("ui contracts", () => {
  it("defines button variants and sizes", () => {
    expect(buttonVariants).toEqual(["primary", "secondary", "ghost"]);
    expect(buttonSizes).toEqual(["sm", "md", "lg"]);
  });

  it("defines field states", () => {
    expect(fieldStates).toEqual(["default", "error", "success"]);
  });
});
