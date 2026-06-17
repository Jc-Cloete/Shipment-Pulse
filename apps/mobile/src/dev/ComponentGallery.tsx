import {
  Button,
  Container,
  EmptyState,
  ErrorState,
  LoadingState,
  Screen,
  Stack,
} from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { mobileConfig } from "../config/mobile-env";
import { useTheme } from "../theme/ThemeProvider";

export function ComponentGallery(): ReactNode {
  const { resolvedMode } = useTheme();

  if (mobileConfig.appEnv !== "local" && mobileConfig.appEnv !== "test") {
    return (
      <Screen mode={resolvedMode}>
        <Container>
          <ErrorState title="Unavailable" description="The component gallery is local/test only." />
        </Container>
      </Screen>
    );
  }

  return (
    <Screen mode={resolvedMode}>
      <Container>
        <Stack gap="lg">
          <Text>Mobile components</Text>
          <Button>Primary action</Button>
          <EmptyState title="Empty state" description="No records are available." />
          <ErrorState title="Error state" description="A recoverable error is visible." />
          <LoadingState title="Loading state" description="The app is waiting for data." />
        </Stack>
      </Container>
    </Screen>
  );
}
