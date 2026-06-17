import { useUser } from "@clerk/clerk-react";
import { useQuery } from "convex/react";
import type { ReactNode } from "react";
import { useLocalAuth } from "../../auth/local-auth.js";
import { webBuildInfo } from "../../config/build-info.js";
import { webConfig } from "../../config/env.js";
import { type InternalUser, webApi } from "../../convex/api.js";
import { ProfileDiagnostics, type AccountSummary } from "../../features/profile/index.js";

export function ProfileRoute(): ReactNode {
  const internalUser = useQuery(webApi.users.current, {});

  if (webConfig.appEnv === "local" || webConfig.appEnv === "test") {
    return <LocalProfileDiagnostics internalUser={internalUser} />;
  }

  return <ClerkProfileDiagnostics internalUser={internalUser} />;
}

function LocalProfileDiagnostics({
  internalUser,
}: {
  readonly internalUser: InternalUser | null | undefined;
}): ReactNode {
  const { selectedUserId, users } = useLocalAuth();
  const selectedUser = selectedUserId === "test-user-a" ? users.userA : users.userB;

  return (
    <ProfileDiagnostics
      account={{
        displayName: selectedUser.displayName,
        email: selectedUser.email,
        provider: "test",
      }}
      buildInfo={webBuildInfo}
      config={webConfig}
      internalUser={internalUser}
    />
  );
}

function ClerkProfileDiagnostics({
  internalUser,
}: {
  readonly internalUser: InternalUser | null | undefined;
}): ReactNode {
  const { user } = useUser();
  const account = clerkAccountSummary(user);

  return (
    <ProfileDiagnostics
      account={account}
      buildInfo={webBuildInfo}
      config={webConfig}
      internalUser={internalUser}
    />
  );
}

function clerkAccountSummary(user: ReturnType<typeof useUser>["user"]): AccountSummary {
  return {
    ...(user?.fullName === null || user?.fullName === undefined
      ? {}
      : { displayName: user.fullName }),
    ...(user?.primaryEmailAddress?.emailAddress === undefined
      ? {}
      : { email: user.primaryEmailAddress.emailAddress }),
    provider: "clerk",
  };
}
