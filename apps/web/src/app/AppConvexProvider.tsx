import { useAuth } from "@clerk/clerk-react";
import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { useMemo, type ReactNode } from "react";
import { useLocalConvexAuth } from "../auth/local-auth.js";
import { webConfig } from "../config/env.js";

export function AppConvexProvider({ children }: { readonly children: ReactNode }): ReactNode {
  const convexClient = useMemo(() => new ConvexReactClient(webConfig.convexUrl), []);

  if (webConfig.appEnv === "local" || webConfig.appEnv === "test") {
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
