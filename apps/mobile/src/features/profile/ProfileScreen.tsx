import { useUser } from "@clerk/clerk-expo";
import { Container, Screen, Stack } from "@starter/ui-mobile";
import { useQuery } from "convex/react";
import type { ReactNode } from "react";
import { mobileConfig } from "../../config/mobile-env";
import { mobileApi } from "../../convex/api";
import { useTheme } from "../../theme/ThemeProvider";
import { LocalUserSwitcher } from "../../auth/LocalUserSwitcher";
import { useLocalAuth } from "../../auth/local-auth";
import { ProfileDiagnostics, type AccountSummary } from "./ProfileDiagnostics";

export function ProfileScreen(): ReactNode {
  if (mobileConfig.appEnv === "local" || mobileConfig.appEnv === "test") {
    return <LocalProfileScreen />;
  }

  return <ClerkProfileScreen />;
}

function LocalProfileScreen(): ReactNode {
  const { resolvedMode } = useTheme();
  const { selectedUser } = useLocalAuth();
  const internalUser = useQuery(mobileApi.users.current, {});
  const account: AccountSummary = {
    displayName: selectedUser.displayName,
    email: selectedUser.email,
    provider: "test",
  };

  return (
    <Screen mode={resolvedMode}>
      <Container>
        <Stack gap="lg">
          <LocalUserSwitcher />
          <ProfileDiagnostics
            account={account}
            buildInfo={mobileConfig.build}
            config={mobileConfig}
            internalUser={internalUser}
          />
        </Stack>
      </Container>
    </Screen>
  );
}

function ClerkProfileScreen(): ReactNode {
  const { resolvedMode } = useTheme();
  const { user } = useUser();
  const internalUser = useQuery(mobileApi.users.current, {});
  const account: AccountSummary = {
    ...(user?.fullName === null || user?.fullName === undefined
      ? {}
      : { displayName: user.fullName }),
    ...(user?.primaryEmailAddress?.emailAddress === undefined
      ? {}
      : { email: user.primaryEmailAddress.emailAddress }),
    provider: "clerk",
  };

  return (
    <Screen mode={resolvedMode}>
      <Container>
        <ProfileDiagnostics
          account={account}
          buildInfo={mobileConfig.build}
          config={mobileConfig}
          internalUser={internalUser}
        />
      </Container>
    </Screen>
  );
}
