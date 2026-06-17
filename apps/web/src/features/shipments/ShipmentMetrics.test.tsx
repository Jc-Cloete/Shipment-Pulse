// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ShipmentMetrics } from "./ShipmentMetrics.js";

afterEach(cleanup);

describe("ShipmentMetrics", () => {
  it("renders summary counts and deterministic CSS chart sections", () => {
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
    expect(screen.getByText("Status distribution")).toBeInTheDocument();
    expect(screen.getByText("Exception mix")).toBeInTheDocument();
    expect(screen.getByText("On-time rate")).toBeInTheDocument();
    expect(screen.getByText("SLA risk")).toBeInTheDocument();
    expect(screen.getByLabelText("92% on-time")).toBeInTheDocument();
  });
});
