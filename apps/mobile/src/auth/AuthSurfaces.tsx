import { copy } from "@starter/core";
import { Button, Container, Screen, Stack } from "@starter/ui-mobile";
import { Link, Redirect } from "expo-router";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { mobileConfig } from "../config/mobile-env";
import { useTheme } from "../theme/ThemeProvider";
import { LocalUserSwitcher } from "./LocalUserSwitcher";

export function SignInScreen(): ReactNode {
  if (mobileConfig.appEnv === "local" || mobileConfig.appEnv === "test") {
    return <LocalAuthScreen actionLabel="Continue to app" />;
  }

  return <ClerkBoundaryScreen title="Sign in" />;
}

export function SignUpScreen(): ReactNode {
  if (mobileConfig.appEnv === "local" || mobileConfig.appEnv === "test") {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return <ClerkBoundaryScreen title="Create account" />;
}

function LocalAuthScreen({ actionLabel }: { readonly actionLabel: string }): ReactNode {
  const { resolvedMode } = useTheme();

  return (
    <Screen mode={resolvedMode}>
      <Container size="narrow">
        <Stack gap="lg">
          <Text>{copy.appName}</Text>
          <LocalUserSwitcher />
          <Link asChild href="/(app)/home">
            <Button>{actionLabel}</Button>
          </Link>
        </Stack>
      </Container>
    </Screen>
  );
}

function ClerkBoundaryScreen({ title }: { readonly title: string }): ReactNode {
  const { resolvedMode } = useTheme();

  return (
    <Screen mode={resolvedMode}>
      <Container size="narrow">
        <Stack gap="md">
          <Text>{title}</Text>
          <Text>Clerk Expo auth is active for this environment.</Text>
          <Text>
            Project-specific sign-in and sign-up surfaces should stay inside this boundary.
          </Text>
        </Stack>
      </Container>
    </Screen>
  );
}
