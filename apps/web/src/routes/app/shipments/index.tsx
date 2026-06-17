import { testIds } from "@starter/core";
import { EmptyState } from "@starter/ui-web";
import type { ReactNode } from "react";

export function ShipmentsIndexRoute(): ReactNode {
  return (
    <div data-testid={testIds.shipments.list}>
      <EmptyState
        title="Shipments"
        description="Shipment Pulse customer shipment list placeholder."
      />
    </div>
  );
}
