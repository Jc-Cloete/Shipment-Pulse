import { describe, expect, it } from "vitest";
import { AppError, appErrorCodes, toSafeErrorMessage } from "./errors.js";

describe("AppError", () => {
  it("exposes safe messages", () => {
    const error = new AppError(appErrorCodes.forbidden, "No access");
    expect(toSafeErrorMessage(error)).toBe("No access");
  });

  it("hides unknown error messages", () => {
    expect(toSafeErrorMessage(new Error("database password leaked"))).toBe("Something went wrong.");
  });
});
