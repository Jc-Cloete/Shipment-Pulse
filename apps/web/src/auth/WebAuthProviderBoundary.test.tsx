// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RootLayout } from "../routes/root.js";
import { SignInRoute } from "../routes/sign-in.js";
import { WebAuthProvider } from "./WebAuthProvider.js";

const routeState = vi.hoisted(() => ({
  outlet: null as ReactNode,
  pathname: "/sign-in",
}));

vi.mock("@clerk/clerk-react", () => ({
  SignedIn: (): ReactNode => null,
  SignedOut: ({ children }: { readonly children: ReactNode }): ReactNode => children,
  SignIn: (): ReactNode => <div>Clerk sign in</div>,
  SignOutButton: ({ children }: { readonly children: ReactNode }): ReactNode => children,
}));

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    className,
    to,
  }: {
    readonly children: ReactNode;
    readonly className?: string | undefined;
    readonly to: string;
  }): ReactNode => (
    <a className={className} href={to}>
      {children}
    </a>
  ),
  Outlet: (): ReactNode => routeState.outlet,
  useLocation: () => ({ pathname: routeState.pathname }),
}));

vi.mock("../config/env.js", () => ({
  webConfig: {
    appEnv: "production",
    clerkPublishableKey: "pk_test_shipments",
    featureFlags: {
      demoMode: true,
    },
  },
}));

vi.mock("../theme/ThemeProvider.js", () => ({
  useTheme: () => ({
    mode: "system",
    resolvedMode: "dark",
    setMode: vi.fn(),
  }),
}));

vi.mock("./WebAuthProvider.js", () => ({
  WebAuthProvider: ({ children }: { readonly children: ReactNode }): ReactNode => (
    <div data-testid="web-auth-provider">{children}</div>
  ),
}));

afterEach(() => {
  cleanup();
  routeState.outlet = null;
  routeState.pathname = "/sign-in";
});

describe("WebAuthProvider boundary", () => {
  it("keeps Clerk ownership singular for public sign-in pages", async () => {
    routeState.outlet = <SignInRoute />;

    render(
      <WebAuthProvider>
        <RootLayout />
      </WebAuthProvider>,
    );

    expect(screen.getByText("Clerk sign in")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getAllByTestId("web-auth-provider")).toHaveLength(1);
    });
  });
});
