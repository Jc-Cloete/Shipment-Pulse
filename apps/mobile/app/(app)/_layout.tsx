import { testIds } from "@starter/core";
import { Icon, darkMobileTheme, lightMobileTheme } from "@starter/ui-mobile";
import { Tabs } from "expo-router";
import type { ReactNode } from "react";
import type { ColorValue } from "react-native";
import { ProtectedShell } from "../../src/auth/ProtectedShell";
import { mobileConfig } from "../../src/config/mobile-env";
import { useTheme } from "../../src/theme/ThemeProvider";

export default function AppLayout(): ReactNode {
  const { resolvedMode } = useTheme();
  const theme = resolvedMode === "dark" ? darkMobileTheme : lightMobileTheme;
  const demoTabOptions = {
    ...(mobileConfig.featureFlags.demoMode ? {} : { href: null }),
    tabBarAccessibilityLabel: "Demo access",
    tabBarIcon: ({ color, size }: { readonly color: ColorValue; readonly size: number }) => (
      <Icon color={iconColor(color)} name="user" size={size} />
    ),
    title: "Demo",
  };

  return (
    <ProtectedShell>
      <Tabs
        screenOptions={{
          headerShadowVisible: false,
          headerShown: true,
          headerStyle: {
            backgroundColor: theme.color.surface,
          },
          headerTintColor: theme.color.text,
          headerTitleStyle: {
            color: theme.color.text,
            fontWeight: "700",
          },
          sceneStyle: {
            backgroundColor: theme.color.surface,
          },
          tabBarActiveTintColor: theme.color.primary,
          tabBarInactiveTintColor: theme.color.textMuted,
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "700",
          },
          tabBarStyle: {
            backgroundColor: theme.color.surfaceShell,
            borderTopColor: theme.color.borderSubtle,
          },
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            tabBarAccessibilityLabel: "Home",
            tabBarButtonTestID: testIds.navigation.homeTab,
            tabBarIcon: ({ color, size }) => (
              <Icon color={iconColor(color)} name="help" size={size} />
            ),
            title: "Home",
          }}
        />
        <Tabs.Screen
          name="driver/index"
          options={{
            tabBarAccessibilityLabel: "Driver",
            tabBarButtonTestID: testIds.navigation.driverTab,
            tabBarIcon: ({ color, size }) => (
              <Icon color={iconColor(color)} name="check" size={size} />
            ),
            title: "Driver work",
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            tabBarAccessibilityLabel: "Settings",
            tabBarButtonTestID: testIds.navigation.profileTab,
            tabBarIcon: ({ color, size }) => (
              <Icon color={iconColor(color)} name="settings" size={size} />
            ),
            title: "Settings",
          }}
        />
        <Tabs.Screen name="demo" options={demoTabOptions} />
        <Tabs.Screen name="driver/[shipmentId]" options={{ href: null, title: "Shipment" }} />
        <Tabs.Screen name="dev/components" options={{ href: null, title: "Components" }} />
      </Tabs>
    </ProtectedShell>
  );
}

function iconColor(color: ColorValue): string | undefined {
  return typeof color === "string" ? color : undefined;
}
