import { ErrorState, Screen, Container } from "@starter/ui-mobile";
import { useMutation, useQuery } from "convex/react";
import { useState, type ReactNode } from "react";
import { mobileConfig } from "../../config/mobile-env";
import { mobileApi } from "../../convex/api";
import { useTheme } from "../../theme/ThemeProvider";
import { DemoAccessChoices } from "./DemoAccessChoices";

export function DemoAccessScreen(): ReactNode {
  const { resolvedMode } = useTheme();
  const demoAccess = useQuery(mobileApi.users.currentDemoAccess, {});
  const assignDemoRoles = useMutation(mobileApi.users.assignDemoRoles);
  const [error, setError] = useState<string | undefined>();
  const [isSaving, setIsSaving] = useState(false);

  if (!mobileConfig.featureFlags.demoMode) {
    return (
      <Screen mode={resolvedMode}>
        <Container>
          <ErrorState
            title="Demo access is disabled"
            description="Enable PUBLIC_DEMO_MODE to expose demo role assignment."
          />
        </Container>
      </Screen>
    );
  }

  return (
    <Screen mode={resolvedMode}>
      <Container>
        <DemoAccessChoices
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
      </Container>
    </Screen>
  );
}
