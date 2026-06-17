import { testIds } from "@starter/core";
import { EmptyState } from "@starter/ui-web";
import type { ReactNode } from "react";

export function AdminShipmentDetailRoute(): ReactNode {
  return (
    <div data-testid={testIds.adminOperations.operationsMap}>
      <EmptyState
        title="Admin shipment console"
        description="Shipment Pulse admin shipment console placeholder."
      />
    </div>
  );
}
