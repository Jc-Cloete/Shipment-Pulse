import { testIds } from "@starter/core";
import { Button, Stack } from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { mobileConfig } from "../config/mobile-env";
import { localAuthUserIds, useLocalAuth, type LocalAuthUserId } from "./local-auth";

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
        {localAuthUserIds.map((userId, index) => (
          <Button
            accessibilityLabel={`Use ${users[userId].displayName}`}
            key={userId}
            onPress={() => {
              setSelectedUserId(userId);
            }}
            testID={
              index === 0
                ? testIds.profile.useTestUserAButton
                : index === 1
                  ? testIds.profile.useTestUserBButton
                  : undefined
            }
            variant={buttonVariant(selectedUserId, userId)}
          >
            {users[userId].displayName}
          </Button>
        ))}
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
