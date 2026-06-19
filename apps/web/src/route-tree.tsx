import { createRootRoute, createRoute, lazyRouteComponent } from "@tanstack/react-router";
import { RootLayout } from "./routes/root.js";
import { HomeRoute } from "./routes/home.js";
import { webConfig } from "./config/env.js";

const rootRoute = createRootRoute({
  component: RootLayout,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomeRoute,
});

const docsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "docs",
  component: lazyRouteComponent(() => import("./routes/docs.js"), "DocsRoute"),
});

const signInRouteComponent = lazyRouteComponent(() => import("./routes/sign-in.js"), "SignInRoute");
const signUpRouteComponent = lazyRouteComponent(() => import("./routes/sign-up.js"), "SignUpRoute");

const signInRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "sign-in",
  component: signInRouteComponent,
});

const signInCallbackRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "sign-in/$",
  component: signInRouteComponent,
});

const signUpRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "sign-up",
  component: signUpRouteComponent,
});

const signUpCallbackRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "sign-up/$",
  component: signUpRouteComponent,
});

const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "app",
  component: lazyRouteComponent(() => import("./routes/app/layout.js"), "AppLayoutRoute"),
  errorComponent: lazyRouteComponent(
    () => import("./routes/app/AccessDeniedRouteFallback.js"),
    "AccessDeniedRouteErrorComponent",
  ),
});

const appIndexRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/",
  component: lazyRouteComponent(() => import("./routes/app/index.js"), "AppIndexRoute"),
});

const shipmentsIndexRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "shipments",
  component: lazyRouteComponent(
    () => import("./routes/app/shipments/index.js"),
    "ShipmentsIndexRoute",
  ),
});

const shipmentDetailRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "shipments/$shipmentId",
  component: lazyRouteComponent(
    () => import("./routes/app/shipments/detail.js"),
    "ShipmentDetailRoute",
  ),
});

const adminOperationsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "admin/operations",
  component: lazyRouteComponent(
    () => import("./routes/app/admin/operations.js"),
    "AdminOperationsRoute",
  ),
});

const adminShipmentDetailRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "admin/shipments/$shipmentId",
  component: lazyRouteComponent(
    () => import("./routes/app/admin/shipments/detail.js"),
    "AdminShipmentDetailRoute",
  ),
});

const profileRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "profile",
  component: lazyRouteComponent(() => import("./routes/app/profile.js"), "ProfileRoute"),
});

const demoAccessRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "demo-access",
  component: lazyRouteComponent(() => import("./routes/app/demo-access.js"), "DemoAccessRoute"),
});

const telemetryRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "telemetry",
  component: lazyRouteComponent(() => import("./routes/app/telemetry.js"), "TelemetryRoute"),
});

const componentGalleryRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "dev/components",
  component: lazyRouteComponent(
    () => import("./routes/app/dev-components.js"),
    "ComponentGalleryRoute",
  ),
});

const localOnlyRoutes =
  webConfig.appEnv === "local" || webConfig.appEnv === "test"
    ? [telemetryRoute, componentGalleryRoute]
    : [];
const demoRoutes = webConfig.featureFlags.demoMode ? [demoAccessRoute] : [];

export const routeTree = rootRoute.addChildren([
  homeRoute,
  docsRoute,
  signInRoute,
  signInCallbackRoute,
  signUpRoute,
  signUpCallbackRoute,
  appRoute.addChildren([
    appIndexRoute,
    shipmentsIndexRoute,
    shipmentDetailRoute,
    adminOperationsRoute,
    adminShipmentDetailRoute,
    profileRoute,
    ...demoRoutes,
    ...localOnlyRoutes,
  ]),
]);
