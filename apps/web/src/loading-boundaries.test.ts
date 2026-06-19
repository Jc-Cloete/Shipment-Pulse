import { describe, expect, it, vi } from "vitest";

const failIfLoaded = vi.hoisted(() => (moduleName: string): never => {
  throw new Error(`Unexpected eager web-shell import: ${moduleName}`);
});

vi.mock("@clerk/clerk-react", () => failIfLoaded("@clerk/clerk-react"));
vi.mock("convex/react", () => failIfLoaded("convex/react"));
vi.mock("convex/react-clerk", () => failIfLoaded("convex/react-clerk"));
vi.mock("./routes/docs.js", () => failIfLoaded("./routes/docs.js"));
vi.mock("./routes/sign-in.js", () => failIfLoaded("./routes/sign-in.js"));
vi.mock("./routes/sign-up.js", () => failIfLoaded("./routes/sign-up.js"));
vi.mock("./routes/app/layout.js", () => failIfLoaded("./routes/app/layout.js"));
vi.mock("./routes/app/shipments/index.js", () => failIfLoaded("./routes/app/shipments/index.js"));
vi.mock("./routes/app/shipments/detail.js", () => failIfLoaded("./routes/app/shipments/detail.js"));
vi.mock("./routes/app/admin/operations.js", () => failIfLoaded("./routes/app/admin/operations.js"));
vi.mock("./routes/app/admin/shipments/detail.js", () =>
  failIfLoaded("./routes/app/admin/shipments/detail.js"),
);
vi.mock("./routes/app/profile.js", () => failIfLoaded("./routes/app/profile.js"));
vi.mock("./routes/app/telemetry.js", () => failIfLoaded("./routes/app/telemetry.js"));
vi.mock("./routes/app/dev-components.js", () => failIfLoaded("./routes/app/dev-components.js"));

describe("web loading boundaries", () => {
  it("imports the root app provider without loading protected or deep route code", async () => {
    const module = await import("./app/AppProviders.js");

    expect(module.AppProviders).toEqual(expect.any(Function));
  });

  it("imports the route tree without loading lazy route component modules", async () => {
    const module = await import("./route-tree.js");

    expect(module.routeTree).toBeDefined();
  });
});
