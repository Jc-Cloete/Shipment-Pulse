import { ClerkProvider } from "@clerk/clerk-react";
import type { ReactNode } from "react";
import { webConfig } from "../config/env.js";

export function WebAuthProvider({ children }: { readonly children: ReactNode }): ReactNode {
  if (webConfig.appEnv === "local" || webConfig.appEnv === "test") {
    return children;
  }

  return <ClerkProvider publishableKey={requiredClerkPublishableKey()}>{children}</ClerkProvider>;
}

function requiredClerkPublishableKey(): string {
  if (webConfig.clerkPublishableKey === undefined) {
    throw new Error("VITE_PUBLIC_CLERK_PUBLISHABLE_KEY is required outside local/test");
  }

  return webConfig.clerkPublishableKey;
}
