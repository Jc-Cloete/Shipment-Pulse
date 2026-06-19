import { SignedIn, SignedOut, SignOutButton } from "@clerk/clerk-react";
import { Icon } from "@starter/ui-web";
import type { ReactNode } from "react";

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
    <>
      <SignedIn>
        {protectedLinks}
        <SignOutButton>
          <button className={navLinkClassName} type="button">
            <Icon aria-hidden="true" name="logOut" size={16} />
            <span>Sign out</span>
          </button>
        </SignOutButton>
      </SignedIn>
      <SignedOut>{signedOutLink}</SignedOut>
    </>
  );
}
