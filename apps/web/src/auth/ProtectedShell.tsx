import { copy } from "@starter/core";
import { Button, ErrorState, LoadingState } from "@starter/ui-web";
import { Link } from "@tanstack/react-router";
import { useConvexAuth, useMutation } from "convex/react";
import { useEffect, useState, type ReactNode } from "react";
import { webApi } from "../convex/api.js";

type BootstrapState = "idle" | "loading" | "ready" | "error";

export function ProtectedShell({ children }: { readonly children: ReactNode }): ReactNode {
  const convexAuth = useConvexAuth();
  const ensureCurrentUser = useMutation(webApi.users.ensureCurrentUser);
  const [bootstrapState, setBootstrapState] = useState<BootstrapState>("idle");

  useEffect(() => {
    if (!convexAuth.isAuthenticated || bootstrapState !== "idle") {
      return;
    }

    setBootstrapState("loading");
    void ensureCurrentUser({})
      .then(() => {
        setBootstrapState("ready");
      })
      .catch(() => {
        setBootstrapState("error");
      });
  }, [bootstrapState, convexAuth.isAuthenticated, ensureCurrentUser]);

  if (convexAuth.isLoading || convexAuth.isRefreshing || bootstrapState === "loading") {
    return <LoadingState title="Preparing workspace" description="Checking auth and user state." />;
  }

  if (!convexAuth.isAuthenticated) {
    return (
      <ErrorState
        title={copy.errors.authRequired}
        description="Protected routes render only after authentication is ready."
        action={
          <Link to="/sign-in">
            <Button leadingIcon="user">Sign in</Button>
          </Link>
        }
      />
    );
  }

  if (bootstrapState === "error") {
    return (
      <ErrorState
        title="User bootstrap failed"
        description="The internal Convex user row could not be prepared."
        action={
          <Button
            leadingIcon="refresh"
            onClick={() => {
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
    return (
      <LoadingState
        title="Preparing user"
        description="Creating or updating internal user state."
      />
    );
  }

  return children;
}
