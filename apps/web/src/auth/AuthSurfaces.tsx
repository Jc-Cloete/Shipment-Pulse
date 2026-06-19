import { SignIn, SignedIn, SignedOut, SignOutButton, SignUp } from "@clerk/clerk-react";
import { Button, Container, EmptyState, Stack } from "@starter/ui-web";
import type { ReactNode } from "react";
import { webConfig } from "../config/env.js";
import { RouteActionLink } from "../routes/root.js";
import { LocalUserSwitcher, shouldShowLocalUserSwitcher } from "./LocalUserSwitcher.js";

const demoStartPath = "/app/admin/operations";

export function SignInSurface(): ReactNode {
  if (shouldShowLocalUserSwitcher(webConfig.appEnv)) {
    return (
      <Container size="narrow">
        <EmptyState
          title="Local sign in"
          description="Deterministic local auth is active for this environment."
          icon="user"
          action={
            <RouteActionLink leadingIcon="package" to="/app/shipments">
              Continue to shipments
            </RouteActionLink>
          }
        />
        <LocalUserSwitcher />
      </Container>
    );
  }

  return (
    <SignedInAuthSurface>
      <Stack gap="lg">
        <div>
          <h1>Start the Shipment Pulse demo</h1>
          <p>Sign in or create an account, then explore the operations board.</p>
        </div>
        <SignIn
          fallbackRedirectUrl={demoStartPath}
          forceRedirectUrl={demoStartPath}
          path="/sign-in"
          routing="path"
          signUpFallbackRedirectUrl={demoStartPath}
          signUpForceRedirectUrl={demoStartPath}
          signUpUrl="/sign-up"
        />
      </Stack>
    </SignedInAuthSurface>
  );
}

export function SignUpSurface(): ReactNode {
  if (shouldShowLocalUserSwitcher(webConfig.appEnv)) {
    return (
      <Container size="narrow">
        <EmptyState
          title="Local account"
          description="Local/test users are deterministic and do not require account creation."
          icon="userCheck"
          action={
            <RouteActionLink leadingIcon="userCheck" to="/sign-in">
              Choose local user
            </RouteActionLink>
          }
        />
      </Container>
    );
  }

  return (
    <SignedInAuthSurface>
      <SignUp
        fallbackRedirectUrl={demoStartPath}
        forceRedirectUrl={demoStartPath}
        path="/sign-up"
        routing="path"
        signInFallbackRedirectUrl={demoStartPath}
        signInForceRedirectUrl={demoStartPath}
        signInUrl="/sign-in"
      />
    </SignedInAuthSurface>
  );
}

function SignedInAuthSurface({ children }: { readonly children: ReactNode }): ReactNode {
  return (
    <Container size="narrow">
      <SignedIn>
        <Stack gap="lg">
          <EmptyState
            title="You are already signed in"
            description="Continue to the Shipment Pulse workspace or sign out of this account."
            icon="shieldCheck"
            action={
              <RouteActionLink leadingIcon="package" to="/app/shipments">
                Continue to shipments
              </RouteActionLink>
            }
          />
          <SignOutButton>
            <Button leadingIcon="logOut" variant="secondary">
              Sign out
            </Button>
          </SignOutButton>
        </Stack>
      </SignedIn>
      <SignedOut>{children}</SignedOut>
    </Container>
  );
}
