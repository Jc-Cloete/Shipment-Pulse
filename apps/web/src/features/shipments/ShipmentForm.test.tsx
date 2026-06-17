// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import type { ShipmentCreateFormValues } from "@starter/domain";
import { Screen } from "@starter/ui-web";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ShipmentForm } from "./ShipmentForm.js";

afterEach(cleanup);

describe("ShipmentForm", () => {
  it("submits valid shipment values", async () => {
    const submissions: ShipmentCreateFormValues[] = [];

    render(
      <Screen>
        <ShipmentForm
          onSubmit={(values) => {
            submissions.push(values);
            return Promise.resolve();
          }}
          submitLabel="Create shipment"
        />
      </Screen>,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Origin" }), {
      target: { value: "Cape Town Depot" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Destination" }), {
      target: { value: "Stellenbosch Store" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Delivery window start" }), {
      target: { value: "2026-01-15T08:00:00.000Z" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Delivery window end" }), {
      target: { value: "2026-01-15T14:00:00.000Z" },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "Priority" }), {
      target: { value: "critical" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Contact reference" }), {
      target: { value: "NSR-PO-501" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create shipment" }));

    await waitFor(() => {
      expect(submissions).toEqual([
        {
          contactReference: "NSR-PO-501",
          deliveryWindowEnd: "2026-01-15T14:00:00.000Z",
          deliveryWindowStart: "2026-01-15T08:00:00.000Z",
          destinationName: "Stellenbosch Store",
          originName: "Cape Town Depot",
          priority: "critical",
        },
      ]);
    });
  });

  it("blocks invalid shipment values", async () => {
    const submissions: ShipmentCreateFormValues[] = [];

    render(
      <Screen>
        <ShipmentForm
          onSubmit={(values) => {
            submissions.push(values);
            return Promise.resolve();
          }}
          submitLabel="Create shipment"
        />
      </Screen>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Create shipment" }));

    await waitFor(() => {
      expect(submissions).toEqual([]);
    });
  });
});
