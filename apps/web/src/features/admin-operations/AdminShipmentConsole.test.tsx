// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { testIds } from "@starter/core";
import { Screen } from "@starter/ui-web";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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

    expect(screen.getByRole("region", { name: "SP-1003" })).toBeInTheDocument();
    expect(screen.getByRole("definition", { name: "Risk" })).toHaveTextContent("High");
    expect(screen.getByRole("definition", { name: "Priority" })).toHaveTextContent("Critical");
    expect(screen.getByRole("region", { name: "Route map" })).toBeInTheDocument();
    expect(screen.getByTestId(testIds.shipments.map)).toBeInTheDocument();
    expect(
      within(screen.getByTestId(testIds.shipments.map)).getByRole("listitem", {
        name: "Vehicle issue before final delivery., Exception",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Admin audit waterfall" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Risk breakdown" })).toBeInTheDocument();
    expect(screen.getAllByText("Customer can see this update.")).toHaveLength(2);
    expect(
      screen.getAllByText("Ops note: hold at checkpoint until supervisor review."),
    ).toHaveLength(2);
    expect(screen.getByRole("region", { name: "Shipment assignment" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Assignment actions" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Assign driver" })).toBeEnabled();
    expect(screen.getByRole("group", { name: "Internal note actions" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "ETA status actions" })).toBeInTheDocument();
    expect(
      within(screen.getByRole("region", { name: "ETA and customer status" })).getByLabelText(
        "Status",
      ),
    ).toHaveValue("exception");
    expect(screen.getByRole("region", { name: "Resolve exception" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Resolve exception actions" })).toBeInTheDocument();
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

  it("hydrates form state when detail and drivers arrive after loading", async () => {
    const { rerender } = render(
      <Screen>
        <AdminShipmentConsole
          detail={null}
          driverOptions={[]}
          onAcknowledgeException={async () => {}}
          onAddInternalNote={async () => {}}
          onAdjustEtaAndStatus={async () => {}}
          onAssignDriver={async () => {}}
          onBack={() => {}}
          onResolveException={async () => {}}
          state="loading"
        />
      </Screen>,
    );

    rerender(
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

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Assign driver" })).toBeEnabled();
    });
    expect(screen.getByLabelText("Driver")).toHaveValue("driver-maya");
    const etaStatusPanel = screen.getByRole("region", { name: "ETA and customer status" });
    expect(within(etaStatusPanel).getByLabelText("Status")).toHaveValue("exception");
    expect(within(etaStatusPanel).getByLabelText("Current ETA")).toHaveValue(
      "2026-01-15T16:00:00.000Z",
    );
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

    fireEvent.change(screen.getByRole("textbox", { name: "Internal note" }), {
      target: { value: "Escalated to supervisor." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add internal note" }));

    fireEvent.change(screen.getByRole("textbox", { name: "Resolution note" }), {
      target: { value: "Vehicle replaced." },
    });
    fireEvent.click(screen.getByRole("checkbox", { name: "Send customer update" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Customer-visible update" }), {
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

  it("keeps the internal note until the save is confirmed", async () => {
    const { rerender } = render(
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

    const internalNoteInput = screen.getByRole("textbox", { name: "Internal note" });

    fireEvent.change(internalNoteInput, {
      target: { value: "Hold at checkpoint until supervisor clears release." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add internal note" }));

    expect(internalNoteInput).toHaveValue("Hold at checkpoint until supervisor clears release.");

    rerender(
      <Screen>
        <AdminShipmentConsole
          actionMessage="Internal note added."
          detail={shipmentDetail}
          driverOptions={driverOptions}
          onAcknowledgeException={async () => {}}
          onAddInternalNote={async () => {}}
          onAdjustEtaAndStatus={async () => {}}
          onAssignDriver={async () => {}}
          onBack={() => {}}
          onResolveException={async () => {}}
          internalNoteSaved
          state="ready"
        />
      </Screen>,
    );

    await waitFor(() => {
      expect(screen.getByRole("textbox", { name: "Internal note" })).toHaveValue("");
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
  updatedAt: Date.UTC(2026, 0, 15, 9),
};
