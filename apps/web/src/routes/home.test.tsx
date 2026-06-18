// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeRoute } from "./home.js";

vi.mock("@tanstack/react-router", () => ({
  Navigate: ({ to }: { readonly to: string }): ReactNode => (
    <div data-testid="redirect-target">{to}</div>
  ),
}));

afterEach(cleanup);

describe("HomeRoute", () => {
  it("sends unauthenticated public entry traffic to sign in", () => {
    render(<HomeRoute />);

    expect(screen.getByTestId("redirect-target")).toHaveTextContent("/sign-in");
  });
});
