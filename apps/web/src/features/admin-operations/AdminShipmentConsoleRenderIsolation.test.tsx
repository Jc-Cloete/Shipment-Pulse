// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminShipmentConsole } from "./AdminShipmentConsole.js";
import type { AdminDriverOption, AdminShipmentDetailView } from "./admin-operation-types.js";

const shipmentMapRender = vi.hoisted(() => vi.fn());

vi.mock("../shipments/index.js", async () => {
  const actual =
    await vi.importActual<typeof import("../shipments/index.js")>("../shipments/index.js");

  return {
    ...actual,
    ShipmentMap: () => {
      shipmentMapRender();
      return <div data-testid="render-isolation.shipment-map" />;
    },
  };
});

afterEach(() => {
  cleanup();
  shipmentMapRender.mockClear();
});

describe("AdminShipmentConsole render isolation", () => {
  it("does not re-render the shipment map when typing operational notes", () => {
    render(
      <Screen>
        <AdminShipmentConsole
          detail={shipmentDetail}
          driverOptions={driverOptions}
          onAcknowledgeException={async () => {}}
          onAddInternalNote={async () => {}}
          onAdjustEtaAndStatus={async () => {}}
          onAssignDriver={async () => {}}
          onBack={() => {}}
          onResolveException={async () => {}}
          state="ready"
        />
      </Screen>,
    );

    expect(screen.getByTestId("render-isolation.shipment-map")).toBeInTheDocument();
    expect(shipmentMapRender).toHaveBeenCalledTimes(1);

    fireEvent.change(screen.getByRole("textbox", { name: "Internal note" }), {
      target: { value: "A" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Internal note" }), {
      target: { value: "AB" },
    });

    expect(shipmentMapRender).toHaveBeenCalledTimes(1);
  });
});

const driverOptions: readonly AdminDriverOption[] = [
  {
    displayName: "Maya Driver",
    userId: "driver-maya",
  },
];

const shipmentDetail: AdminShipmentDetailView = {
  assignedDriverUserId: undefined,
  currentEta: Date.UTC(2026, 0, 15, 16),
  destinationName: "Stellenbosch Store",
  events: [
    {
      createdAt: Date.UTC(2026, 0, 15, 8),
      description: "Customer can see this update.",
      label: "Customer update",
      visibility: "customer",
    },
  ],
  exceptions: [
    {
      createdAt: Date.UTC(2026, 0, 15, 8, 45),
      description: "Vehicle issue before final delivery.",
      id: "exception-open",
      kind: "vehicle_issue",
      referenceCode: "SP-1003",
      riskLevel: "high",
      severity: "high",
      shipmentId: "shipment-1003",
      status: "open",
    },
  ],
  id: "shipment-1003",
  laneLabel: "Cape Town Depot to Stellenbosch Store",
  originName: "Cape Town Depot",
  priority: "critical",
  referenceCode: "SP-1003",
  riskLevel: "high",
  riskReason: "High severity exception is open",
  routePreview: [
    {
      coordinates: { latitude: -33.9189, longitude: 18.4233 },
      label: "Cape Town Depot",
      status: "completed",
    },
    {
      coordinates: { latitude: -33.9321, longitude: 18.8602 },
      label: "Stellenbosch Store",
      status: "pending",
    },
  ],
  status: "exception",
  updatedAt: Date.UTC(2026, 0, 15, 9),
};
