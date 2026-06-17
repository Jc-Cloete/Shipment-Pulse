import { Slot } from "expo-router";
import type { ReactNode } from "react";
import { AppProviders } from "../src/AppProviders";

export default function RootLayout(): ReactNode {
  return (
    <AppProviders>
      <Slot />
    </AppProviders>
  );
}
