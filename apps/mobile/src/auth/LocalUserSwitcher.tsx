import { testIds } from "@starter/core";
import { Button, Stack } from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { mobileConfig } from "../config/mobile-env";
import { useLocalAuth, type LocalAuthUserId } from "./local-auth";

export function LocalUserSwitcher(): ReactNode {
  if (mobileConfig.appEnv !== "local" && mobileConfig.appEnv !== "test") {
    return null;
  }

  return <LocalUserSwitcherInner />;
}

function LocalUserSwitcherInner(): ReactNode {
  const { selectedUserId, setSelectedUserId, users } = useLocalAuth();

  return (
    <View testID={testIds.profile.diagnosticsPanel}>
      <Stack gap="sm">
        <Text>Local test user</Text>
        <Button
          accessibilityLabel="Use Test User A"
          onPress={() => {
            setSelectedUserId(users.userA.externalAuthId);
          }}
          testID={testIds.profile.useTestUserAButton}
          variant={buttonVariant(selectedUserId, users.userA.externalAuthId)}
        >
          {users.userA.displayName}
        </Button>
        <Button
          accessibilityLabel="Use Test User B"
          onPress={() => {
            setSelectedUserId(users.userB.externalAuthId);
          }}
          testID={testIds.profile.useTestUserBButton}
          variant={buttonVariant(selectedUserId, users.userB.externalAuthId)}
        >
          {users.userB.displayName}
        </Button>
      </Stack>
    </View>
  );
}

function buttonVariant(
  selectedUserId: LocalAuthUserId,
  userId: LocalAuthUserId,
): "primary" | "secondary" {
  return selectedUserId === userId ? "primary" : "secondary";
}
