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
      screen.getByText(/The timed work was the Shipment Pulse product layer/u),
    ).toBeInTheDocument();
    expect(screen.getByText(/personal rapid-development template/u)).toBeInTheDocument();

    const workflow = screen.getByRole("complementary", { name: "Shipment Pulse workflow" });
    expect(
      within(workflow).getByRole("heading", { name: "Shipment visibility" }),
    ).toBeInTheDocument();
    expect(
      within(workflow).getByRole("heading", { name: "Operations control" }),
    ).toBeInTheDocument();
    expect(within(workflow).getByRole("heading", { name: "Field workflow" })).toBeInTheDocument();
    expect(
      within(workflow).getByRole("heading", { name: "Operational proof" }),
    ).toBeInTheDocument();

    expect(screen.getByRole("heading", { name: "Real backend state" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Role boundaries" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Known limits" })).toBeInTheDocument();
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
