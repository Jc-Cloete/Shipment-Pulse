// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DocsRoute } from "./docs.js";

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
}));

afterEach(cleanup);

describe("DocsRoute", () => {
  it("renders a public case-study page with product proof and demo links", () => {
    render(
      <Screen>
        <DocsRoute />
      </Screen>,
    );

    expect(screen.getByRole("heading", { name: "Shipment Pulse", level: 1 })).toBeInTheDocument();
    expect(
      screen.getByText(/8-10 hour product pass on top of my own rapid-development baseline/u),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/The template was not part of the 8-10 hour product window/u),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "A small slice with real operational shape" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "The senior choice was scope, not volume" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "One shipment, four views, one source of truth" }),
    ).toBeInTheDocument();

    const screenshots = screen.getByRole("complementary", {
      name: "Shipment Pulse product screenshots",
    });
    expect(
      within(screenshots).getByRole("img", {
        name: /Customer shipment portal showing shipment metrics/u,
      }),
    ).toHaveAttribute("src", "/docs/screenshots/customer-portal-light.webp");
    expect(
      within(screenshots).getByRole("img", {
        name: /Admin operations board showing active shipment metrics/u,
      }),
    ).toHaveAttribute("src", "/docs/screenshots/operations-board-dark.webp");

    expect(
      screen.getByRole("heading", { name: "Visibility without internal noise" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "A control surface for triage" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Field updates close the loop" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "The backend is the source of truth" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Real data model" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "What I am not claiming" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Customer portal/u })).toHaveAttribute(
      "href",
      "/app/shipments",
    );
    expect(screen.getByRole("link", { name: /Operations board/u })).toHaveAttribute(
      "href",
      "/app/admin/operations",
    );
    expect(screen.getAllByRole("link", { name: /Demo sign-in|Open demo/u })).not.toHaveLength(0);
  });
});
