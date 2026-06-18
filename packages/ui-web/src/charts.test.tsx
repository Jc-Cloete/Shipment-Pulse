// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Screen } from "./index.js";
import {
  ChartPanel,
  ChartTooltipContent,
  DoughnutChart,
  Sparkline,
  StackedBarChart,
} from "./charts.js";

vi.mock("recharts", () => {
  function MockChart({ children }: { readonly children?: ReactNode }): ReactNode {
    return <div data-testid="mock-chart">{children}</div>;
  }

  function MockLeaf(): ReactNode {
    return <span data-testid="mock-chart-leaf" />;
  }

  return {
    Bar: MockLeaf,
    BarChart: MockChart,
    CartesianGrid: MockLeaf,
    Cell: MockLeaf,
    Line: MockLeaf,
    LineChart: MockChart,
    Pie: MockChart,
    PieChart: MockChart,
    ResponsiveContainer: MockChart,
    Tooltip: MockLeaf,
    XAxis: MockLeaf,
    YAxis: MockLeaf,
  };
});

afterEach(() => {
  cleanup();
});

describe("web chart primitives", () => {
  it("renders chart panels with legends and accessible summaries", () => {
    render(
      <Screen mode="dark">
        <ChartPanel
          legend={[
            { label: "High", tone: "danger", value: "8" },
            { label: "Medium", tone: "warning", value: "6" },
          ]}
          summary="14 shipments are currently at SLA risk."
          title="SLA risk"
          variant="standard"
        >
          <DoughnutChart
            centerLabel="At risk"
            centerValue="14"
            label="SLA risk distribution"
            segments={[
              { id: "high", label: "High", tone: "danger", value: 8 },
              { id: "medium", label: "Medium", tone: "warning", value: 6 },
            ]}
          />
        </ChartPanel>
      </Screen>,
    );

    expect(screen.getByRole("region", { name: "SLA risk" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "SLA risk distribution" })).toBeInTheDocument();
    expect(screen.getByText("14 shipments are currently at SLA risk.")).toBeInTheDocument();
    expect(screen.getByText("High")).toBeInTheDocument();
    expect(screen.getByText("Medium")).toBeInTheDocument();
  });

  it("renders stacked bars and sparklines without leaking chart-library implementation details", () => {
    render(
      <Screen mode="dark">
        <ChartPanel title="Throughput" variant="wide">
          <StackedBarChart
            bars={[
              { delivered: 18, exceptions: 2, label: "08:00", scanned: 24 },
              { delivered: 21, exceptions: 4, label: "12:00", scanned: 30 },
            ]}
            label="Shipment throughput"
            series={[
              { id: "scanned", label: "Scanned", tone: "primary" },
              { id: "delivered", label: "Delivered", tone: "success" },
              { id: "exceptions", label: "Exceptions", tone: "danger" },
            ]}
          />
          <Sparkline label="Throughput trend" points={[18, 24, 21, 30, 28]} tone="success" />
        </ChartPanel>
      </Screen>,
    );

    expect(screen.getByRole("img", { name: "Shipment throughput" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Throughput trend" })).toBeInTheDocument();
    expect(screen.getByText("Scanned")).toBeInTheDocument();
    expect(screen.getByText("Delivered")).toBeInTheDocument();
    expect(screen.getByText("Exceptions")).toBeInTheDocument();
  });

  it("renders chart tooltip overlays with accessible themed content", () => {
    render(
      <Screen mode="dark">
        <ChartTooltipContent
          active
          label="Gallery throughput"
          payload={[
            { color: "#0b7cff", name: "Scanned", value: 30 },
            { color: "#22c55e", name: "Delivered", value: 24 },
          ]}
        />
      </Screen>,
    );

    expect(screen.getByRole("tooltip", { name: "Gallery throughput" })).toBeInTheDocument();
    expect(screen.getByText("Scanned")).toBeInTheDocument();
    expect(screen.getByText("30")).toBeInTheDocument();
    expect(screen.getByText("Delivered")).toBeInTheDocument();
    expect(screen.getByText("24")).toBeInTheDocument();
  });
});
