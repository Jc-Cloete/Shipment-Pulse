import { SignIn, SignUp } from "@clerk/clerk-react";
import { Container, EmptyState } from "@starter/ui-web";
import type { ReactNode } from "react";
import { webConfig } from "../config/env.js";
import { RouteActionLink } from "../routes/root.js";
import { LocalUserSwitcher, shouldShowLocalUserSwitcher } from "./LocalUserSwitcher.js";

export function SignInSurface(): ReactNode {
  if (shouldShowLocalUserSwitcher(webConfig.appEnv)) {
    return (
      <Container size="narrow">
        <EmptyState
          title="Local sign in"
          description="Deterministic local auth is active for this environment."
          action={<RouteActionLink to="/app/shipments">Continue to shipments</RouteActionLink>}
        />
        <LocalUserSwitcher />
      </Container>
    );
  }

  return (
    <Container size="narrow">
      <SignIn path="/sign-in" routing="path" signUpUrl="/sign-up" />
    </Container>
  );
}

export function SignUpSurface(): ReactNode {
  if (shouldShowLocalUserSwitcher(webConfig.appEnv)) {
    return (
      <Container size="narrow">
        <EmptyState
          title="Local account"
          description="Local/test users are deterministic and do not require account creation."
          action={<RouteActionLink to="/sign-in">Choose local user</RouteActionLink>}
        />
      </Container>
    );
  }

  return (
    <Container size="narrow">
      <SignUp path="/sign-up" routing="path" signInUrl="/sign-in" />
    </Container>
  );
}
