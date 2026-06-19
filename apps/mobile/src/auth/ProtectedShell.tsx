import { Button, ErrorState, LoadingState } from "@starter/ui-mobile";
import { Redirect } from "expo-router";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { mobileConfig } from "../config/mobile-env";
import { mobileApi } from "../convex/api";
import { MobileProtectedRouteBoundary } from "./AccessDeniedFallback";

type BootstrapState = "error" | "idle" | "loading" | "ready";

export function ProtectedShell({ children }: { readonly children: ReactNode }): ReactNode {
  const convexAuth = useConvexAuth();
  const ensureCurrentUser = useMutation(mobileApi.users.ensureCurrentUser);
  const prepareMobileDriverDemo = useMutation(mobileApi.users.prepareMobileDriverDemo);
  const isDemoMode = mobileConfig.featureFlags.demoMode;
  const currentUser = useQuery(
    mobileApi.users.current,
    convexAuth.isAuthenticated && !isDemoMode ? {} : "skip",
  );
  const demoAccess = useQuery(
    mobileApi.users.currentDemoAccess,
    convexAuth.isAuthenticated && isDemoMode ? {} : "skip",
  );
  const [bootstrapState, setBootstrapState] = useState<BootstrapState>("idle");
  const bootstrapStartedRef = useRef(false);
  const bootstrapRequirement = useMemo<BootstrapRequirement>(() => {
    if (!convexAuth.isAuthenticated) {
      return "blocked";
    }

    if (isDemoMode) {
      if (demoAccess === undefined) {
        return "unknown";
      }

      return demoAccess === null || !demoAccess.roles.includes("driver") ? "required" : "ready";
    }

    if (currentUser === undefined) {
      return "unknown";
    }

    return currentUser === null ? "required" : "ready";
  }, [convexAuth.isAuthenticated, currentUser, demoAccess, isDemoMode]);

  useEffect(() => {
    if (!convexAuth.isAuthenticated && bootstrapState !== "idle") {
      setBootstrapState("idle");
      bootstrapStartedRef.current = false;
    }
  }, [bootstrapState, convexAuth.isAuthenticated]);

  useEffect(() => {
    if (bootstrapRequirement === "ready" && bootstrapState !== "ready") {
      setBootstrapState("ready");
      bootstrapStartedRef.current = false;
    }
  }, [bootstrapRequirement, bootstrapState]);

  useEffect(() => {
    if (
      bootstrapRequirement !== "required" ||
      bootstrapState !== "idle" ||
      bootstrapStartedRef.current
    ) {
      return;
    }

    bootstrapStartedRef.current = true;
    setBootstrapState("loading");
    const prepareUser = isDemoMode ? prepareMobileDriverDemo({}) : ensureCurrentUser({});

    void prepareUser
      .then(() => {
        setBootstrapState("ready");
        bootstrapStartedRef.current = false;
      })
      .catch(() => {
        setBootstrapState("error");
        bootstrapStartedRef.current = false;
      });
  }, [
    bootstrapRequirement,
    bootstrapState,
    ensureCurrentUser,
    isDemoMode,
    prepareMobileDriverDemo,
  ]);

  if (convexAuth.isLoading && !convexAuth.isAuthenticated) {
    return <LoadingState title="Opening Shipment Pulse" description="Restoring your session." />;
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
              bootstrapStartedRef.current = false;
            }}
            variant="secondary"
          >
            Retry
          </Button>
        }
      />
    );
  }

  if (bootstrapRequirement === "unknown" || bootstrapState === "loading") {
    return (
      <LoadingState title="Preparing driver workspace" description="Checking demo access once." />
    );
  }

  return <MobileProtectedRouteBoundary>{children}</MobileProtectedRouteBoundary>;
}

type BootstrapRequirement = "blocked" | "ready" | "required" | "unknown";
