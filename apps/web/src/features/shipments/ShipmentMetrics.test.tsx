// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShipmentMetrics } from "./ShipmentMetrics.js";

vi.mock("@starter/ui-web/charts", () => ({
  ChartPanel: ({
    children,
    legend,
    summary,
    title,
  }: {
    readonly children: ReactNode;
    readonly legend?: readonly { readonly label: string; readonly value?: string }[];
    readonly summary?: ReactNode;
    readonly title: string;
  }) => (
    <section aria-label={title}>
      <h3>{title}</h3>
      {summary === undefined ? null : <p>{summary}</p>}
      {children}
      {legend === undefined ? null : (
        <ul>
          {legend.map((item) => (
            <li key={`${item.label}-${item.value ?? ""}`}>
              {item.label}
              {item.value === undefined ? null : ` ${item.value}`}
            </li>
          ))}
        </ul>
      )}
    </section>
  ),
  DoughnutChart: ({ label }: { readonly label: string }) => <div aria-label={label} role="img" />,
}));

afterEach(cleanup);

describe("ShipmentMetrics", () => {
  it("renders summary counts and shared chart primitives", () => {
    render(
      <Screen>
        <ShipmentMetrics
          exceptionMix={[
            { count: 2, label: "Traffic", tone: "warning" },
            { count: 1, label: "Vehicle", tone: "danger" },
          ]}
          metrics={{
            activeCount: 8,
            atRiskCount: 3,
            deliveredThisWeekCount: 12,
            inTransitCount: 5,
            onTimeRate: 92,
          }}
          slaRisk={[
            { count: 3, label: "High", tone: "danger" },
            { count: 5, label: "Medium", tone: "warning" },
          ]}
          statusDistribution={[
            { count: 5, label: "In transit", tone: "info" },
            { count: 3, label: "Exception", tone: "danger" },
          ]}
        />
      </Screen>,
    );

    expect(screen.getByLabelText("Active: 8")).toBeInTheDocument();
    expect(screen.getByLabelText("In transit: 5")).toBeInTheDocument();
    expect(screen.getByLabelText("At risk: 3")).toBeInTheDocument();
    expect(screen.getByLabelText("Delivered this week: 12")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Status distribution" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Status distribution chart" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Exception mix" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Exception mix chart" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "On-time rate" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "On-time rate chart" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "SLA risk" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "SLA risk distribution chart" })).toBeInTheDocument();
    expect(screen.getByText("92% of visible shipments are currently on time.")).toBeInTheDocument();
  });
});
