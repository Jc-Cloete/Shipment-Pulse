// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { testIds } from "@starter/core";
import { Screen } from "@starter/ui-web";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminOperationsBoard } from "./AdminOperationsBoard.js";
import { ExceptionQueue } from "./ExceptionQueue.js";
import type { AdminDriverOption, AdminOperationsView } from "./admin-operation-types.js";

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
  StackedBarChart: ({
    label,
    series,
  }: {
    readonly label: string;
    readonly series: readonly { readonly label: string }[];
  }) => (
    <div aria-label={label} role="img">
      {series.map((item) => (
        <span key={item.label}>{item.label}</span>
      ))}
    </div>
  ),
  Sparkline: ({ label }: { readonly label: string }) => <div aria-label={label} role="img" />,
}));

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

describe("AdminOperationsBoard", () => {
  it("orders exceptions by severity, SLA risk, and age", () => {
    render(
      <Screen>
        <ExceptionQueue exceptions={operationsView.exceptions} />
      </Screen>,
    );

    const queue = screen.getByRole("table", { name: "Open exceptions" });
    const queueRows = within(queue).getAllByRole("row").slice(1);

    expect(queueRows.map((row) => within(row).getByRole("link").textContent)).toEqual([
      "SP-RISK",
      "SP-HIGH-NEW",
      "SP-MEDIUM",
      "SP-LOW",
    ]);
    const [firstQueueRow] = queueRows;

    if (firstQueueRow === undefined) {
      throw new Error("Expected at least one exception row.");
    }

    expect(within(firstQueueRow).getByRole("link")).toHaveAttribute("data-router-link", "true");
    expect(within(firstQueueRow).getAllByText("High")).toHaveLength(2);
    expect(within(firstQueueRow).getByText("Vehicle issue")).toBeInTheDocument();
  });

  it("renders operations metrics, driver workload, queue, and control-tower map", () => {
    render(
      <Screen>
        <AdminOperationsBoard
          driverOptions={driverOptions}
          onAssignShipment={() => Promise.resolve()}
          operations={operationsView}
          state="ready"
        />
      </Screen>,
    );

    expect(screen.getByRole("heading", { name: "Operations board" })).toBeInTheDocument();
    expect(screen.getByText("Active shipments")).toBeInTheDocument();
    expect(screen.getByText("SLA risk")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "SLA risk distribution chart" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Driver assignment" })).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "Assignable shipments" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Control-tower map" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Driver workload" })).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "Driver workload" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Maya Driver capacity" })).toHaveAttribute(
      "aria-valuenow",
      "3",
    );
    expect(screen.getByRole("region", { name: "Recently updated" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Recently updated shipments" })).toBeInTheDocument();
    expect(
      screen.getByLabelText(/SP-RISK Exception George DC to Knysna Waterfront/u),
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Throughput" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Shipment throughput" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Throughput trend" })).toBeInTheDocument();
    expect(screen.getByText("Scanned")).toBeInTheDocument();
    expect(screen.getByText("Delivered")).toBeInTheDocument();
    expect(screen.getByText("Exceptions")).toBeInTheDocument();
    expect(screen.getByTestId(testIds.shipments.map)).toHaveAttribute(
      "data-variant",
      "operationsOverview",
    );
    expect(
      within(screen.getByTestId(testIds.shipments.map)).getByRole("listitem", {
        name: "Older high severity issue, Exception",
      }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "SP-RISK" })).toHaveLength(2);
  });

  it("assigns selected shipments to the selected driver", () => {
    const assignments: { readonly driverUserId: string; readonly shipmentId: string }[] = [];

    render(
      <Screen>
        <AdminOperationsBoard
          driverOptions={driverOptions}
          onAssignShipment={(shipmentId, driverUserId) => {
            assignments.push({ driverUserId, shipmentId });
            return Promise.resolve();
          }}
          operations={operationsView}
          state="ready"
        />
      </Screen>,
    );

    const assignment = screen.getByRole("region", { name: "Driver assignment" });
    fireEvent.change(within(assignment).getByRole("combobox", { name: "Driver" }), {
      target: { value: "driver-maya" },
    });
    fireEvent.click(within(assignment).getByRole("button", { name: "Assign SP-NEW" }));

    expect(assignments).toEqual([{ driverUserId: "driver-maya", shipmentId: "shipment-new" }]);
  });

  it("selects the first driver option when operations data arrives after initial render", async () => {
    const assignments: { readonly driverUserId: string; readonly shipmentId: string }[] = [];
    const { rerender } = render(
      <Screen>
        <AdminOperationsBoard
          driverOptions={[]}
          onAssignShipment={(shipmentId, driverUserId) => {
            assignments.push({ driverUserId, shipmentId });
            return Promise.resolve();
          }}
          operations={operationsView}
          state="ready"
        />
      </Screen>,
    );

    const assignment = screen.getByRole("region", { name: "Driver assignment" });
    expect(within(assignment).getByRole("button", { name: "Assign SP-NEW" })).toBeDisabled();

    rerender(
      <Screen>
        <AdminOperationsBoard
          driverOptions={driverOptions}
          onAssignShipment={(shipmentId, driverUserId) => {
            assignments.push({ driverUserId, shipmentId });
            return Promise.resolve();
          }}
          operations={operationsView}
          state="ready"
        />
      </Screen>,
    );

    await waitFor(() => {
      expect(within(assignment).getByRole("button", { name: "Assign SP-NEW" })).toBeEnabled();
    });
    fireEvent.click(within(assignment).getByRole("button", { name: "Assign SP-NEW" }));

    expect(assignments).toEqual([{ driverUserId: "driver-maya", shipmentId: "shipment-new" }]);
  });

  it("blocks customer users from seeing admin operations", () => {
    render(
      <Screen>
        <AdminOperationsBoard
          driverOptions={[]}
          onAssignShipment={async () => {}}
          operations={operationsView}
          state="forbidden"
        />
      </Screen>,
    );

    expect(screen.getByRole("heading", { name: "Admin access required" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Operations board" })).toBeNull();
  });
});

const driverOptions: readonly AdminDriverOption[] = [
  {
    displayName: "Maya Driver",
    userId: "driver-maya",
  },
];

const operationsView: AdminOperationsView = {
  driverWorkload: [
    {
      activeShipmentCount: 3,
      displayName: "Maya Driver",
      userId: "driver-maya",
    },
  ],
  exceptions: [
    {
      createdAt: Date.UTC(2026, 0, 15, 9),
      description: "Low severity update",
      id: "exception-low",
      kind: "traffic_delay",
      referenceCode: "SP-LOW",
      riskLevel: "low",
      severity: "low",
      shipmentId: "shipment-low",
      status: "open",
    },
    {
      createdAt: Date.UTC(2026, 0, 15, 7),
      description: "Older high severity issue",
      id: "exception-high-old",
      kind: "vehicle_issue",
      referenceCode: "SP-RISK",
      riskLevel: "high",
      severity: "high",
      shipmentId: "shipment-risk",
      status: "open",
    },
    {
      createdAt: Date.UTC(2026, 0, 15, 8),
      description: "Newer high severity issue",
      id: "exception-high-new",
      kind: "temperature_alert",
      referenceCode: "SP-HIGH-NEW",
      riskLevel: "high",
      severity: "high",
      shipmentId: "shipment-high-new",
      status: "open",
    },
    {
      createdAt: Date.UTC(2026, 0, 15, 6),
      description: "Medium severity issue",
      id: "exception-medium",
      kind: "address_issue",
      referenceCode: "SP-MEDIUM",
      riskLevel: "medium",
      severity: "medium",
      shipmentId: "shipment-medium",
      status: "acknowledged",
    },
  ],
  shipments: [
    {
      assignedDriverUserId: undefined,
      currentEta: Date.UTC(2026, 0, 15, 12),
      destinationName: "Stellenbosch Store",
      id: "shipment-new",
      laneLabel: "Cape Town Depot to Stellenbosch Store",
      originName: "Cape Town Depot",
      referenceCode: "SP-NEW",
      riskLevel: "low",
      riskReason: "Ready for assignment",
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
      updatedAt: Date.UTC(2026, 0, 15, 9),
    },
    {
      assignedDriverUserId: "driver-maya",
      currentEta: Date.UTC(2026, 0, 15, 15),
      destinationName: "Knysna Waterfront",
      id: "shipment-risk",
      laneLabel: "George DC to Knysna Waterfront",
      originName: "George DC",
      referenceCode: "SP-RISK",
      riskLevel: "high",
      riskReason: "High severity exception is open",
      routePreview: [
        {
          coordinates: { latitude: -33.9648, longitude: 22.4617 },
          label: "George DC",
          status: "completed",
        },
        {
          coordinates: { latitude: -34.0351, longitude: 23.0471 },
          label: "Knysna Waterfront",
          status: "missed",
        },
      ],
      status: "exception",
      updatedAt: Date.UTC(2026, 0, 15, 10),
    },
  ],
};
