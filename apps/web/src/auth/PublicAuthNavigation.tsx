import { SignedIn, SignedOut, SignOutButton } from "@clerk/clerk-react";
import type { ReactNode } from "react";
import { WebAuthProvider } from "./WebAuthProvider.js";

export function PublicAuthNavigation({
  navLinkClassName,
  protectedLinks,
  signedOutLink,
}: {
  readonly navLinkClassName?: string | undefined;
  readonly protectedLinks: ReactNode;
  readonly signedOutLink: ReactNode;
}): ReactNode {
  return (
    <WebAuthProvider>
      <SignedIn>
        {protectedLinks}
        <SignOutButton>
          <button className={navLinkClassName} type="button">
            Sign out
          </button>
        </SignOutButton>
      </SignedIn>
      <SignedOut>{signedOutLink}</SignedOut>
    </WebAuthProvider>
  );
}
