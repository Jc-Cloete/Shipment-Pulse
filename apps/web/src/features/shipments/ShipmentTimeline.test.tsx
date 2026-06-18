// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ShipmentTimeline } from "./ShipmentTimeline.js";

afterEach(cleanup);

describe("ShipmentTimeline", () => {
  it("separates customer-visible and internal events", () => {
    render(
      <Screen>
        <ShipmentTimeline
          events={[
            {
              createdAt: 1_704_067_200_000,
              description: "Customer can see this checkpoint update.",
              label: "Checkpoint completed",
              visibility: "customer",
            },
            {
              createdAt: 1_704_067_300_000,
              description: "Dispatcher note stays internal.",
              label: "Internal note added",
              visibility: "internal",
            },
          ]}
        />
      </Screen>,
    );

    const customerSection = screen.getByRole("region", { name: "Customer-visible timeline" });
    const internalSection = screen.getByRole("region", { name: "Internal operations timeline" });
    const customerTimeline = screen.getByRole("list", { name: "Customer-visible timeline" });
    const internalTimeline = screen.getByRole("list", { name: "Internal operations timeline" });

    expect(within(customerSection).getByText("Checkpoint completed")).toBeInTheDocument();
    expect(within(customerSection).queryByText("Internal note added")).not.toBeInTheDocument();
    expect(within(internalSection).getByText("Internal note added")).toBeInTheDocument();
    expect(within(customerTimeline).getByRole("listitem", { name: /Checkpoint completed/u }));
    expect(within(internalTimeline).getByRole("listitem", { name: /Internal note added/u }));
  });
});
