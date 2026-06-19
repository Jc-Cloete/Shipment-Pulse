import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import type { ReactNode } from "react";
import DriverShipmentDetailRoute, {
  driverActionSuccessMessageDismissMs,
} from "../../../app/(app)/driver/[shipmentId]";
import type { ShipmentCheckpointId, ShipmentDetail, ShipmentId } from "../../convex/api";
import type { DriverShipmentDetailProps } from "./DriverShipmentDetail";

const mockUseQuery = jest.fn<
  ShipmentDetail | null | undefined,
  [unknown, { shipmentId: ShipmentId }]
>();
const mockCompleteCheckpoint = jest.fn<Promise<unknown>, [unknown]>();
const mockReportException = jest.fn<Promise<unknown>, [unknown]>();
const mockSubmitProofOfDelivery = jest.fn<Promise<unknown>, [unknown]>();
const mockRecordEvent = jest.fn();
let mockShipmentId = "shipment-a" as ShipmentId;

jest.mock("../../convex/api", () => ({
  mobileApi: {
    shipments: {
      completeCheckpoint: "shipments.completeCheckpoint",
      driverGet: "shipments.driverGet",
      reportException: "shipments.reportException",
      submitProofOfDelivery: "shipments.submitProofOfDelivery",
    },
  },
}));

jest.mock("convex/react", () => ({
  useMutation: (functionReference: unknown) => {
    if (functionReference === "shipments.completeCheckpoint") {
      return mockCompleteCheckpoint;
    }
    if (functionReference === "shipments.reportException") {
      return mockReportException;
    }
    if (functionReference === "shipments.submitProofOfDelivery") {
      return mockSubmitProofOfDelivery;
    }
    throw new Error("Unexpected mobile mutation reference.");
  },
  useQuery: (functionReference: unknown, args: { shipmentId: ShipmentId }) =>
    mockUseQuery(functionReference, args),
}));

jest.mock("expo-router", () => ({
  useLocalSearchParams: () => ({ shipmentId: mockShipmentId }),
}));

jest.mock("../../telemetry/mobile-telemetry", () => ({
  useMobileTelemetry: () => ({ recordEvent: mockRecordEvent }),
}));

jest.mock("../../theme/ThemeProvider", () => ({
  useTheme: () => ({
    mode: "light",
    resolvedMode: "light",
    setMode: () => undefined,
  }),
}));

jest.mock("./DriverShipmentDetail", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const ReactNative = jest.requireActual<typeof import("react-native")>("react-native");

  const MockDriverShipmentDetail = ({
    actionMessage,
    detail,
    onCompleteCheckpoint,
    pendingAction,
    state,
  }: DriverShipmentDetailProps): ReactNode => {
    const nextCheckpoint = detail?.checkpoints.find(
      (checkpoint) => checkpoint.status !== "completed",
    );

    return React.createElement(
      ReactNative.View,
      null,
      React.createElement(ReactNative.Text, { key: "state" }, state),
      detail === null
        ? null
        : React.createElement(ReactNative.Text, { key: "reference" }, detail.referenceCode),
      actionMessage === undefined
        ? null
        : React.createElement(ReactNative.Text, { key: "message" }, actionMessage.text),
      pendingAction === undefined
        ? null
        : React.createElement(ReactNative.Text, { key: "pending" }, `Pending ${pendingAction}`),
      React.createElement(
        ReactNative.Pressable,
        {
          accessibilityLabel: "Complete checkpoint",
          accessibilityRole: "button",
          key: "complete",
          onPress: () => {
            if (nextCheckpoint !== undefined) {
              void onCompleteCheckpoint(nextCheckpoint.id);
            }
          },
        },
        React.createElement(ReactNative.Text, null, "Complete checkpoint"),
      ),
    );
  };

  return { DriverShipmentDetail: MockDriverShipmentDetail };
});

describe("DriverShipmentDetailRoute", () => {
  const shipmentA = shipmentDetailFixture({
    checkpointId: "checkpoint-a" as ShipmentCheckpointId,
    referenceCode: "SP-DRIVER-A",
    shipmentId: "shipment-a" as ShipmentId,
  });
  const shipmentB = shipmentDetailFixture({
    checkpointId: "checkpoint-b" as ShipmentCheckpointId,
    referenceCode: "SP-DRIVER-B",
    shipmentId: "shipment-b" as ShipmentId,
  });
  const shipmentsById = new Map<ShipmentId, ShipmentDetail>([
    [shipmentA.shipment._id, shipmentA],
    [shipmentB.shipment._id, shipmentB],
  ]);

  beforeEach(() => {
    jest.useRealTimers();
    mockShipmentId = shipmentA.shipment._id;
    mockUseQuery.mockImplementation((_functionReference, args) =>
      shipmentsById.get(args.shipmentId),
    );
    mockCompleteCheckpoint.mockResolvedValue(undefined);
    mockReportException.mockResolvedValue(undefined);
    mockSubmitProofOfDelivery.mockResolvedValue(undefined);
    mockRecordEvent.mockClear();
    mockCompleteCheckpoint.mockClear();
    mockReportException.mockClear();
    mockSubmitProofOfDelivery.mockClear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("does not carry checkpoint success feedback into another shipment route", async () => {
    const route = await render(<DriverShipmentDetailRoute />);

    await act(async () => {
      await fireEvent.press(route.getByRole("button", { name: "Complete checkpoint" }));
    });
    await waitFor(() => {
      expect(route.getByText("Checkpoint completed.")).toBeTruthy();
    });
    expect(mockCompleteCheckpoint).toHaveBeenCalledWith({
      checkpointId: shipmentA.checkpoints[0]?._id,
      shipmentId: shipmentA.shipment._id,
    });

    mockShipmentId = shipmentB.shipment._id;
    await route.rerender(<DriverShipmentDetailRoute />);

    expect(route.getByText("SP-DRIVER-B")).toBeTruthy();
    expect(route.queryByText("Checkpoint completed.")).toBeNull();
  });

  it("ignores checkpoint success feedback that resolves after leaving the shipment route", async () => {
    let resolveCheckpoint: (() => void) | undefined;
    mockCompleteCheckpoint.mockReturnValue(
      new Promise((resolve) => {
        resolveCheckpoint = () => {
          resolve(undefined);
        };
      }),
    );
    const route = await render(<DriverShipmentDetailRoute />);

    await act(async () => {
      await fireEvent.press(route.getByRole("button", { name: "Complete checkpoint" }));
    });
    await waitFor(() => {
      expect(mockCompleteCheckpoint).toHaveBeenCalledTimes(1);
    });

    mockShipmentId = shipmentB.shipment._id;
    await route.rerender(<DriverShipmentDetailRoute />);
    await act(async () => {
      resolveCheckpoint?.();
      await Promise.resolve();
    });

    expect(route.getByText("SP-DRIVER-B")).toBeTruthy();
    expect(route.queryByText("Checkpoint completed.")).toBeNull();
  });

  it("auto-dismisses successful checkpoint feedback on the active shipment", async () => {
    jest.useFakeTimers();
    const route = await render(<DriverShipmentDetailRoute />);

    await act(async () => {
      await fireEvent.press(route.getByRole("button", { name: "Complete checkpoint" }));
    });
    await waitFor(() => {
      expect(route.getByText("Checkpoint completed.")).toBeTruthy();
    });

    await act(async () => {
      jest.advanceTimersByTime(driverActionSuccessMessageDismissMs);
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(route.queryByText("Checkpoint completed.")).toBeNull();
    });
  });
});

function shipmentDetailFixture({
  checkpointId,
  referenceCode,
  shipmentId,
}: {
  readonly checkpointId: ShipmentCheckpointId;
  readonly referenceCode: string;
  readonly shipmentId: ShipmentId;
}): ShipmentDetail {
  const plannedTime = Date.UTC(2026, 0, 15, 12);

  return {
    checkpoints: [
      {
        _creationTime: 1,
        _id: checkpointId,
        coordinates: { latitude: -33.9189, longitude: 18.4233 },
        createdAt: plannedTime,
        label: "Camperdown Checkpoint",
        plannedTime,
        sequence: 1,
        shipmentId,
        status: "pending",
        updatedAt: plannedTime,
      },
    ],
    events: [],
    exceptions: [],
    proofOfDelivery: null,
    routeGeometry: null,
    shipment: {
      _creationTime: 1,
      _id: shipmentId,
      archived: false,
      createdAt: plannedTime,
      currentEta: plannedTime,
      deliveryWindowEnd: plannedTime + 60 * 60 * 1000,
      deliveryWindowStart: plannedTime,
      destinationName: "Durban Cold Store",
      laneLabel: "Pinetown Ramp to Durban Cold Store",
      originName: "Pinetown Ramp",
      ownerOrganizationId: "organization-demo" as ShipmentDetail["shipment"]["ownerOrganizationId"],
      plannedPickupWindowEnd: plannedTime,
      plannedPickupWindowStart: plannedTime - 60 * 60 * 1000,
      priority: "standard",
      referenceCode,
      riskLevel: "low",
      riskReason: "On track",
      status: "in_transit",
      updatedAt: plannedTime,
    },
  };
}
