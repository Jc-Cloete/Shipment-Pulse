import { testIds } from "@starter/core";
import { EmptyState } from "@starter/ui-web";
import type { ReactNode } from "react";

export function AdminOperationsRoute(): ReactNode {
  return (
    <div data-testid={testIds.adminOperations.exceptionQueue}>
      <EmptyState
        title="Admin operations"
        description="Shipment Pulse operations board placeholder."
      />
    </div>
  );
}
