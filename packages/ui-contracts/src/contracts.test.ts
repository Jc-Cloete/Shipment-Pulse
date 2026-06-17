import { describe, expect, it } from "vitest";
import {
  badgeVariants,
  brandLockupVariants,
  buttonSizes,
  buttonVariants,
  componentStates,
  componentTones,
  fieldStates,
  navigationItemVariants,
  panelVariants,
  shellVariants,
} from "./index.js";

describe("ui contracts", () => {
  it("defines button variants and sizes", () => {
    expect(buttonVariants).toEqual(["primary", "secondary", "ghost", "danger", "success"]);
    expect(buttonSizes).toEqual(["sm", "md", "lg"]);
  });

  it("defines field states", () => {
    expect(fieldStates).toEqual(["default", "error", "success"]);
  });

  it("defines shared operational component variants and states", () => {
    expect(componentTones).toEqual(["neutral", "primary", "info", "success", "warning", "danger"]);
    expect(componentStates).toEqual([
      "default",
      "loading",
      "empty",
      "error",
      "disabled",
      "pending",
      "selected",
      "live",
      "stale",
      "success",
      "danger",
    ]);
    expect(panelVariants).toEqual(["standard", "raised", "glass", "map", "workflow"]);
    expect(badgeVariants).toEqual([
      "status",
      "severity",
      "risk",
      "priority",
      "count",
      "route",
      "environment",
    ]);
  });

  it("defines shared shell and navigation variants", () => {
    expect(shellVariants).toEqual(["customer", "admin", "driver", "local"]);
    expect(brandLockupVariants).toEqual(["horizontal", "mark", "compact"]);
    expect(navigationItemVariants).toEqual(["top", "side", "bottom"]);
  });
});
