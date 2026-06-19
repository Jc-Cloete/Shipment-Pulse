import { render } from "@testing-library/react-native";
import { lightMobileTheme } from "@starter/ui-mobile";
import { StyleSheet } from "react-native";
import { SignInScreen, SignUpScreen } from "./AuthSurfaces";
import { ThemeProvider } from "../theme/ThemeProvider";

const mockUseAuth = jest.fn(() => ({
  isLoaded: true,
  isSignedIn: false,
}));

jest.mock("../config/mobile-env", () => ({
  mobileConfig: {
    appEnv: "staging",
  },
}));

jest.mock("@clerk/expo", () => ({
  useAuth: () => mockUseAuth(),
}));

jest.mock("expo-router", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { Text } = jest.requireActual<typeof import("react-native")>("react-native");

  return {
    Link: ({ children }: { readonly children: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
    Redirect: ({ href }: { readonly href: string }) =>
      React.createElement(Text, { testID: "auth-redirect" }, `Redirect to ${href}`),
  };
});

jest.mock(
  "@clerk/expo/native",
  () => {
    const React = jest.requireActual<typeof import("react")>("react");
    const { Text } = jest.requireActual<typeof import("react-native")>("react-native");

    return {
      AuthView: ({
        isDismissible,
        mode,
      }: {
        readonly isDismissible?: boolean;
        readonly mode?: "signIn" | "signUp" | "signInOrUp";
      }) =>
        React.createElement(
          Text,
          { testID: `clerk-auth-view-${mode ?? "signInOrUp"}` },
          `Clerk native auth ${mode ?? "signInOrUp"} ${
            isDismissible === false ? "required" : "dismissible"
          }`,
        ),
    };
  },
  { virtual: true },
);

describe("AuthSurfaces", () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({
      isLoaded: true,
      isSignedIn: false,
    });
  });

  it("renders Clerk native sign-in instead of the old placeholder outside local/test", async () => {
    const { getByTestId, queryByText } = await render(
      <ThemeProvider>
        <SignInScreen />
      </ThemeProvider>,
    );

    expect(getByTestId("clerk-auth-view-signInOrUp")).toBeTruthy();
    const authFrameStyle = StyleSheet.flatten(getByTestId("clerk-auth-frame").props["style"]) as {
      readonly backgroundColor?: string;
      readonly flex?: number;
    };
    expect(authFrameStyle.flex).toBe(1);
    expect(authFrameStyle.backgroundColor).toBe(lightMobileTheme.color.surface);
    expect(queryByText("Clerk Expo auth is active for this environment.")).toBeNull();
  });

  it("redirects signed-in Clerk users out of the sign-in route", async () => {
    mockUseAuth.mockReturnValue({
      isLoaded: true,
      isSignedIn: true,
    });

    const { getByText, queryByTestId } = await render(
      <ThemeProvider>
        <SignInScreen />
      </ThemeProvider>,
    );

    expect(getByText("Redirect to /(app)/home")).toBeTruthy();
    expect(queryByTestId("clerk-auth-view-signInOrUp")).toBeNull();
  });

  it("renders Clerk native sign-up instead of a custom local form outside local/test", async () => {
    const { getByTestId } = await render(
      <ThemeProvider>
        <SignUpScreen />
      </ThemeProvider>,
    );

    expect(getByTestId("clerk-auth-view-signUp")).toBeTruthy();
  });
});
