import { render } from "@testing-library/react-native";
import { testIds } from "@starter/core";
import type { UserId } from "../../convex/api";
import { ProfileDiagnostics } from "./ProfileDiagnostics";

describe("ProfileDiagnostics", () => {
  it("renders safe diagnostics fields only", async () => {
    const { getByTestId, getByText, queryByText } = await render(
      <ProfileDiagnostics
        account={{
          displayName: "Test User A",
          email: "test-user-a@example.test",
          provider: "test",
        }}
        buildInfo={{ builtAt: "local", commit: "local", version: "0.0.0" }}
        config={{ appEnv: "local", telemetryCollectorUrl: "http://127.0.0.1:4510" }}
        internalUser={{
          _creationTime: 1,
          _id: "user-1" as UserId,
          createdAt: 1,
          externalAuthId: "test-user-a",
          externalAuthProvider: "test",
          updatedAt: 1,
        }}
      />,
    );

    expect(getByTestId(testIds.profile.diagnosticsPanel)).toBeTruthy();
    expect(getByText("Email: test-user-a@example.test")).toBeTruthy();
    expect(getByText("Trace viewer: http://127.0.0.1:4510")).toBeTruthy();
    expect(queryByText(/CLERK_SECRET_KEY/)).toBeNull();
  });
});
