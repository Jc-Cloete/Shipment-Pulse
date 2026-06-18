import { Button, LoadingState, Stack } from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import type { DemoRole } from "../../convex/api";

const demoRoleOptions = [
  { label: "Customer", roles: ["customer"] },
  { label: "Dispatcher", roles: ["admin"] },
  { label: "Driver", roles: ["driver"] },
  { label: "All demo roles", roles: ["customer", "admin", "driver"] },
] as const satisfies readonly { readonly label: string; readonly roles: readonly DemoRole[] }[];

export type DemoAccessChoicesProps = {
  readonly currentRoles: readonly DemoRole[] | undefined;
  readonly error?: string | undefined;
  readonly isSaving: boolean;
  readonly onSelectRoles: (roles: readonly DemoRole[]) => void;
};

export function DemoAccessChoices({
  currentRoles,
  error,
  isSaving,
  onSelectRoles,
}: DemoAccessChoicesProps): ReactNode {
  if (currentRoles === undefined) {
    return <LoadingState title="Loading demo access" description="Checking your current roles." />;
  }

  return (
    <Stack gap="lg">
      <View>
        <Text>Demo access</Text>
        <Text>
          Select the role set for the signed-in Clerk account across customer, dispatcher, and
          driver demo workflows.
        </Text>
      </View>

      {error === undefined ? null : <Text accessibilityRole="alert">{error}</Text>}

      <Stack gap="sm">
        {demoRoleOptions.map((option) => (
          <Button
            key={option.label}
            loading={isSaving}
            onPress={() => {
              onSelectRoles(option.roles);
            }}
            variant={
              option.roles.every((role) => currentRoles.includes(role)) ? "secondary" : "primary"
            }
          >
            {option.label}
          </Button>
        ))}
      </Stack>

      <Text>
        Current demo roles: {currentRoles.length === 0 ? "none" : currentRoles.join(", ")}
      </Text>
    </Stack>
  );
}
