import { useAuth } from "@clerk/expo";
import { AuthView } from "@clerk/expo/native";
import { copy } from "@starter/core";
import { Button, Container, Screen, Stack } from "@starter/ui-mobile";
import { Link, Redirect } from "expo-router";
import type { ReactNode } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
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
  const { isLoaded, isSignedIn } = useAuth();
  const { resolvedMode } = useTheme();
  const { height } = useWindowDimensions();
  const authFrameHeight = Math.max(520, height - 128);

  if (isLoaded && isSignedIn) {
    return <Redirect href="/(app)/home" />;
  }

  return (
    <Screen mode={resolvedMode}>
      <View style={[styles.clerkAuthFrame, { height: authFrameHeight }]} testID="clerk-auth-frame">
        <AuthView isDismissible={false} mode={mode} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  clerkAuthFrame: {
    flex: 1,
    width: "100%",
  },
});
