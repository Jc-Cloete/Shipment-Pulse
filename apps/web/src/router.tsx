import { RouterProvider, createRouter } from "@tanstack/react-router";
import { routeTree } from "./route-tree.js";

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export function AppRouter(): React.ReactNode {
  return <RouterProvider router={router} />;
}
