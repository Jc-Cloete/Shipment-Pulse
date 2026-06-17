// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { testIds } from "@starter/core";
import { Screen } from "@starter/ui-web";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AdminShipmentConsole } from "./AdminShipmentConsole.js";
import type { AdminDriverOption, AdminShipmentDetailView } from "./admin-operation-types.js";

afterEach(cleanup);

describe("AdminShipmentConsole", () => {
  it("renders route map, audit waterfall, risk breakdown, timeline rows, and action panels", () => {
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

    expect(screen.getByRole("heading", { name: "Admin shipment console" })).toBeInTheDocument();
    expect(screen.getByTestId(testIds.shipments.map)).toBeInTheDocument();
    expect(screen.getByText("Audit waterfall")).toBeInTheDocument();
    expect(screen.getByText("Risk breakdown")).toBeInTheDocument();
    expect(screen.getAllByText("Customer can see this update.")).toHaveLength(2);
    expect(
      screen.getAllByText("Ops note: hold at checkpoint until supervisor review."),
    ).toHaveLength(2);
    expect(screen.getByRole("heading", { name: "Assignment" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Resolve exception" })).toBeInTheDocument();
  });

  it("shows assignment pending and success states", () => {
    render(
      <Screen>
        <AdminShipmentConsole
          actionMessage="Assigned to Maya Driver."
          detail={shipmentDetail}
          driverOptions={driverOptions}
          onAcknowledgeException={async () => {}}
          onAddInternalNote={async () => {}}
          onAdjustEtaAndStatus={async () => {}}
          onAssignDriver={async () => {}}
          onBack={() => {}}
          onResolveException={async () => {}}
          pendingAction="assign"
          state="ready"
        />
      </Screen>,
    );

    expect(screen.getByRole("button", { name: "Assign driver" })).toBeDisabled();
    expect(screen.getByText("Assigned to Maya Driver.")).toBeInTheDocument();
  });

  it("submits assignment, acknowledgement, internal notes, and resolution payloads", async () => {
    const calls: string[] = [];

    render(
      <Screen>
        <AdminShipmentConsole
          detail={shipmentDetail}
          driverOptions={driverOptions}
          onAcknowledgeException={(exceptionId) => {
            calls.push(`ack:${exceptionId}`);
            return Promise.resolve();
          }}
          onAddInternalNote={(message) => {
            calls.push(`note:${message}`);
            return Promise.resolve();
          }}
          onAdjustEtaAndStatus={async () => {}}
          onAssignDriver={(driverUserId) => {
            calls.push(`assign:${driverUserId}`);
            return Promise.resolve();
          }}
          onBack={() => {}}
          onResolveException={(exceptionId, values) => {
            calls.push(
              `resolve:${exceptionId}:${values.internalNote}:${values.customerVisibleUpdate ?? ""}`,
            );
            return Promise.resolve();
          }}
          state="ready"
        />
      </Screen>,
    );

    fireEvent.change(screen.getByLabelText("Driver"), {
      target: { value: "driver-maya" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Assign driver" }));

    fireEvent.click(screen.getByRole("button", { name: "Acknowledge exception" }));

    fireEvent.change(screen.getByLabelText("Internal note"), {
      target: { value: "Escalated to supervisor." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add internal note" }));

    fireEvent.change(screen.getByLabelText("Resolution note"), {
      target: { value: "Vehicle replaced." },
    });
    fireEvent.click(screen.getByLabelText("Send customer update"));
    fireEvent.change(screen.getByLabelText("Customer-visible update"), {
      target: { value: "A replacement vehicle is on the way." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Resolve exception" }));

    await waitFor(() => {
      expect(calls).toEqual([
        "assign:driver-maya",
        "ack:exception-open",
        "note:Escalated to supervisor.",
        "resolve:exception-open:Vehicle replaced.:A replacement vehicle is on the way.",
      ]);
    });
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
    {
      createdAt: Date.UTC(2026, 0, 15, 8, 30),
      description: "Ops note: hold at checkpoint until supervisor review.",
      label: "Internal note",
      visibility: "internal",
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
};
