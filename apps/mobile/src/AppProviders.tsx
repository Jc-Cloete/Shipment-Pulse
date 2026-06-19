import { ClerkProvider, useAuth } from "@clerk/expo";
import { MobileThemeProvider } from "@starter/ui-mobile";
import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { useMemo, type ReactNode } from "react";
import { StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { LocalAuthProvider, useLocalConvexAuth } from "./auth/local-auth";
import { mobileConfig } from "./config/mobile-env";
import { createClerkTokenCache } from "./storage/secure-storage";
import { MobileTelemetryProvider } from "./telemetry/mobile-telemetry";
import { ThemeProvider, useTheme } from "./theme/ThemeProvider";

export function AppProviders({ children }: { readonly children: ReactNode }): ReactNode {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <MobileUiThemeBridge>
          <SafeAreaView edges={["top", "right", "bottom", "left"]} style={styles.safeArea}>
            <MobileTelemetryProvider>
              {mobileConfig.appEnv === "local" || mobileConfig.appEnv === "test" ? (
                <LocalAuthProvider>
                  <AppConvexProvider>{children}</AppConvexProvider>
                </LocalAuthProvider>
              ) : (
                <ClerkProvider
                  publishableKey={mobileConfig.clerkPublishableKey ?? ""}
                  tokenCache={createClerkTokenCache()}
                >
                  <AppConvexProvider>{children}</AppConvexProvider>
                </ClerkProvider>
              )}
            </MobileTelemetryProvider>
          </SafeAreaView>
        </MobileUiThemeBridge>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function MobileUiThemeBridge({ children }: { readonly children: ReactNode }): ReactNode {
  const { resolvedMode } = useTheme();

  return <MobileThemeProvider mode={resolvedMode}>{children}</MobileThemeProvider>;
}

export function AppConvexProvider({ children }: { readonly children: ReactNode }): ReactNode {
  const convexClient = useMemo(() => new ConvexReactClient(mobileConfig.convexUrl), []);

  if (mobileConfig.appEnv === "local" || mobileConfig.appEnv === "test") {
    return (
      <ConvexProviderWithAuth client={convexClient} useAuth={useLocalConvexAuth}>
        {children}
      </ConvexProviderWithAuth>
    );
  }

  return (
    <ConvexProviderWithClerk client={convexClient} useAuth={useAuth}>
      {children}
    </ConvexProviderWithClerk>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
});
