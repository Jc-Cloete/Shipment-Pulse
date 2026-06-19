// @vitest-environment jsdom
import { cleanup, render, waitFor } from "@testing-library/react";
import type { ShipmentCreateFormValues } from "@starter/domain";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CustomerShipmentPortalProps } from "../../../features/shipments/CustomerShipmentPortal.js";
import { ShipmentsIndexRoute } from "./index.js";

const routeMocks = vi.hoisted(() => ({
  capturedPortalProps: undefined as CustomerShipmentPortalProps | undefined,
  mutationIndex: 0,
  mutations: [] as readonly ((args: unknown) => Promise<unknown>)[],
  navigate: vi.fn(),
  queryResult: { page: [] },
  recordEvent: vi.fn(),
}));

vi.mock("convex/react", () => ({
  useMutation: () => {
    const mutation = routeMocks.mutations[routeMocks.mutationIndex];
    routeMocks.mutationIndex += 1;

    return mutation ?? vi.fn();
  },
  useQuery: () => routeMocks.queryResult,
}));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => routeMocks.navigate,
}));

vi.mock("../../../features/shipments/index.js", () => ({
  CustomerShipmentPortal: (props: CustomerShipmentPortalProps) => {
    routeMocks.capturedPortalProps = props;
    return <div data-testid="customer-shipment-portal" />;
  },
}));

vi.mock("../../../telemetry/web-telemetry.js", () => ({
  useWebTelemetry: () => ({ recordEvent: routeMocks.recordEvent }),
}));

afterEach(cleanup);

describe("ShipmentsIndexRoute", () => {
  beforeEach(() => {
    routeMocks.capturedPortalProps = undefined;
    routeMocks.mutationIndex = 0;
    routeMocks.mutations = [];
    routeMocks.navigate.mockClear();
    routeMocks.recordEvent.mockClear();
  });

  it("rejects failed create submissions so the form does not reset as successful", async () => {
    const createShipment = vi.fn().mockRejectedValue(new Error("Create failed"));
    routeMocks.mutations = [createShipment, vi.fn()];

    render(<ShipmentsIndexRoute />);

    if (routeMocks.capturedPortalProps === undefined) {
      throw new Error("Expected customer shipment portal props");
    }

    await expect(routeMocks.capturedPortalProps.onCreate(validShipmentValues)).rejects.toThrow(
      "Create failed",
    );

    await waitFor(() => {
      expect(routeMocks.capturedPortalProps?.createError).toBe("Something went wrong.");
    });
    expect(routeMocks.navigate).not.toHaveBeenCalled();
  });
});

const validShipmentValues: ShipmentCreateFormValues = {
  contactReference: "NSR-PO-501",
  deliveryWindowEnd: new Date("2026-01-15T14:00:00.000Z").toISOString(),
  deliveryWindowStart: new Date("2026-01-15T08:00:00.000Z").toISOString(),
  destinationName: "Stellenbosch Store, Stellenbosch, South Africa",
  destinationPlace: {
    coordinates: { latitude: -33.9321, longitude: 18.8602 },
    label: "Stellenbosch Store, Stellenbosch, South Africa",
    provider: "photon",
    providerPlaceId: "N:456",
  },
  originName: "MyCiTi Bus Depot, Cape Town, South Africa",
  originPlace: {
    coordinates: { latitude: -33.9137193, longitude: 18.4193922 },
    label: "MyCiTi Bus Depot, Cape Town, South Africa",
    provider: "photon",
    providerPlaceId: "N:123",
  },
  priority: "critical",
  routePlan: {
    checkpoints: [
      {
        coordinates: { latitude: -33.9137193, longitude: 18.4193922 },
        label: "MyCiTi Bus Depot, Cape Town, South Africa",
      },
      { coordinates: { latitude: -33.9321, longitude: 18.8602 }, label: "Stellenbosch Store" },
    ],
    distanceMeters: 54_183.2,
    durationSeconds: 2_507.7,
    geometry: [
      { latitude: -33.9137193, longitude: 18.4193922 },
      { latitude: -33.9321, longitude: 18.8602 },
    ],
    provider: "osrm",
    status: "established",
  },
};
