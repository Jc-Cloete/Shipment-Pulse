import { act, fireEvent, render } from "@testing-library/react-native";
import { testIds } from "@starter/core";
import { MobileThemeProvider } from "@starter/ui-mobile";
import { ThemeProvider } from "../../theme/ThemeProvider";
import { ProfileScreen } from "./ProfileScreen";

const mockReplace = jest.fn();
const mockSignOut = jest.fn<Promise<void>, []>(() => Promise.resolve());

jest.mock("../../config/mobile-env", () => ({
  mobileConfig: {
    appEnv: "staging",
    build: { builtAt: "local", commit: "local", version: "0.0.0" },
    convexUrl: "https://example.convex.cloud",
    featureFlags: { demoMode: true },
    telemetryCollectorUrl: "https://telemetry.example.test",
  },
}));

jest.mock("@clerk/expo", () => ({
  useClerk: () => ({
    signOut: mockSignOut,
  }),
  useUser: () => ({
    user: {
      fullName: "Maya Driver",
      primaryEmailAddress: { emailAddress: "driver@example.test" },
    },
  }),
}));

jest.mock("convex/react", () => ({
  useQuery: () => ({
    _creationTime: 1,
    _id: "user-1",
    createdAt: 1,
    externalAuthId: "clerk-driver",
    externalAuthProvider: "clerk",
    updatedAt: 1,
  }),
}));

jest.mock("expo-router", () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
}));

describe("ProfileScreen", () => {
  beforeEach(() => {
    mockReplace.mockClear();
    mockSignOut.mockClear();
  });

  it("renders mobile settings controls and signs out through Clerk", async () => {
    const { getByTestId, getByRole } = await render(
      <ThemeProvider>
        <MobileThemeProvider mode="light">
          <ProfileScreen />
        </MobileThemeProvider>
      </ThemeProvider>,
    );

    expect(getByTestId(testIds.shell.themeControl)).toBeTruthy();

    await act(async () => {
      await fireEvent.press(getByRole("button", { name: "Sign out" }));
    });

    expect(mockSignOut).toHaveBeenCalledTimes(1);
    expect(mockReplace).toHaveBeenCalledWith("/(auth)/sign-in");
  });
});
