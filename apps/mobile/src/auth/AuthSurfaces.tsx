import { AuthView } from "@clerk/expo/native";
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

  return <ClerkAuthScreen mode="signIn" />;
}

export function SignUpScreen(): ReactNode {
  if (mobileConfig.appEnv === "local" || mobileConfig.appEnv === "test") {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return <ClerkAuthScreen mode="signUp" />;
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

function ClerkAuthScreen({
  mode,
}: {
  readonly mode: "signIn" | "signUp" | "signInOrUp";
}): ReactNode {
  const { resolvedMode } = useTheme();

  return (
    <Screen mode={resolvedMode}>
      <Container>
        <AuthView isDismissible={false} mode={mode} />
      </Container>
    </Screen>
  );
}
