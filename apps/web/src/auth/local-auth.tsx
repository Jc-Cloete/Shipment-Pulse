import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { webConfig, type WebPublicConfig } from "../config/env.js";
import { webStorage } from "../storage/web-storage.js";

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
const defaultLocalAuthUrl = "http://127.0.0.1:4522";
const localAuthProxyUrl = "/__local-auth";
const localAuthTokenMaxAttempts = 3;
const localAuthTokenRetryDelayMs = 150;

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

export async function fetchLocalAuthAccessToken(
  userId: LocalAuthUserId,
  config: Pick<WebPublicConfig, "appEnv" | "localAuthUrl"> = webConfig,
): Promise<string | null> {
  const endpoints = localAuthTokenEndpoints(config);

  for (let attempt = 0; attempt < localAuthTokenMaxAttempts; attempt += 1) {
    for (const endpoint of endpoints) {
      const token = await fetchLocalAuthAccessTokenFromEndpoint(endpoint, userId);

      if (token !== null) {
        return token;
      }
    }

    if (attempt < localAuthTokenMaxAttempts - 1) {
      await delay(localAuthTokenRetryDelayMs);
    }
  }

  return null;
}

function localAuthTokenEndpoints(
  config: Pick<WebPublicConfig, "appEnv" | "localAuthUrl">,
): readonly string[] {
  const primaryEndpoint = localAuthTokenEndpoint(config);
  const directEndpoint = `${config.localAuthUrl ?? defaultLocalAuthUrl}/token`;

  if (primaryEndpoint === directEndpoint) {
    return [primaryEndpoint];
  }

  return [primaryEndpoint, directEndpoint];
}

async function fetchLocalAuthAccessTokenFromEndpoint(
  endpoint: string,
  userId: LocalAuthUserId,
): Promise<string | null> {
  try {
    const response = await fetch(endpoint, {
      body: JSON.stringify({ userId }),
      headers: { "content-type": "application/json" },
      method: "POST",
    });

    if (!response.ok) {
      return null;
    }

    const body = (await response.json()) as LocalAuthTokenResponse;
    return typeof body.token === "string" ? body.token : null;
  } catch {
    return null;
  }
}

async function delay(durationMs: number): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, durationMs);
  });
}

export function LocalAuthProvider({ children }: { readonly children: ReactNode }): ReactNode {
  const [selectedUserId, setStoredSelectedUserId] =
    useState<LocalAuthUserId>(initialLocalAuthUserId);
  const setSelectedUserId = useCallback((userId: LocalAuthUserId) => {
    setStoredSelectedUserId(userId);
    webStorage.write("localAuthUserId", userId);
  }, []);
  const value = useMemo<LocalAuthContextValue>(() => {
    return {
      selectedUser: localAuthUsers[selectedUserId],
      selectedUserId,
      setSelectedUserId,
      users: localAuthUsers,
    };
  }, [selectedUserId, setSelectedUserId]);

  return <LocalAuthContext.Provider value={value}>{children}</LocalAuthContext.Provider>;
}

function initialLocalAuthUserId(): LocalAuthUserId {
  if (typeof window === "undefined") {
    return "test-customer";
  }

  const storedUserId = webStorage.read("localAuthUserId");
  return isLocalAuthUserId(storedUserId) ? storedUserId : "test-customer";
}

function isLocalAuthUserId(value: string | null): value is LocalAuthUserId {
  return localAuthUserIds.includes(value as LocalAuthUserId);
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
    return await fetchLocalAuthAccessToken(selectedUserId);
  }, [selectedUserId]);

  return {
    fetchAccessToken,
    isAuthenticated: true,
    isLoading: false,
  };
}
