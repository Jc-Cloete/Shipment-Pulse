import { copy } from "@starter/core";
import { Container, Screen, Stack } from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { useTheme } from "../../src/theme/ThemeProvider";

export default function HomeRoute(): ReactNode {
  const { resolvedMode } = useTheme();

  return (
    <Screen mode={resolvedMode}>
      <Container>
        <Stack gap="md">
          <Text>{copy.appName}</Text>
          <Text>Driver assignments, checkpoint updates, issue reports, and proof of delivery.</Text>
        </Stack>
      </Container>
    </Screen>
  );
}
