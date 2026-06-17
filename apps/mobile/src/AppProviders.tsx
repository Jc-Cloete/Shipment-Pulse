import { ClerkProvider, useAuth } from "@clerk/clerk-expo";
import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { useMemo, type ReactNode } from "react";
import { LocalAuthProvider, useLocalConvexAuth } from "./auth/local-auth";
import { mobileConfig } from "./config/mobile-env";
import { createClerkTokenCache } from "./storage/secure-storage";
import { MobileTelemetryProvider } from "./telemetry/mobile-telemetry";
import { ThemeProvider } from "./theme/ThemeProvider";

export function AppProviders({ children }: { readonly children: ReactNode }): ReactNode {
  return (
    <ThemeProvider>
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
    </ThemeProvider>
  );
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
