import { EmptyState } from "@starter/ui-web";
import type { ReactNode } from "react";
import { RouteActionLink } from "../root.js";

export function AppIndexRoute(): ReactNode {
  return (
    <EmptyState
      title="Workspace ready"
      description="The app shell is active. The projects route is the seed vertical slice."
      action={<RouteActionLink to="/app/projects">Open projects</RouteActionLink>}
    />
  );
}
