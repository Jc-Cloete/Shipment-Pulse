// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ComponentGallery } from "./ComponentGallery.js";

vi.mock("@starter/ui-web/charts", () => ({
  ChartPanel: ({
    children,
    summary,
    title,
  }: {
    readonly children: ReactNode;
    readonly summary?: ReactNode;
    readonly title: string;
  }) => (
    <section aria-label={title}>
      <h2>{title}</h2>
      {summary === undefined ? null : <p>{summary}</p>}
      {children}
    </section>
  ),
  DoughnutChart: ({ label }: { readonly label: string }) => <div aria-label={label} role="img" />,
  Sparkline: ({ label }: { readonly label: string }) => <div aria-label={label} role="img" />,
  StackedBarChart: ({ label }: { readonly label: string }) => <div aria-label={label} role="img" />,
}));

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    className,
    params,
    to,
  }: {
    readonly children: ReactNode;
    readonly className?: string | undefined;
    readonly params?: Readonly<Record<string, string>> | undefined;
    readonly to: string;
  }) => {
    const href =
      params?.["shipmentId"] === undefined ? to : to.replace("$shipmentId", params["shipmentId"]);

    return (
      <a className={className} data-router-link="true" href={href}>
        {children}
      </a>
    );
  },
}));

afterEach(cleanup);

describe("ComponentGallery", () => {
  it("shows shell, navigation, and operational primitive examples", () => {
    render(
      <Screen>
        <ComponentGallery />
      </Screen>,
    );

    expect(screen.getByText("Shell and navigation")).toBeInTheDocument();
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Gallery navigation" })).toBeInTheDocument();
    expect(screen.getByText("Operations")).toBeInTheDocument();
    expect(screen.getByText("Forms and workflow actions")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "SP-1046" })).toBeInTheDocument();
    expect(screen.getByRole("definition", { name: "Equipment" })).toHaveTextContent("Reefer 40");
    expect(screen.getByRole("group", { name: "Next action" })).toHaveAccessibleDescription(
      "Temperature checkpoint 12 km away",
    );
    expect(screen.getByText("Workflow lists")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Gallery driver stop list" })).toHaveAttribute(
      "data-variant",
      "stopList",
    );
    expect(screen.getByRole("listitem", { name: /Temperature checkpoint/u })).toHaveAttribute(
      "aria-current",
      "step",
    );
    expect(screen.getByRole("list", { name: "Gallery checkpoint queue" })).toBeInTheDocument();
    expect(screen.getByLabelText("Shipment reference")).toHaveValue("SP-1046");
    expect(screen.getByLabelText(/Internal resolution note/)).toHaveAccessibleDescription(
      "Visible to operations only. 45 / 280",
    );
    expect(screen.getByLabelText("Assign driver")).toHaveValue("driver-maya");
    const galleryCustomerUpdateCheckbox = screen
      .getAllByRole("checkbox", { name: "Send customer update" })
      .find((checkbox) => checkbox.getAttribute("id") === "gallery-customer-update");

    if (galleryCustomerUpdateCheckbox === undefined) {
      throw new Error("Expected gallery customer update checkbox to render.");
    }

    expect(galleryCustomerUpdateCheckbox).toBeChecked();
    expect(screen.getByRole("group", { name: "Gallery workflow actions" })).toBeInTheDocument();
    expect(screen.getAllByText("Open exceptions").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("SP-1046 Temperature alert")).toBeInTheDocument();
    expect(screen.getByText("Route map primitives")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Gallery operations route map" })).toHaveAttribute(
      "data-state",
      "live",
    );
    expect(screen.getByRole("img", { name: "Maya driver, 12 km away" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    expect(screen.getByRole("list", { name: "Gallery route legend" })).toBeInTheDocument();
    expect(screen.getByText("Data, charts, and timelines")).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "Gallery exception queue" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Gallery audit waterfall" })).toBeInTheDocument();
    expect(screen.getAllByRole("region", { name: "SLA risk" }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("img", { name: "Gallery shipment throughput" })).toBeInTheDocument();
    expect(screen.getByText("Product compositions")).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "Customer shipments" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Operations board" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "SP-RISK" })).toBeInTheDocument();
  });
});
