// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CustomerShipmentPortal } from "./CustomerShipmentPortal.js";
import type { CustomerShipmentSummary } from "./shipment-types.js";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    className,
    params,
    to,
  }: {
    readonly children: ReactNode;
    readonly className?: string | undefined;
    readonly params?: Readonly<Record<string, string>> | undefined;
    readonly to: string;
  }) => {
    const href =
      params?.["shipmentId"] === undefined ? to : to.replace("$shipmentId", params["shipmentId"]);

    return (
      <a className={className} data-router-link="true" href={href}>
        {children}
      </a>
    );
  },
}));

afterEach(cleanup);

describe("CustomerShipmentPortal", () => {
  it("renders loading, empty, and error states", () => {
    const { rerender } = render(
      <Screen>
        <CustomerShipmentPortal
          onArchiveOrCancel={async () => {}}
          onCreate={async () => {}}
          shipments={[]}
          state="loading"
        />
      </Screen>,
    );

    expect(screen.getByRole("heading", { name: "Loading shipments" })).toBeInTheDocument();

    rerender(
      <Screen>
        <CustomerShipmentPortal
          onArchiveOrCancel={async () => {}}
          onCreate={async () => {}}
          shipments={[]}
          state="empty"
        />
      </Screen>,
    );
    expect(screen.getByRole("heading", { name: "No active shipments." })).toBeInTheDocument();

    rerender(
      <Screen>
        <CustomerShipmentPortal
          onArchiveOrCancel={async () => {}}
          onCreate={async () => {}}
          shipments={[]}
          state="error"
        />
      </Screen>,
    );
    expect(screen.getByRole("heading", { name: "Shipments unavailable" })).toBeInTheDocument();
  });

  it("filters by status and risk while keeping a highest-risk preview", () => {
    render(
      <Screen>
        <CustomerShipmentPortal
          onArchiveOrCancel={async () => {}}
          onCreate={async () => {}}
          shipments={portalShipments}
          state="ready"
        />
      </Screen>,
    );

    const filters = screen.getByRole("group", { name: "Shipment filters" });
    const statusSegments = within(filters).getByRole("group", { name: "Shipment status" });
    expect(within(statusSegments).getByRole("button", { name: "All statuses 4" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(statusSegments).getByRole("button", { name: "Delayed 1" })).toBeInTheDocument();
    expect(within(filters).getByRole("combobox", { name: "Risk filter" })).toBeInTheDocument();
    expect(screen.getByLabelText("Active shipments: 3")).toBeInTheDocument();
    expect(screen.getByLabelText("At risk shipments: 2")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Customer status distribution" })).toHaveTextContent(
      "4 visible shipments by current status.",
    );

    const shipmentList = screen.getByRole("table", { name: "Customer shipments" });
    expect(within(shipmentList).getByRole("link", { name: "SP-BOOKED" })).toBeInTheDocument();
    expect(within(shipmentList).queryByRole("link", { name: "SP-DELIVERED" })).toBeNull();
    const pagination = screen.getByRole("navigation", { name: "Customer shipments pagination" });
    expect(within(pagination).getByText("1-3 of 4")).toBeInTheDocument();
    fireEvent.click(within(pagination).getByRole("button", { name: "Next page" }));
    expect(within(shipmentList).getByRole("link", { name: "SP-DELIVERED" })).toBeInTheDocument();
    expect(within(shipmentList).queryByRole("link", { name: "SP-BOOKED" })).toBeNull();
    fireEvent.click(within(pagination).getByRole("button", { name: "Previous page" }));
    expect(within(shipmentList).getByRole("link", { name: "SP-BOOKED" })).toBeInTheDocument();
    expect(screen.getByText("Customs hold reported")).toBeInTheDocument();
    const preview = screen.getByRole("region", { name: "Shipment map preview" });
    expect(
      within(preview).getByRole("listitem", { name: "Durban Depot, Completed" }),
    ).toBeInTheDocument();
    expect(within(preview).getByTestId("shipments.map")).toHaveAttribute(
      "data-variant",
      "customerPreview",
    );
    expect(within(preview).getByRole("definition", { name: "Risk" })).toHaveTextContent("High");

    fireEvent.click(within(statusSegments).getByRole("button", { name: "Delayed 1" }));
    expect(within(shipmentList).getByRole("link", { name: "SP-DELAY" })).toBeInTheDocument();
    expect(within(shipmentList).queryByRole("link", { name: "SP-BOOKED" })).not.toBeInTheDocument();
    expect(screen.getByLabelText("Active shipments: 1")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Customer status distribution" })).toHaveTextContent(
      "1 visible shipment by current status.",
    );

    fireEvent.change(within(filters).getByRole("combobox", { name: "Risk filter" }), {
      target: { value: "medium" },
    });
    expect(within(shipmentList).getByRole("link", { name: "SP-DELAY" })).toBeInTheDocument();
  });

  it("uses client-side router links for shipment detail navigation", () => {
    render(
      <Screen>
        <CustomerShipmentPortal
          onArchiveOrCancel={async () => {}}
          onCreate={async () => {}}
          shipments={portalShipments}
          state="ready"
        />
      </Screen>,
    );

    const shipmentList = screen.getByRole("table", { name: "Customer shipments" });
    const detailLink = within(shipmentList).getByRole("link", { name: "SP-BOOKED" });

    expect(detailLink).toHaveAttribute("data-router-link", "true");
    expect(detailLink).toHaveAttribute("href", "/app/shipments/shipment-booked");
  });

  it("shows a distinct filtered-empty state when no shipments match filters", () => {
    render(
      <Screen>
        <CustomerShipmentPortal
          onArchiveOrCancel={async () => {}}
          onCreate={async () => {}}
          shipments={portalShipments}
          state="ready"
        />
      </Screen>,
    );

    const filters = screen.getByRole("group", { name: "Shipment filters" });
    fireEvent.change(within(filters).getByRole("combobox", { name: "Risk filter" }), {
      target: { value: "none" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Booked 1" }));

    expect(screen.getByRole("heading", { name: "No matching shipments" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "No route preview" })).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Customer shipments pagination" })).toBeNull();
  });

  it("opens the create shipment workflow from the page action", () => {
    render(
      <Screen>
        <CustomerShipmentPortal
          onArchiveOrCancel={async () => {}}
          onCreate={async () => {}}
          shipments={portalShipments}
          state="ready"
        />
      </Screen>,
    );

    expect(screen.queryByRole("region", { name: "Create shipment workflow" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Open create shipment form" }));
    expect(screen.getByRole("region", { name: "Create shipment workflow" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close create shipment form" }));
    expect(screen.queryByRole("region", { name: "Create shipment workflow" })).toBeNull();
  });

  it("updates the map preview when a customer selects a shipment", () => {
    render(
      <Screen>
        <CustomerShipmentPortal
          onArchiveOrCancel={async () => {}}
          onCreate={async () => {}}
          shipments={portalShipments}
          state="ready"
        />
      </Screen>,
    );

    expect(
      within(screen.getByRole("region", { name: "Shipment map preview" })).getByRole("listitem", {
        name: "Durban Depot, Completed",
      }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Preview SP-BOOKED" }));

    const preview = screen.getByRole("region", { name: "Shipment map preview" });
    expect(
      within(preview).getByRole("listitem", { name: "Cape Town Depot, Pending" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("row", { name: /SP-BOOKED/u })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("limits archive or cancel actions to safe pre-transit shipments", async () => {
    const archivedShipmentIds: string[] = [];

    render(
      <Screen>
        <CustomerShipmentPortal
          onArchiveOrCancel={(shipmentId) => {
            archivedShipmentIds.push(shipmentId);
            return Promise.resolve();
          }}
          onCreate={async () => {}}
          shipments={portalShipments}
          state="ready"
        />
      </Screen>,
    );

    expect(screen.getByRole("button", { name: "Archive or cancel SP-BOOKED" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Archive or cancel SP-DELAY" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Archive or cancel SP-EXCEPTION" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Archive or cancel SP-DELIVERED" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Archive or cancel SP-BOOKED" }));

    await waitFor(() => {
      expect(archivedShipmentIds).toEqual(["shipment-booked"]);
    });
  });
});

const portalShipments: readonly CustomerShipmentSummary[] = [
  {
    currentEta: Date.UTC(2026, 0, 15, 12),
    deliveryWindowEnd: Date.UTC(2026, 0, 15, 13),
    deliveryWindowStart: Date.UTC(2026, 0, 15, 10),
    destinationName: "Stellenbosch Store",
    id: "shipment-booked",
    laneLabel: "Cape Town to Stellenbosch",
    originName: "Cape Town Depot",
    priority: "standard",
    referenceCode: "SP-BOOKED",
    riskLevel: "low",
    riskReason: "Booked inside delivery window",
    routePreview: [
      {
        coordinates: { latitude: -33.9189, longitude: 18.4233 },
        label: "Cape Town Depot",
        status: "pending",
      },
      {
        coordinates: { latitude: -33.9321, longitude: 18.8602 },
        label: "Stellenbosch Store",
        status: "pending",
      },
    ],
    status: "booked",
  },
  {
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
  },
  {
    currentEta: Date.UTC(2026, 0, 16, 11),
    customerVisibleException: "Customs hold reported",
    deliveryWindowEnd: Date.UTC(2026, 0, 16, 11),
    deliveryWindowStart: Date.UTC(2026, 0, 16, 9),
    destinationName: "Richards Bay Receiver",
    exceptionMarkers: [{ latitude: -29.2, longitude: 31.01, label: "Customs hold" }],
    id: "shipment-exception",
    laneLabel: "Durban to Richards Bay",
    originName: "Durban Depot",
    priority: "critical",
    referenceCode: "SP-EXCEPTION",
    riskLevel: "high",
    riskReason: "Customs hold is open",
    routePreview: [
      {
        coordinates: { latitude: -29.8587, longitude: 31.0218 },
        label: "Durban Depot",
        status: "completed",
      },
      {
        coordinates: { latitude: -28.7807, longitude: 32.0383 },
        label: "Richards Bay Receiver",
        status: "missed",
      },
    ],
    status: "exception",
  },
  {
    currentEta: Date.UTC(2026, 0, 13, 11),
    deliveryWindowEnd: Date.UTC(2026, 0, 13, 12),
    deliveryWindowStart: Date.UTC(2026, 0, 13, 10),
    destinationName: "Port Elizabeth Receiver",
    id: "shipment-delivered",
    laneLabel: "Cape Town to Port Elizabeth",
    originName: "Cape Town Depot",
    priority: "standard",
    referenceCode: "SP-DELIVERED",
    riskLevel: "none",
    riskReason: "Delivered with proof of delivery",
    routePreview: [
      {
        coordinates: { latitude: -33.9189, longitude: 18.4233 },
        label: "Cape Town Depot",
        status: "completed",
      },
      {
        coordinates: { latitude: -33.9608, longitude: 25.6022 },
        label: "Port Elizabeth Receiver",
        status: "completed",
      },
    ],
    status: "delivered",
  },
];
