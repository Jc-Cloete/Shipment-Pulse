import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import { checkWebPerformance } from "./web-performance.js";

describe("checkWebPerformance", () => {
  it("fails when the public web shell eagerly imports protected providers or route modules", () => {
    const root = webPerformanceFixture({
      appProviders: 'import { ClerkProvider } from "@clerk/clerk-react";\n',
      routeTree: `
import { createRoute } from "@tanstack/react-router";
import { SignInRoute } from "./routes/sign-in.js";
import { AppLayoutRoute } from "./routes/app/layout.js";
import { TelemetryRoute } from "./routes/app/telemetry.js";
const localOnlyRoutes = webConfig.appEnv === "local" || webConfig.appEnv === "test" ? [] : [];
`,
    });

    const failedMessages = checkWebPerformance(root)
      .filter((check) => !check.ok)
      .map((check) => check.message);

    expect(failedMessages).toContain(
      "root web shell must not eagerly import Clerk or Convex providers",
    );
    expect(failedMessages).toContain(
      "non-public web routes must be loaded through lazy route components",
    );
  });

  it("passes when protected providers and non-public routes stay behind lazy boundaries", () => {
    const root = webPerformanceFixture({
      appProviders: 'import { AppRouter } from "../router.js";\n',
      routeTree: `
import { createRoute, lazyRouteComponent } from "@tanstack/react-router";
const signInRoute = createRoute({
  component: lazyRouteComponent(() => import("./routes/sign-in.js"), "SignInRoute"),
});
const signUpRoute = createRoute({
  component: lazyRouteComponent(() => import("./routes/sign-up.js"), "SignUpRoute"),
});
const appRoute = createRoute({
  component: lazyRouteComponent(() => import("./routes/app/layout.js"), "AppLayoutRoute"),
});
const appIndexRoute = createRoute({
  component: lazyRouteComponent(() => import("./routes/app/index.js"), "AppIndexRoute"),
});
const shipmentsIndexRoute = createRoute({
  component: lazyRouteComponent(() => import("./routes/app/shipments/index.js"), "ShipmentsIndexRoute"),
});
const shipmentDetailRoute = createRoute({
  component: lazyRouteComponent(() => import("./routes/app/shipments/detail.js"), "ShipmentDetailRoute"),
});
const adminOperationsRoute = createRoute({
  component: lazyRouteComponent(() => import("./routes/app/admin/operations.js"), "AdminOperationsRoute"),
});
const adminShipmentDetailRoute = createRoute({
  component: lazyRouteComponent(() => import("./routes/app/admin/shipments/detail.js"), "AdminShipmentDetailRoute"),
});
const profileRoute = createRoute({
  component: lazyRouteComponent(() => import("./routes/app/profile.js"), "ProfileRoute"),
});
const telemetryRoute = createRoute({
  component: lazyRouteComponent(() => import("./routes/app/telemetry.js"), "TelemetryRoute"),
});
const componentGalleryRoute = createRoute({
  component: lazyRouteComponent(() => import("./routes/app/dev-components.js"), "ComponentGalleryRoute"),
});
const localOnlyRoutes = webConfig.appEnv === "local" || webConfig.appEnv === "test" ? [] : [];
`,
    });

    const failedChecks = checkWebPerformance(root).filter((check) => !check.ok);

    expect(failedChecks).toEqual([]);
  });
});

function webPerformanceFixture(input: {
  readonly appProviders: string;
  readonly routeTree: string;
}): string {
  const root = mkdtempSync(join(tmpdir(), "shipment-pulse-web-performance-"));
  mkdirSync(join(root, "apps/web/src/app"), { recursive: true });
  mkdirSync(join(root, "apps/web/src/routes/app"), { recursive: true });
  writeFileSync(
    join(root, "apps/web/lighthouserc.cjs"),
    `
module.exports = {
  ci: {
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 1 }],
        "categories:accessibility": ["error", { minScore: 1 }],
        "categories:best-practices": ["error", { minScore: 1 }],
        "categories:seo": ["error", { minScore: 1 }],
      },
    },
    upload: { outputDir: "../../.local/lighthouse" },
  },
};
`,
  );
  writeFileSync(join(root, "apps/web/src/app/AppProviders.tsx"), input.appProviders);
  writeFileSync(join(root, "apps/web/src/route-tree.tsx"), input.routeTree);
  writeFileSync(join(root, "apps/web/src/routes/app/layout.tsx"), "const showLocalTools = true;\n");
  return root;
}
