// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccessDeniedRouteFallback, isAccessDeniedError } from "./AccessDeniedRouteFallback.js";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { readonly children: ReactNode; readonly to: string }) => (
    <a data-router-link="true" href={to}>
      {children}
    </a>
  ),
}));

afterEach(cleanup);

describe("AccessDeniedRouteFallback", () => {
  it("renders access denied with a go back action for role errors", () => {
    const onGoBack = vi.fn();

    render(
      <Screen>
        <AccessDeniedRouteFallback error={new Error("Admin access required")} onGoBack={onGoBack} />
      </Screen>,
    );

    expect(screen.getByRole("heading", { name: "Access denied" })).toBeInTheDocument();
    expect(
      screen.getByText("Your signed-in account does not have access to this Shipment Pulse route."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open shipments" })).toHaveAttribute(
      "href",
      "/app/shipments",
    );
    expect(screen.getByRole("link", { name: "Open shipments" })).toHaveAttribute(
      "data-router-link",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Go back" }));

    expect(onGoBack).toHaveBeenCalledTimes(1);
  });

  it("keeps unexpected route failures generic", () => {
    render(
      <Screen>
        <AccessDeniedRouteFallback error={new Error("Trace detail failed")} onGoBack={vi.fn()} />
      </Screen>,
    );

    expect(screen.getByRole("heading", { name: "Route unavailable" })).toBeInTheDocument();
    expect(screen.getByText("Trace detail failed")).toBeInTheDocument();
  });
});

describe("isAccessDeniedError", () => {
  it("classifies known Convex auth and membership failures", () => {
    expect(isAccessDeniedError(new Error("Auth required"))).toBe(true);
    expect(isAccessDeniedError(new Error("customer access required"))).toBe(true);
    expect(isAccessDeniedError(new Error("Shipment not assigned to driver"))).toBe(true);
    expect(isAccessDeniedError(new Error("Shipment not found"))).toBe(false);
  });
});
