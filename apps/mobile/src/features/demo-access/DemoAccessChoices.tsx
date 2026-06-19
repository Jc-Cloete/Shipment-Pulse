import {
  Badge,
  Button,
  LoadingState,
  Panel,
  SectionHeader,
  Stack,
  useMobileTheme,
} from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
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
  const theme = useMobileTheme();

  if (currentRoles === undefined) {
    return <LoadingState title="Loading demo access" description="Checking your current roles." />;
  }

  return (
    <Panel
      header={
        <SectionHeader
          description="Select the role set for the signed-in Clerk account across customer, dispatcher, and driver demo workflows."
          title="Demo access"
        />
      }
      variant="raised"
    >
      <Stack gap="sm">
        {error === undefined ? null : (
          <Text accessibilityRole="alert" style={[styles.errorText, { color: theme.color.danger }]}>
            {error}
          </Text>
        )}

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

        <View style={styles.currentRoles}>
          <Text style={[styles.currentRolesLabel, { color: theme.color.textMuted }]}>
            Current demo roles
          </Text>
          <View style={styles.currentRolesBadges}>
            {currentRoles.length === 0 ? (
              <Badge>None</Badge>
            ) : (
              currentRoles.map((role) => (
                <Badge key={role} tone={roleTone(role)}>
                  {roleLabel(role)}
                </Badge>
              ))
            )}
          </View>
        </View>
      </Stack>
    </Panel>
  );
}

function roleLabel(role: DemoRole): string {
  if (role === "admin") {
    return "Dispatcher";
  }
  if (role === "driver") {
    return "Driver";
  }
  return "Customer";
}

function roleTone(role: DemoRole): "info" | "primary" | "success" {
  if (role === "admin") {
    return "info";
  }
  if (role === "driver") {
    return "success";
  }
  return "primary";
}

const styles = StyleSheet.create({
  currentRoles: {
    gap: 8,
    paddingTop: 8,
  },
  currentRolesBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  currentRolesLabel: {
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  errorText: {
    fontSize: 14,
    fontWeight: "700",
  },
});
