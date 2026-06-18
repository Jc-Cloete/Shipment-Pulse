// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { testIds } from "@starter/core";
import { Screen } from "@starter/ui-web";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CustomerShipmentDetail } from "./CustomerShipmentDetail.js";
import type { CustomerShipmentDetailView } from "./shipment-types.js";

afterEach(cleanup);

describe("CustomerShipmentDetail", () => {
  it("renders loading, empty, and error states", () => {
    const { rerender } = render(
      <Screen>
        <CustomerShipmentDetail
          detail={null}
          onArchiveOrCancel={async () => {}}
          onBack={() => {}}
          state="loading"
        />
      </Screen>,
    );

    expect(screen.getByRole("heading", { name: "Loading shipment" })).toBeInTheDocument();

    rerender(
      <Screen>
        <CustomerShipmentDetail
          detail={null}
          onArchiveOrCancel={async () => {}}
          onBack={() => {}}
          state="empty"
        />
      </Screen>,
    );
    expect(screen.getByRole("heading", { name: "Shipment not found" })).toBeInTheDocument();

    rerender(
      <Screen>
        <CustomerShipmentDetail
          detail={null}
          onArchiveOrCancel={async () => {}}
          onBack={() => {}}
          state="error"
        />
      </Screen>,
    );
    expect(screen.getByRole("heading", { name: "Shipment unavailable" })).toBeInTheDocument();
  });

  it("renders customer-safe route, ETA, risk, delayed exception, and timeline details", () => {
    render(
      <Screen>
        <CustomerShipmentDetail
          detail={delayedDetail}
          onArchiveOrCancel={async () => {}}
          onBack={() => {}}
          state="ready"
        />
      </Screen>,
    );

    const hero = screen.getByRole("region", { name: "Shipment SP-DELAY" });
    expect(within(hero).getByRole("heading", { name: "Shipment SP-DELAY" })).toBeInTheDocument();
    expect(within(hero).getByText("Delayed", { selector: "span" })).toBeInTheDocument();
    expect(within(hero).getByText("Risk Medium")).toBeInTheDocument();
    const summary = screen.getByLabelText("Customer shipment summary");
    expect(within(summary).getByRole("definition", { name: "Current ETA" })).toBeInTheDocument();
    expect(within(summary).getByRole("definition", { name: "Risk" })).toHaveTextContent("Medium");
    expect(screen.getByTestId(testIds.shipments.map)).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Route map" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Delivery window" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Customer-visible exception" })).toHaveTextContent(
      "Traffic delay shared with customer",
    );
    expect(screen.getByRole("list", { name: "Customer-visible timeline" })).toBeInTheDocument();
    expect(screen.getByText("Driver left the depot.")).toBeInTheDocument();
    expect(screen.queryByText("Ops note: dispatch is monitoring driver handoff.")).toBeNull();
  });

  it("renders delivered proof of delivery without archive or cancel actions", () => {
    render(
      <Screen>
        <CustomerShipmentDetail
          detail={deliveredDetail}
          onArchiveOrCancel={async () => {}}
          onBack={() => {}}
          state="ready"
        />
      </Screen>,
    );

    const proofOfDelivery = screen.getByRole("region", { name: "Proof of delivery" });
    expect(
      within(proofOfDelivery).getByRole("definition", { name: "Recipient" }),
    ).toHaveTextContent("Jordan Naidoo");
    expect(
      within(proofOfDelivery).getByRole("definition", { name: "Confirmation" }),
    ).toHaveTextContent("Signature on file");
    expect(screen.queryByRole("button", { name: "Archive or cancel shipment" })).toBeNull();
  });

  it("allows archive or cancel only before transit", async () => {
    const archivedShipmentIds: string[] = [];

    render(
      <Screen>
        <CustomerShipmentDetail
          detail={{ ...delayedDetail, status: "booked" }}
          onArchiveOrCancel={(shipmentId) => {
            archivedShipmentIds.push(shipmentId);
            return Promise.resolve();
          }}
          onBack={() => {}}
          state="ready"
        />
      </Screen>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Archive or cancel shipment" }));

    await waitFor(() => {
      expect(archivedShipmentIds).toEqual(["shipment-delay"]);
    });
  });
});

const delayedDetail: CustomerShipmentDetailView = {
  currentEta: Date.UTC(2026, 0, 15, 15),
  customerVisibleException: "Traffic delay shared with customer",
  deliveryWindowEnd: Date.UTC(2026, 0, 15, 13),
  deliveryWindowStart: Date.UTC(2026, 0, 15, 10),
  destinationName: "Sandton Receiver",
  exceptionMarkers: [{ latitude: -26.13, longitude: 28.03, label: "Traffic delay" }],
  id: "shipment-delay",
  laneLabel: "Johannesburg to Sandton",
  originName: "Johannesburg Depot",
  priority: "expedited",
  proofOfDelivery: null,
  referenceCode: "SP-DELAY",
  riskLevel: "medium",
  riskReason: "ETA is outside the committed window",
  routePreview: [
    {
      coordinates: { latitude: -26.2041, longitude: 28.0473 },
      label: "Johannesburg Depot",
      status: "completed",
    },
    {
      coordinates: { latitude: -26.1076, longitude: 28.0567 },
      label: "Sandton Receiver",
      status: "pending",
    },
  ],
  status: "delayed",
  timelineEvents: [
    {
      createdAt: Date.UTC(2026, 0, 15, 8),
      description: "Driver left the depot.",
      label: "Picked up",
      visibility: "customer",
    },
    {
      createdAt: Date.UTC(2026, 0, 15, 8, 15),
      description: "Ops note: dispatch is monitoring driver handoff.",
      label: "Internal handoff",
      visibility: "internal",
    },
  ],
};

const deliveredDetail: CustomerShipmentDetailView = {
  ...delayedDetail,
  currentEta: Date.UTC(2026, 0, 13, 11),
  customerVisibleException: undefined,
  deliveryWindowEnd: Date.UTC(2026, 0, 13, 12),
  deliveryWindowStart: Date.UTC(2026, 0, 13, 10),
  id: "shipment-delivered",
  proofOfDelivery: {
    confirmationType: "signature_on_file",
    receivedAt: Date.UTC(2026, 0, 13, 11, 20),
    recipientName: "Jordan Naidoo",
  },
  referenceCode: "SP-DELIVERED",
  riskLevel: "none",
  riskReason: "Delivered with proof of delivery",
  status: "delivered",
};
