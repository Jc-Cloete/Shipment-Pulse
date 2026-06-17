import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { mobileConfig } from "../config/mobile-env";

export const localAuthUserIds = ["test-customer", "test-admin", "test-driver"] as const;
export type LocalAuthUserId = (typeof localAuthUserIds)[number];

export type LocalAuthUser = {
  readonly displayName: string;
  readonly email: string;
  readonly externalAuthId: LocalAuthUserId;
};

export const localAuthUsers = {
  "test-customer": {
    displayName: "Riley Customer",
    email: "customer@example.test",
    externalAuthId: "test-customer",
  },
  "test-admin": {
    displayName: "Avery Dispatcher",
    email: "dispatcher@example.test",
    externalAuthId: "test-admin",
  },
  "test-driver": {
    displayName: "Maya Driver",
    email: "driver@example.test",
    externalAuthId: "test-driver",
  },
} as const satisfies Record<LocalAuthUserId, LocalAuthUser>;

export type LocalAuthContextValue = {
  readonly selectedUser: LocalAuthUser;
  readonly selectedUserId: LocalAuthUserId;
  readonly setSelectedUserId: (userId: LocalAuthUserId) => void;
  readonly users: typeof localAuthUsers;
};

const LocalAuthContext = createContext<LocalAuthContextValue | null>(null);

export function LocalAuthProvider({ children }: { readonly children: ReactNode }): ReactNode {
  const [selectedUserId, setSelectedUserId] = useState<LocalAuthUserId>("test-driver");
  const value = useMemo<LocalAuthContextValue>(() => {
    return {
      selectedUser: localAuthUsers[selectedUserId],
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

export function useOptionalLocalAuth(): LocalAuthContextValue | null {
  return useContext(LocalAuthContext);
}

export function useLocalConvexAuth(): {
  readonly fetchAccessToken: () => Promise<string | null>;
  readonly isAuthenticated: boolean;
  readonly isLoading: boolean;
} {
  const { selectedUserId } = useLocalAuth();
  const fetchAccessToken = useCallback(async () => {
    const response = await fetch(`${mobileConfig.localAuthUrl ?? "http://127.0.0.1:4522"}/token`, {
      body: JSON.stringify({ userId: selectedUserId }),
      headers: { "content-type": "application/json" },
      method: "POST",
    });

    if (!response.ok) {
      return null;
    }

    const body = (await response.json()) as { readonly token?: unknown };
    return typeof body.token === "string" ? body.token : null;
  }, [selectedUserId]);

  return {
    fetchAccessToken,
    isAuthenticated: true,
    isLoading: false,
  };
}
