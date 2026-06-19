import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { Text } from "react-native";

const mockConvexAuth = jest.fn(() => ({
  isAuthenticated: true,
  isLoading: false,
  isRefreshing: false,
}));
const mockEnsureCurrentUser = jest.fn<Promise<unknown>, [unknown]>();
const mockPrepareMobileDriverDemo = jest.fn<Promise<unknown>, [unknown]>();
const mockUseQuery = jest.fn<unknown, [unknown, unknown]>();
const mockMobileConfig = {
  featureFlags: {
    demoMode: true,
  },
};

jest.mock("../config/mobile-env", () => ({
  mobileConfig: mockMobileConfig,
}));

jest.mock("../convex/api", () => ({
  mobileApi: {
    users: {
      current: "users.current",
      currentDemoAccess: "users.currentDemoAccess",
      ensureCurrentUser: "users.ensureCurrentUser",
      prepareMobileDriverDemo: "users.prepareMobileDriverDemo",
    },
  },
}));

jest.mock("convex/react", () => ({
  useConvexAuth: () => mockConvexAuth(),
  useMutation: (functionReference: unknown) => {
    if (functionReference === "users.ensureCurrentUser") {
      return mockEnsureCurrentUser;
    }

    if (functionReference === "users.prepareMobileDriverDemo") {
      return mockPrepareMobileDriverDemo;
    }

    throw new Error("Unexpected mutation reference.");
  },
  useQuery: (functionReference: unknown, args: unknown) => mockUseQuery(functionReference, args),
}));

jest.mock("expo-router", () => ({
  Redirect: ({ href }: { readonly href: string }) => {
    const React = jest.requireActual<typeof import("react")>("react");
    const ReactNative = jest.requireActual<typeof import("react-native")>("react-native");

    return React.createElement(
      ReactNative.Text,
      { testID: "protected-shell-redirect" },
      `Redirect to ${href}`,
    );
  },
  useRouter: () => ({
    back: jest.fn(),
    canGoBack: () => false,
    replace: jest.fn(),
  }),
}));

const { ProtectedShell } =
  jest.requireActual<typeof import("./ProtectedShell")>("./ProtectedShell");

describe("ProtectedShell", () => {
  beforeEach(() => {
    mockConvexAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      isRefreshing: false,
    });
    mockMobileConfig.featureFlags.demoMode = true;
    mockEnsureCurrentUser.mockResolvedValue(undefined);
    mockPrepareMobileDriverDemo.mockResolvedValue(undefined);
    mockUseQuery.mockImplementation((functionReference: unknown) => {
      if (functionReference === "users.currentDemoAccess") {
        return { membershipIds: ["membership-driver"], roles: ["driver"], userId: "user-1" };
      }

      if (functionReference === "users.current") {
        return { _id: "user-1" };
      }

      return undefined;
    });
    mockEnsureCurrentUser.mockClear();
    mockPrepareMobileDriverDemo.mockClear();
  });

  it("renders prepared demo users without running the heavy mobile demo mutation", async () => {
    const shell = await renderWithChild();

    expect(shell.getByText("Protected content")).toBeTruthy();
    expect(mockUseQuery).toHaveBeenCalledWith("users.currentDemoAccess", {});
    expect(mockPrepareMobileDriverDemo).not.toHaveBeenCalled();
  });

  it("does not hide ready content during an authenticated Convex token refresh", async () => {
    mockConvexAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      isRefreshing: true,
    });

    const shell = await renderWithChild();

    expect(shell.getByText("Protected content")).toBeTruthy();
    expect(shell.queryByText("Opening Shipment Pulse")).toBeNull();
    expect(shell.queryByText("Preparing driver workspace")).toBeNull();
  });

  it("prepares demo access once when the signed-in account does not have the driver role", async () => {
    let resolvePrepare: (() => void) | undefined;
    mockUseQuery.mockImplementation((functionReference: unknown) => {
      if (functionReference === "users.currentDemoAccess") {
        return { membershipIds: ["membership-customer"], roles: ["customer"], userId: "user-1" };
      }

      return undefined;
    });
    mockPrepareMobileDriverDemo.mockReturnValue(
      new Promise((resolve) => {
        resolvePrepare = () => {
          resolve(undefined);
        };
      }),
    );

    const shell = await renderWithChild();

    expect(shell.getByText("Preparing driver workspace")).toBeTruthy();
    expect(mockPrepareMobileDriverDemo).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolvePrepare?.();
      await Promise.resolve();
    });
    await waitFor(() => {
      expect(shell.getByText("Protected content")).toBeTruthy();
    });

    await shell.rerender(
      <ProtectedShell>
        <Text>Protected content</Text>
      </ProtectedShell>,
    );
    expect(mockPrepareMobileDriverDemo).toHaveBeenCalledTimes(1);
  });

  it("prepares a non-demo user only when the user row is missing", async () => {
    let resolveEnsure: (() => void) | undefined;
    mockMobileConfig.featureFlags.demoMode = false;
    mockUseQuery.mockImplementation((functionReference: unknown) => {
      if (functionReference === "users.current") {
        return null;
      }

      return undefined;
    });
    mockEnsureCurrentUser.mockReturnValue(
      new Promise((resolve) => {
        resolveEnsure = () => {
          resolve(undefined);
        };
      }),
    );

    const shell = await renderWithChild();

    expect(shell.getByText("Preparing driver workspace")).toBeTruthy();
    expect(mockEnsureCurrentUser).toHaveBeenCalledTimes(1);
    await act(async () => {
      resolveEnsure?.();
      await Promise.resolve();
    });
    await waitFor(() => {
      expect(shell.getByText("Protected content")).toBeTruthy();
    });
  });

  it("keeps bootstrap errors visible until the user retries", async () => {
    mockUseQuery.mockImplementation((functionReference: unknown) => {
      if (functionReference === "users.currentDemoAccess") {
        return { membershipIds: ["membership-customer"], roles: ["customer"], userId: "user-1" };
      }

      return undefined;
    });
    mockPrepareMobileDriverDemo.mockRejectedValueOnce(new Error("network unavailable"));
    mockPrepareMobileDriverDemo.mockResolvedValueOnce(undefined);

    const shell = await renderWithChild();

    await waitFor(() => {
      expect(shell.getByText("User bootstrap failed")).toBeTruthy();
    });
    expect(mockPrepareMobileDriverDemo).toHaveBeenCalledTimes(1);

    await act(async () => {
      await fireEvent.press(shell.getByRole("button", { name: "Retry" }));
    });

    await waitFor(() => {
      expect(shell.getByText("Protected content")).toBeTruthy();
    });
    expect(mockPrepareMobileDriverDemo).toHaveBeenCalledTimes(2);
  });

  it("redirects unauthenticated sessions without bootstrapping", async () => {
    mockConvexAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      isRefreshing: false,
    });

    const shell = await renderWithChild();

    expect(shell.getByTestId("protected-shell-redirect").props["children"]).toBe(
      "Redirect to /(auth)/sign-in",
    );
    expect(mockPrepareMobileDriverDemo).not.toHaveBeenCalled();
    expect(mockEnsureCurrentUser).not.toHaveBeenCalled();
  });
});

async function renderWithChild(): Promise<ReturnType<typeof render>> {
  return await render(
    <ProtectedShell>
      <Text>Protected content</Text>
    </ProtectedShell>,
  );
}
