// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SignInSurface, SignUpSurface } from "./AuthSurfaces.js";

const clerkProps = vi.hoisted(() => ({
  signIn: [] as readonly unknown[],
  signUp: [] as readonly unknown[],
}));

vi.mock("@clerk/clerk-react", () => ({
  SignIn: (props: Record<string, unknown>): ReactNode => {
    clerkProps.signIn = [props];
    return <div>Clerk sign in</div>;
  },
  SignUp: (props: Record<string, unknown>): ReactNode => {
    clerkProps.signUp = [props];
    return <div>Clerk sign up</div>;
  },
}));

vi.mock("../config/env.js", () => ({
  webConfig: {
    appEnv: "production",
    featureFlags: {
      demoMode: true,
    },
  },
}));

afterEach(() => {
  cleanup();
  clerkProps.signIn = [];
  clerkProps.signUp = [];
});

describe("AuthSurfaces", () => {
  it("presents sign-in as the demo start path and sends successful auth to operations", () => {
    render(<SignInSurface />);

    expect(
      screen.getByRole("heading", { name: "Start the Shipment Pulse demo" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Sign in or create an account, then explore the operations board."),
    ).toBeInTheDocument();
    expect(screen.getByText("Clerk sign in")).toBeInTheDocument();
    expect(clerkProps.signIn).toEqual([
      expect.objectContaining({
        fallbackRedirectUrl: "/app/admin/operations",
        forceRedirectUrl: "/app/admin/operations",
        path: "/sign-in",
        routing: "path",
        signUpFallbackRedirectUrl: "/app/admin/operations",
        signUpForceRedirectUrl: "/app/admin/operations",
        signUpUrl: "/sign-up",
      }),
    ]);
  });

  it("keeps explicit sign-up available and returns new users to operations", () => {
    render(<SignUpSurface />);

    expect(screen.getByText("Clerk sign up")).toBeInTheDocument();
    expect(clerkProps.signUp).toEqual([
      expect.objectContaining({
        fallbackRedirectUrl: "/app/admin/operations",
        forceRedirectUrl: "/app/admin/operations",
        path: "/sign-up",
        routing: "path",
        signInFallbackRedirectUrl: "/app/admin/operations",
        signInForceRedirectUrl: "/app/admin/operations",
        signInUrl: "/sign-in",
      }),
    ]);
  });
});
