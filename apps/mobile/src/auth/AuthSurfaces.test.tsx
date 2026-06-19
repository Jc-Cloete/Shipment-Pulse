import { render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { SignInScreen, SignUpScreen } from "./AuthSurfaces";
import { ThemeProvider } from "../theme/ThemeProvider";

jest.mock("../config/mobile-env", () => ({
  mobileConfig: {
    appEnv: "staging",
  },
}));

jest.mock("expo-router", () => {
  const React = jest.requireActual<typeof import("react")>("react");

  return {
    Link: ({ children }: { readonly children: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
    Redirect: ({ href }: { readonly href: string }) =>
      React.createElement(React.Fragment, null, `Redirect to ${href}`),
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
  it("renders Clerk native sign-in instead of the old placeholder outside local/test", async () => {
    const { getByTestId, queryByText } = await render(
      <ThemeProvider>
        <SignInScreen />
      </ThemeProvider>,
    );

    expect(getByTestId("clerk-auth-view-signIn")).toBeTruthy();
    const authFrameStyle = StyleSheet.flatten(getByTestId("clerk-auth-frame").props["style"]) as {
      readonly height?: number;
    };
    expect(authFrameStyle.height).toBeGreaterThan(0);
    expect(queryByText("Clerk Expo auth is active for this environment.")).toBeNull();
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
