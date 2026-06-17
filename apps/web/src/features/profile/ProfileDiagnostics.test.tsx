// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { InternalUser, UserId } from "../../convex/api.js";
import { ProfileDiagnostics } from "./ProfileDiagnostics.js";

const internalUser = {
  _creationTime: 1,
  _id: "user_1" as UserId,
  createdAt: 1,
  displayName: "Riley Customer",
  email: "customer@example.test",
  externalAuthId: "test-customer",
  externalAuthProvider: "test",
  lastSeenAt: 2,
  updatedAt: 2,
} satisfies InternalUser;

afterEach(cleanup);

describe("ProfileDiagnostics", () => {
  it("renders safe account, internal user, environment, and build fields", () => {
    render(
      <Screen>
        <ProfileDiagnostics
          account={{
            displayName: "Riley Customer",
            email: "customer@example.test",
            provider: "test",
          }}
          buildInfo={{ builtAt: "local", commit: "local", version: "0.0.0" }}
          config={{ appEnv: "local", telemetryCollectorUrl: "http://127.0.0.1:4510" }}
          internalUser={internalUser}
        />
      </Screen>,
    );

    expect(screen.getByText("customer@example.test")).toBeInTheDocument();
    expect(screen.getByText("test-customer")).toBeInTheDocument();
    expect(screen.getAllByText("local").length).toBeGreaterThan(0);
    expect(screen.getByText("http://127.0.0.1:4510")).toBeInTheDocument();
  });
});
