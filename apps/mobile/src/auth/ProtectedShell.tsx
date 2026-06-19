import { copy } from "@starter/core";
import { Button, ErrorState, LoadingState } from "@starter/ui-mobile";
import { Redirect } from "expo-router";
import { useConvexAuth, useMutation } from "convex/react";
import { useEffect, useState, type ReactNode } from "react";
import { mobileConfig } from "../config/mobile-env";
import { mobileApi } from "../convex/api";
import { MobileProtectedRouteBoundary } from "./AccessDeniedFallback";

type BootstrapState = "idle" | "loading" | "ready" | "error";

export function ProtectedShell({ children }: { readonly children: ReactNode }): ReactNode {
  const convexAuth = useConvexAuth();
  const ensureCurrentUser = useMutation(mobileApi.users.ensureCurrentUser);
  const prepareMobileDriverDemo = useMutation(mobileApi.users.prepareMobileDriverDemo);
  const [bootstrapState, setBootstrapState] = useState<BootstrapState>("idle");

  useEffect(() => {
    if (!convexAuth.isAuthenticated && bootstrapState !== "idle") {
      setBootstrapState("idle");
    }
  }, [bootstrapState, convexAuth.isAuthenticated]);

  useEffect(() => {
    if (!convexAuth.isAuthenticated || bootstrapState !== "idle") {
      return;
    }

    setBootstrapState("loading");
    const prepareUser = mobileConfig.featureFlags.demoMode
      ? prepareMobileDriverDemo({})
      : ensureCurrentUser({});

    void prepareUser
      .then(() => {
        setBootstrapState("ready");
      })
      .catch(() => {
        setBootstrapState("error");
      });
  }, [bootstrapState, convexAuth.isAuthenticated, ensureCurrentUser, prepareMobileDriverDemo]);

  if (convexAuth.isLoading || convexAuth.isRefreshing || bootstrapState === "loading") {
    return <LoadingState title="Preparing workspace" description="Checking auth and user state." />;
  }

  if (!convexAuth.isAuthenticated) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  if (bootstrapState === "error") {
    return (
      <ErrorState
        title="User bootstrap failed"
        description="The internal Convex user row could not be prepared."
        action={
          <Button
            onPress={() => {
              setBootstrapState("idle");
            }}
            variant="secondary"
          >
            Retry
          </Button>
        }
      />
    );
  }

  if (bootstrapState !== "ready") {
    return <LoadingState title={copy.errors.authRequired} description="Preparing user state." />;
  }

  return <MobileProtectedRouteBoundary>{children}</MobileProtectedRouteBoundary>;
}
