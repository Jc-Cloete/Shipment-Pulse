import type { AppEnv } from "@starter/env";
import { Button, Stack } from "@starter/ui-web";
import type { ReactNode } from "react";
import { localAuthUserIds, useLocalAuth } from "./local-auth.js";

export function LocalUserSwitcher(): ReactNode {
  const { selectedUserId, setSelectedUserId, users } = useLocalAuth();

  return (
    <Stack gap="sm">
      <strong>Local user</strong>
      <div aria-label="Local test user" role="group">
        {localAuthUserIds.map((userId) => (
          <Button
            aria-pressed={selectedUserId === userId}
            key={userId}
            leadingIcon={selectedUserId === userId ? "userCheck" : "user"}
            onClick={() => {
              setSelectedUserId(userId);
            }}
            size="sm"
            variant={selectedUserId === userId ? "primary" : "secondary"}
          >
            {users[userId].displayName}
          </Button>
        ))}
      </div>
    </Stack>
  );
}

export function shouldShowLocalUserSwitcher(appEnv: AppEnv): boolean {
  return appEnv === "local" || appEnv === "test";
}
