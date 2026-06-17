import type { AppEnv } from "@starter/env";
import { Button, Stack } from "@starter/ui-web";
import type { ReactNode } from "react";
import { useLocalAuth, type LocalAuthUserId } from "./local-auth.js";

const userIds = ["test-user-a", "test-user-b"] as const satisfies readonly LocalAuthUserId[];

export function LocalUserSwitcher(): ReactNode {
  const { selectedUserId, setSelectedUserId, users } = useLocalAuth();

  return (
    <Stack gap="sm">
      <strong>Local user</strong>
      <div aria-label="Local test user" role="group">
        {userIds.map((userId) => (
          <Button
            key={userId}
            onClick={() => {
              setSelectedUserId(userId);
            }}
            size="sm"
            variant={selectedUserId === userId ? "primary" : "secondary"}
          >
            {users[userId === "test-user-a" ? "userA" : "userB"].displayName}
          </Button>
        ))}
      </div>
    </Stack>
  );
}

export function shouldShowLocalUserSwitcher(appEnv: AppEnv): boolean {
  return appEnv === "local" || appEnv === "test";
}
