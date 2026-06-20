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
      screen.getByText(/8-10 hours of hands-on product work on top of a starter system/u),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/The template was not part of the 8-10 hour product window/u),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "A narrow logistics story, wired end to end." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "The starter system kept the build focused." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "One shipment record, different responsibilities.",
      }),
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

    expect(screen.getByRole("heading", { name: "A clean shipment view" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Triage where the work happens" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Field updates move real state" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "The record stays consistent" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "The data model is real" })).toBeInTheDocument();
    expect(screen.getByText("It showed clear areas for large improvements.")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "A working demo with real boundaries." }),
    ).toBeInTheDocument();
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
