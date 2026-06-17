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
    expect(screen.getAllByText("Open exceptions")).toHaveLength(2);
    expect(screen.getByText("SP-1046 Temperature alert")).toBeInTheDocument();
    expect(screen.getByText("Data, charts, and timelines")).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "Gallery exception queue" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Gallery audit waterfall" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "SLA risk" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Gallery shipment throughput" })).toBeInTheDocument();
  });
});
