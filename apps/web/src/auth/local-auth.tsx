import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { webConfig, type WebPublicConfig } from "../config/env.js";

export type LocalAuthUserId = "test-user-a" | "test-user-b";

export type LocalAuthUser = {
  readonly displayName: string;
  readonly email: string;
  readonly externalAuthId: LocalAuthUserId;
};

export const localAuthUsers = {
  userA: {
    displayName: "Test User A",
    email: "test-user-a@example.test",
    externalAuthId: "test-user-a",
  },
  userB: {
    displayName: "Test User B",
    email: "test-user-b@example.test",
    externalAuthId: "test-user-b",
  },
} as const satisfies Record<string, LocalAuthUser>;

export type LocalAuthContextValue = {
  readonly selectedUserId: LocalAuthUserId;
  readonly setSelectedUserId: (userId: LocalAuthUserId) => void;
  readonly users: typeof localAuthUsers;
};

const LocalAuthContext = createContext<LocalAuthContextValue | null>(null);
const defaultLocalAuthUrl = "http://127.0.0.1:4522";
const localAuthProxyUrl = "/__local-auth";

type LocalAuthTokenResponse = {
  readonly token?: string;
};

export function localAuthTokenEndpoint(
  config: Pick<WebPublicConfig, "appEnv" | "localAuthUrl"> = webConfig,
): string {
  if (config.appEnv === "local" || config.appEnv === "test") {
    return `${localAuthProxyUrl}/token`;
  }

  return `${config.localAuthUrl ?? defaultLocalAuthUrl}/token`;
}

export function LocalAuthProvider({ children }: { readonly children: ReactNode }): ReactNode {
  const [selectedUserId, setSelectedUserId] = useState<LocalAuthUserId>("test-user-a");
  const value = useMemo<LocalAuthContextValue>(() => {
    return {
      selectedUserId,
      setSelectedUserId,
      users: localAuthUsers,
    };
  }, [selectedUserId]);

  return <LocalAuthContext.Provider value={value}>{children}</LocalAuthContext.Provider>;
}

export function useLocalAuth(): LocalAuthContextValue {
  const value = useContext(LocalAuthContext);

  if (value === null) {
    throw new Error("useLocalAuth must be used within LocalAuthProvider");
  }

  return value;
}

export function useLocalConvexAuth(): {
  readonly fetchAccessToken: (args: {
    readonly forceRefreshToken: boolean;
  }) => Promise<string | null>;
  readonly isAuthenticated: boolean;
  readonly isLoading: boolean;
} {
  const { selectedUserId } = useLocalAuth();
  const fetchAccessToken = useCallback(async () => {
    const response = await fetch(localAuthTokenEndpoint(), {
      body: JSON.stringify({ userId: selectedUserId }),
      headers: { "content-type": "application/json" },
      method: "POST",
    });

    if (!response.ok) {
      return null;
    }

    const body = (await response.json()) as LocalAuthTokenResponse;
    return typeof body.token === "string" ? body.token : null;
  }, [selectedUserId]);

  return {
    fetchAccessToken,
    isAuthenticated: true,
    isLoading: false,
  };
}
