import { ErrorState } from "@starter/ui-web";
import { useMutation, useQuery } from "convex/react";
import { useState, type ReactNode } from "react";
import { webConfig } from "../../config/env.js";
import { webApi } from "../../convex/api.js";
import { DemoAccessPanel } from "../../features/demo-access/DemoAccessPanel.js";

export function DemoAccessRoute(): ReactNode {
  const demoAccess = useQuery(webApi.users.currentDemoAccess, {});
  const assignDemoRoles = useMutation(webApi.users.assignDemoRoles);
  const [error, setError] = useState<string | undefined>();
  const [isSaving, setIsSaving] = useState(false);

  if (!webConfig.featureFlags.demoMode) {
    return (
      <ErrorState
        title="Demo access is disabled"
        description="Enable PUBLIC_DEMO_MODE to expose the demo role assignment route."
        icon="shieldCheck"
      />
    );
  }

  return (
    <DemoAccessPanel
      currentRoles={demoAccess?.roles}
      error={error}
      isSaving={isSaving}
      onSelectRoles={(roles) => {
        setIsSaving(true);
        setError(undefined);
        void assignDemoRoles({ roles })
          .catch((caughtError: unknown) => {
            setError(caughtError instanceof Error ? caughtError.message : "Unknown error");
          })
          .finally(() => {
            setIsSaving(false);
          });
      }}
    />
  );
}
