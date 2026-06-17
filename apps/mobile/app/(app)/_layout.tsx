import { testIds } from "@starter/core";
import { EnvironmentBadge, Icon, ThemeControl } from "@starter/ui-mobile";
import { Tabs } from "expo-router";
import type { ReactNode } from "react";
import type { ColorValue } from "react-native";
import { View } from "react-native";
import { ProtectedShell } from "../../src/auth/ProtectedShell";
import { mobileConfig } from "../../src/config/mobile-env";
import { useTheme } from "../../src/theme/ThemeProvider";

export default function AppLayout(): ReactNode {
  const theme = useTheme();

  return (
    <ProtectedShell>
      <View>
        <EnvironmentBadge appEnv={mobileConfig.appEnv} />
        <View testID={testIds.shell.themeControl}>
          <ThemeControl mode={theme.mode} onModeChange={theme.setMode} />
        </View>
      </View>
      <Tabs screenOptions={{ headerShown: true }}>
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
          name="projects/index"
          options={{
            tabBarAccessibilityLabel: "Projects",
            tabBarButtonTestID: testIds.navigation.projectsTab,
            tabBarIcon: ({ color, size }) => (
              <Icon color={iconColor(color)} name="plus" size={size} />
            ),
            title: "Projects",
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
            title: "Driver",
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            tabBarAccessibilityLabel: "Profile",
            tabBarButtonTestID: testIds.navigation.profileTab,
            tabBarIcon: ({ color, size }) => (
              <Icon color={iconColor(color)} name="user" size={size} />
            ),
            title: "Profile",
          }}
        />
        <Tabs.Screen name="projects/[projectId]" options={{ href: null, title: "Project" }} />
        <Tabs.Screen
          name="driver/[shipmentId]"
          options={{ href: null, title: "Driver shipment" }}
        />
        <Tabs.Screen name="dev/components" options={{ href: null, title: "Components" }} />
      </Tabs>
    </ProtectedShell>
  );
}

function iconColor(color: ColorValue): string | undefined {
  return typeof color === "string" ? color : undefined;
}
