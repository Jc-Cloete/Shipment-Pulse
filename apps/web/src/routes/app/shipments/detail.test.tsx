// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import type { GenericId } from "convex/values";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ShipmentDetail } from "../../../convex/api.js";
import type { CustomerShipmentDetailProps } from "../../../features/shipments/CustomerShipmentDetail.js";
import { ShipmentDetailRoute } from "./detail.js";

const routeMocks = vi.hoisted(() => ({
  capturedDetail: undefined as CustomerShipmentDetailProps["detail"] | undefined,
  queryResult: undefined as ShipmentDetail | null | undefined,
  recordEvent: vi.fn(),
}));

vi.mock("convex/react", () => ({
  useMutation: () => vi.fn(),
  useQuery: () => routeMocks.queryResult,
}));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  useParams: () => ({ shipmentId: "shipment-seed" }),
}));

vi.mock("../../../features/shipments/index.js", () => ({
  CustomerShipmentDetail: (props: CustomerShipmentDetailProps) => {
    routeMocks.capturedDetail = props.detail;
    return <div data-testid="customer-shipment-detail" />;
  },
}));

vi.mock("../../../telemetry/web-telemetry.js", () => ({
  useWebTelemetry: () => ({ recordEvent: routeMocks.recordEvent }),
}));

afterEach(cleanup);

describe("ShipmentDetailRoute", () => {
  beforeEach(() => {
    routeMocks.capturedDetail = undefined;
    routeMocks.queryResult = undefined;
    routeMocks.recordEvent.mockClear();
  });

  it("lets seed-backed detail maps fetch the same provider geometry as the shipment preview", () => {
    routeMocks.queryResult = seedBackedShipmentDetail();

    render(<ShipmentDetailRoute />);

    expect(routeMocks.capturedDetail?.routePreview.map((checkpoint) => checkpoint.label)).toEqual([
      "George DC",
      "Wilderness Hub",
      "Sedgefield Toll",
      "Knysna Waterfront",
    ]);
    expect(routeMocks.capturedDetail?.routeGeometry).toBeUndefined();
  });
});

function seedBackedShipmentDetail(): ShipmentDetail {
  const createdAt = Date.UTC(2026, 0, 15, 8);
  const shipmentId = convexId<"shipments">("shipment-seed");
  const checkpoints: ShipmentDetail["checkpoints"] = [
    {
      _creationTime: createdAt,
      _id: convexId<"shipmentCheckpoints">("checkpoint-george"),
      coordinates: { latitude: -33.9648, longitude: 22.4617 },
      createdAt,
      label: "George DC",
      plannedTime: createdAt,
      sequence: 1,
      shipmentId,
      status: "completed",
      updatedAt: createdAt,
    },
    {
      _creationTime: createdAt,
      _id: convexId<"shipmentCheckpoints">("checkpoint-wilderness"),
      coordinates: { latitude: -33.9949, longitude: 22.5776 },
      createdAt,
      label: "Wilderness Hub",
      plannedTime: createdAt + 30 * 60 * 1000,
      sequence: 2,
      shipmentId,
      status: "pending",
      updatedAt: createdAt,
    },
    {
      _creationTime: createdAt,
      _id: convexId<"shipmentCheckpoints">("checkpoint-sedgefield"),
      coordinates: { latitude: -34.0142, longitude: 22.8067 },
      createdAt,
      label: "Sedgefield Toll",
      plannedTime: createdAt + 60 * 60 * 1000,
      sequence: 3,
      shipmentId,
      status: "pending",
      updatedAt: createdAt,
    },
    {
      _creationTime: createdAt,
      _id: convexId<"shipmentCheckpoints">("checkpoint-knysna"),
      coordinates: { latitude: -34.0351, longitude: 23.0471 },
      createdAt,
      label: "Knysna Waterfront",
      plannedTime: createdAt + 90 * 60 * 1000,
      sequence: 4,
      shipmentId,
      status: "pending",
      updatedAt: createdAt,
    },
  ];

  return {
    checkpoints,
    events: [],
    exceptions: [],
    proofOfDelivery: null,
    routeGeometry: {
      _creationTime: createdAt,
      _id: convexId<"shipmentRouteGeometries">("route-geometry-seed"),
      coordinates: checkpoints.map((checkpoint) => checkpoint.coordinates),
      createdAt,
      distanceMeters: 76_000,
      durationSeconds: 4_500,
      provider: "seed",
      shipmentId,
      updatedAt: createdAt,
    },
    shipment: {
      _creationTime: createdAt,
      _id: shipmentId,
      archived: false,
      createdAt,
      currentEta: createdAt + 2 * 60 * 60 * 1000,
      deliveryWindowEnd: createdAt + 3 * 60 * 60 * 1000,
      deliveryWindowStart: createdAt + 2 * 60 * 60 * 1000,
      destinationName: "Knysna Waterfront",
      laneLabel: "George DC to Knysna Waterfront",
      ownerOrganizationId: convexId<"organizations">("customer-org"),
      originName: "George DC",
      plannedPickupWindowEnd: createdAt + 30 * 60 * 1000,
      plannedPickupWindowStart: createdAt,
      priority: "expedited",
      referenceCode: "SP-DEMO-1002",
      riskLevel: "medium",
      riskReason: "Checkpoint is late",
      routeDistanceMeters: 76_000,
      routeDurationSeconds: 4_500,
      routeProvider: "seed",
      routeStatus: "established",
      status: "assigned",
      updatedAt: createdAt,
    },
  };
}

function convexId<TableName extends string>(value: string): GenericId<TableName> {
  return value as GenericId<TableName>;
}
