import { useClerk, useUser } from "@clerk/expo";
import { testIds } from "@starter/core";
import {
  Button,
  Container,
  Panel,
  Screen,
  SectionHeader,
  Stack,
  ThemeControl,
} from "@starter/ui-mobile";
import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { useState, type ReactNode } from "react";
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
          <SettingsPanel />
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
  const router = useRouter();
  const { signOut } = useClerk();
  const { resolvedMode } = useTheme();
  const { user } = useUser();
  const internalUser = useQuery(mobileApi.users.current, {});
  const [signingOut, setSigningOut] = useState(false);
  const account: AccountSummary = {
    ...(user?.fullName === null || user?.fullName === undefined
      ? {}
      : { displayName: user.fullName }),
    ...(user?.primaryEmailAddress?.emailAddress === undefined
      ? {}
      : { email: user.primaryEmailAddress.emailAddress }),
    provider: "clerk",
  };
  const handleSignOut = (): void => {
    setSigningOut(true);
    void signOut().finally(() => {
      setSigningOut(false);
      router.replace("/(auth)/sign-in");
    });
  };

  return (
    <Screen mode={resolvedMode}>
      <Container>
        <Stack gap="lg">
          <SettingsPanel onSignOut={handleSignOut} signingOut={signingOut} />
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

function SettingsPanel({
  onSignOut,
  signingOut = false,
}: {
  readonly onSignOut?: (() => void) | undefined;
  readonly signingOut?: boolean | undefined;
}): ReactNode {
  const theme = useTheme();

  return (
    <Panel header={<SectionHeader title="Settings" />}>
      <Stack gap="lg">
        <ThemeControl
          mode={theme.mode}
          onModeChange={theme.setMode}
          testID={testIds.shell.themeControl}
        />
        {onSignOut === undefined ? null : (
          <Button
            accessibilityLabel="Sign out"
            loading={signingOut}
            onPress={onSignOut}
            testID={testIds.profile.signOutButton}
            variant="destructive-outline"
          >
            Sign out
          </Button>
        )}
      </Stack>
    </Panel>
  );
}
