// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DemoAccessPanel } from "./DemoAccessPanel.js";

afterEach(cleanup);

describe("DemoAccessPanel", () => {
  it("offers obvious role selection for Shipment Pulse demo access", () => {
    const onSelectRoles = vi.fn();

    render(
      <Screen>
        <DemoAccessPanel
          currentRoles={["customer"]}
          isSaving={false}
          onSelectRoles={onSelectRoles}
        />
      </Screen>,
    );

    expect(
      screen.getByRole("heading", { name: "Choose your Shipment Pulse demo access" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Customer" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dispatcher" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Driver" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "All demo roles" }));

    expect(onSelectRoles).toHaveBeenCalledWith(["customer", "admin", "driver"]);
  });
});
