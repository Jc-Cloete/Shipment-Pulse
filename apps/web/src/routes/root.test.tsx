// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RootLayout } from "./root.js";

const clerkState = vi.hoisted(() => ({
  signedIn: false,
}));

vi.mock("@clerk/clerk-react", () => ({
  ClerkProvider: ({ children }: { readonly children: ReactNode }): ReactNode => children,
  SignedIn: ({ children }: { readonly children: ReactNode }): ReactNode =>
    clerkState.signedIn ? children : null,
  SignedOut: ({ children }: { readonly children: ReactNode }): ReactNode =>
    clerkState.signedIn ? null : children,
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
  Outlet: (): ReactNode => <div>Public route content</div>,
  useLocation: () => ({ pathname: "/sign-in" }),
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

afterEach(() => {
  cleanup();
  clerkState.signedIn = false;
});

describe("RootLayout", () => {
  it("hides protected links from unauthenticated public pages", () => {
    render(<RootLayout />);

    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("href", "/docs");
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/sign-in");
    expect(screen.queryByRole("link", { name: "Shipments" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Profile" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Sign out" })).toBeNull();
  });

  it("shows protected links and sign-out for authenticated public pages", async () => {
    clerkState.signedIn = true;

    render(<RootLayout />);

    expect(await screen.findByRole("link", { name: "Docs" })).toHaveAttribute("href", "/docs");
    expect(await screen.findByRole("link", { name: "Shipments" })).toHaveAttribute(
      "href",
      "/app/shipments",
    );
    expect(screen.getByRole("link", { name: "Profile" })).toHaveAttribute("href", "/app/profile");
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Sign in" })).toBeNull();
  });
});
