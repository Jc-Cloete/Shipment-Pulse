import { useAuth } from "@clerk/clerk-react";
import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { useMemo, type ReactNode } from "react";
import { useLocalAuth, useLocalConvexAuth } from "../auth/local-auth.js";
import { webConfig } from "../config/env.js";

export function AppConvexProvider({ children }: { readonly children: ReactNode }): ReactNode {
  if (webConfig.appEnv === "local" || webConfig.appEnv === "test") {
    return <LocalAppConvexProvider>{children}</LocalAppConvexProvider>;
  }

  return <ClerkAppConvexProvider>{children}</ClerkAppConvexProvider>;
}

function LocalAppConvexProvider({ children }: { readonly children: ReactNode }): ReactNode {
  const { selectedUserId } = useLocalAuth();
  const convexClient = useMemo(() => new ConvexReactClient(webConfig.convexUrl), [selectedUserId]);

  return (
    <ConvexProviderWithAuth key={selectedUserId} client={convexClient} useAuth={useLocalConvexAuth}>
      {children}
    </ConvexProviderWithAuth>
  );
}

function ClerkAppConvexProvider({ children }: { readonly children: ReactNode }): ReactNode {
  const convexClient = useMemo(() => new ConvexReactClient(webConfig.convexUrl), []);

  return (
    <ConvexProviderWithClerk client={convexClient} useAuth={useAuth}>
      {children}
    </ConvexProviderWithClerk>
  );
}
