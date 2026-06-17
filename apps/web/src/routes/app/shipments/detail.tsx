import { testIds } from "@starter/core";
import { EmptyState } from "@starter/ui-web";
import type { ReactNode } from "react";

export function ShipmentDetailRoute(): ReactNode {
  return (
    <div data-testid={testIds.shipments.timeline}>
      <EmptyState title="Shipment detail" description="Shipment Pulse detail placeholder." />
    </div>
  );
}
