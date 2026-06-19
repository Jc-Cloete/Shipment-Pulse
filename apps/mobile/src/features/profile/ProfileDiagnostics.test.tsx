import { render } from "@testing-library/react-native";
import { testIds } from "@starter/core";
import { MobileThemeProvider, darkMobileTheme } from "@starter/ui-mobile";
import { StyleSheet } from "react-native";
import type { UserId } from "../../convex/api";
import { ProfileDiagnostics } from "./ProfileDiagnostics";

describe("ProfileDiagnostics", () => {
  it("renders safe diagnostics fields only", async () => {
    const { getByTestId, getByText, queryByText } = await render(
      <MobileThemeProvider mode="dark">
        <ProfileDiagnostics
          account={{
            displayName: "Maya Driver",
            email: "driver@example.test",
            provider: "test",
          }}
          buildInfo={{ builtAt: "local", commit: "local", version: "0.0.0" }}
          config={{ appEnv: "local", telemetryCollectorUrl: "http://127.0.0.1:4510" }}
          internalUser={{
            _creationTime: 1,
            _id: "user-1" as UserId,
            createdAt: 1,
            externalAuthId: "test-driver",
            externalAuthProvider: "test",
            updatedAt: 1,
          }}
        />
      </MobileThemeProvider>,
    );
    const emailRowStyle = StyleSheet.flatten(
      getByText("Email: driver@example.test").props["style"],
    ) as { readonly color?: string | undefined };

    expect(getByTestId(testIds.profile.diagnosticsPanel)).toBeTruthy();
    expect(getByText("Email: driver@example.test")).toBeTruthy();
    expect(emailRowStyle).toMatchObject({ color: darkMobileTheme.color.textSecondary });
    expect(getByText("Trace viewer: http://127.0.0.1:4510")).toBeTruthy();
    expect(queryByText(/CLERK_SECRET_KEY/)).toBeNull();
  });
});
