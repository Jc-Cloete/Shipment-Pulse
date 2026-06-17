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

const signInRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "sign-in",
  component: lazyRouteComponent(() => import("./routes/sign-in.js"), "SignInRoute"),
});

const signUpRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "sign-up",
  component: lazyRouteComponent(() => import("./routes/sign-up.js"), "SignUpRoute"),
});

const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "app",
  component: lazyRouteComponent(() => import("./routes/app/layout.js"), "AppLayoutRoute"),
});

const appIndexRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/",
  component: lazyRouteComponent(() => import("./routes/app/index.js"), "AppIndexRoute"),
});

const projectsIndexRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "projects",
  component: lazyRouteComponent(
    () => import("./routes/app/projects/index.js"),
    "ProjectsIndexRoute",
  ),
});

const projectDetailRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "projects/$projectId",
  component: lazyRouteComponent(
    () => import("./routes/app/projects/detail.js"),
    "ProjectDetailRoute",
  ),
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

export const routeTree = rootRoute.addChildren([
  homeRoute,
  signInRoute,
  signUpRoute,
  appRoute.addChildren([
    appIndexRoute,
    projectsIndexRoute,
    projectDetailRoute,
    shipmentsIndexRoute,
    shipmentDetailRoute,
    adminOperationsRoute,
    adminShipmentDetailRoute,
    profileRoute,
    ...localOnlyRoutes,
  ]),
]);
