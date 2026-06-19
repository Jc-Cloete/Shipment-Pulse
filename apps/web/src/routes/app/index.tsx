import { EmptyState } from "@starter/ui-web";
import type { ReactNode } from "react";
import { RouteActionLink } from "../root.js";

export function AppIndexRoute(): ReactNode {
  return (
    <EmptyState
      title="Workspace ready"
      description="The app shell is active. Shipment Pulse routes are ready for customer and operations workflows."
      icon="shieldCheck"
      action={
        <RouteActionLink leadingIcon="package" to="/app/shipments">
          Open shipments
        </RouteActionLink>
      }
    />
  );
}
