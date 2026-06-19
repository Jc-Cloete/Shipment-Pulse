import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { testIds } from "@starter/core";
import type { ComponentProps } from "react";
import { StyleSheet, type ViewStyle } from "react-native";
import { DriverShipmentDetail } from "./DriverShipmentDetail";
import type {
  DriverShipmentDetailView,
  IssueReportValues,
  ProofOfDeliveryValues,
} from "./driver-types";

jest.mock("../../config/mobile-env", () => ({
  mobileConfig: {
    mapProvider: {
      kind: "maplibre",
      styleUrls: {
        dark: "https://maps.example.invalid/dark.json",
        light: "https://maps.example.invalid/light.json",
      },
    },
    routeGeometryProvider: {
      baseUrl: "https://routes.example.invalid/route/v1/driving",
      kind: "osrm",
    },
  },
}));

jest.mock("../../theme/ThemeProvider", () => ({
  useTheme: () => ({
    mode: "light",
    resolvedMode: "light",
    setMode: () => undefined,
  }),
}));

describe("DriverShipmentDetail", () => {
  it("renders loading, empty, error, and current next-action states", async () => {
    const props = defaultProps();
    const detail = await render(<DriverShipmentDetail {...props} detail={null} state="loading" />);
    expect(detail.getByText("Loading shipment")).toBeTruthy();

    await detail.rerender(<DriverShipmentDetail {...props} detail={null} state="empty" />);
    expect(detail.getByText("Shipment not found")).toBeTruthy();

    await detail.rerender(<DriverShipmentDetail {...props} detail={null} state="error" />);
    expect(detail.getByText("Shipment unavailable")).toBeTruthy();

    await detail.rerender(
      <DriverShipmentDetail {...props} detail={shipmentDetail} state="ready" />,
    );
    expect(detail.getByLabelText("SP-DRIVER-1")).toBeTruthy();
    expect(detail.getByLabelText("Driver shipment metadata")).toBeTruthy();
    expect(detail.getByLabelText("Driver route strip")).toBeTruthy();
    expect(detail.getByLabelText("Mobile route controls")).toBeTruthy();
    expect(detail.getByLabelText("Driver route map")).toBeTruthy();
    expect(detail.getByLabelText("Driver route legend")).toBeTruthy();
    expect(detail.getByLabelText("Cape Town Depot, Completed")).toBeTruthy();
    expect(
      detail.getByLabelText("Stellenbosch Store, Current").props["accessibilityState"],
    ).toMatchObject({
      selected: true,
    });
    expect(detail.getByText("Road route")).toBeTruthy();
    expect(detail.getByText(/4\.2 km/u)).toBeTruthy();
    expect(detail.getByText(/OSRM/u)).toBeTruthy();
    const mapSurfaceStyle = StyleSheet.flatten(
      detail.getByTestId("driver-shipment-map-surface").props["style"],
    ) as ViewStyle;
    expect(mapSurfaceStyle.height).toBe(240);
    expect(detail.getByLabelText(/Next action, Complete Stellenbosch Store/u)).toBeTruthy();
    expect(detail.getByLabelText("Driver stop list")).toBeTruthy();
    expect(
      detail.getByLabelText(/Stellenbosch Store, ETA .* Current, Pending/u).props[
        "accessibilityState"
      ],
    ).toMatchObject({
      selected: true,
    });
  });

  it("reports native map touch activity so the parent page can stop fighting map gestures", async () => {
    const onRouteMapTouchActiveChange = jest.fn();
    const detail = await render(
      <DriverShipmentDetail
        {...defaultProps({ onRouteMapTouchActiveChange })}
        detail={shipmentDetail}
        state="ready"
      />,
    );
    const mapSurface = detail.getByTestId("driver-shipment-map-surface");

    await act(async () => {
      await fireEvent(mapSurface, "touchStart");
      await fireEvent(mapSurface, "touchEnd");
      await fireEvent(mapSurface, "touchStart");
      await fireEvent(mapSurface, "touchCancel");
    });

    expect(onRouteMapTouchActiveChange).toHaveBeenNthCalledWith(1, true);
    expect(onRouteMapTouchActiveChange).toHaveBeenNthCalledWith(2, false);
    expect(onRouteMapTouchActiveChange).toHaveBeenNthCalledWith(3, true);
    expect(onRouteMapTouchActiveChange).toHaveBeenNthCalledWith(4, false);
  });

  it("submits checkpoint completion and shows pending/success states", async () => {
    const onCompleteCheckpoint = jest.fn<Promise<void>, [string]>().mockResolvedValue(undefined);
    const props = defaultProps({ onCompleteCheckpoint });
    const { getByTestId, getByText, rerender } = await render(
      <DriverShipmentDetail {...props} detail={shipmentDetail} state="ready" />,
    );

    await act(async () => {
      await fireEvent.press(getByTestId(testIds.driver.completeCheckpointButton));
    });

    expect(onCompleteCheckpoint).toHaveBeenCalledWith("checkpoint-2");

    await rerender(
      <DriverShipmentDetail
        {...props}
        actionMessage={{ source: "checkpoint", text: "Checkpoint completed.", tone: "success" }}
        detail={shipmentDetail}
        pendingAction="checkpoint"
        state="ready"
      />,
    );
    expect(
      getByTestId(testIds.driver.completeCheckpointButton).props["accessibilityState"],
    ).toMatchObject({ busy: true });
    expect(getByText("Checkpoint completed.")).toBeTruthy();
    expect(getByText("Checkpoint completed.").props["accessibilityRole"]).toBeUndefined();

    await rerender(
      <DriverShipmentDetail
        {...props}
        actionMessage={{
          source: "checkpoint",
          text: "Shipment is no longer assigned.",
          tone: "danger",
        }}
        detail={shipmentDetail}
        state="ready"
      />,
    );
    expect(getByText("Shipment is no longer assigned.").props["accessibilityRole"]).toBe("alert");
  });

  it("fetches full road geometry instead of drawing sparse seeded route segments", async () => {
    const previousFetch = globalThis.fetch;
    const fetchResponse = {
      json: jest.fn().mockResolvedValue({
        routes: [
          {
            distance: 8800,
            duration: 1560,
            geometry: {
              coordinates: [
                [18.4233, -33.9189],
                [18.455, -33.918],
                [18.59, -33.91],
                [18.74, -33.926],
                [18.8602, -33.9321],
              ],
            },
          },
        ],
      }),
      ok: true,
    } as unknown as Response;
    const fetchMock = jest
      .fn<Promise<Response>, Parameters<typeof fetch>>()
      .mockResolvedValue(fetchResponse);
    globalThis.fetch = fetchMock;

    try {
      const seededDetail: DriverShipmentDetailView = {
        ...shipmentDetail,
        routeDistanceMeters: 92000,
        routeDurationSeconds: 5700,
        routeGeometry: shipmentDetail.checkpoints.map((checkpoint) => checkpoint.coordinates),
        routeProvider: "seed",
      };
      const detail = await render(
        <DriverShipmentDetail {...defaultProps()} detail={seededDetail} state="ready" />,
      );

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledTimes(1);
      });
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("overview=full&geometries=geojson&steps=false"),
        expect.anything(),
      );
      await waitFor(() => {
        expect(detail.getByText(/8\.8 km/u)).toBeTruthy();
      });
      expect(detail.getByText(/26 min/u)).toBeTruthy();
      expect(detail.getByText(/OSRM/u)).toBeTruthy();
    } finally {
      globalThis.fetch = previousFetch;
    }
  });

  it("validates and submits issue reports with safe note text", async () => {
    const reportedIssues: IssueReportValues[] = [];
    const props = defaultProps({
      onReportIssue: (values) => {
        reportedIssues.push(values);
        return Promise.resolve();
      },
    });
    const { getByLabelText, getByTestId, getByText } = await render(
      <DriverShipmentDetail {...props} detail={shipmentDetail} state="ready" />,
    );

    await act(async () => {
      await fireEvent.press(getByTestId(testIds.driver.reportIssueButton));
    });
    expect(getByText("Issue note must be at least 8 characters.")).toBeTruthy();

    await act(async () => {
      await fireEvent.changeText(getByLabelText("Issue note"), "Traffic delay near N2 checkpoint.");
    });
    await act(async () => {
      await fireEvent.press(getByTestId(testIds.driver.reportIssueButton));
    });

    expect(reportedIssues).toEqual([
      {
        description: "Traffic delay near N2 checkpoint.",
        kind: "traffic_delay",
        severity: "medium",
      },
    ]);
    expect(getByLabelText("Traffic delay").props["accessibilityState"]).toMatchObject({
      selected: true,
    });
  });

  it("validates and submits proof of delivery recipient details", async () => {
    const submittedProofs: ProofOfDeliveryValues[] = [];
    const props = defaultProps({
      onSubmitProofOfDelivery: (values) => {
        submittedProofs.push(values);
        return Promise.resolve();
      },
    });
    const { getByLabelText, getByTestId, getByText } = await render(
      <DriverShipmentDetail {...props} detail={shipmentDetail} state="ready" />,
    );

    await act(async () => {
      await fireEvent.press(getByLabelText("Submit proof"));
    });
    expect(getByText("Recipient is required.")).toBeTruthy();

    await act(async () => {
      await fireEvent.changeText(getByTestId(testIds.driver.podRecipientInput), "Jordan Receiver");
    });
    await act(async () => {
      await fireEvent.press(getByLabelText("Submit proof"));
    });

    expect(submittedProofs).toEqual([
      {
        confirmationType: "signature_on_file",
        recipientName: "Jordan Receiver",
      },
    ]);
    expect(getByLabelText("Recipient name")).toBeTruthy();
    expect(getByLabelText("Signature on file").props["accessibilityState"]).toMatchObject({
      selected: true,
    });
  });
});

function defaultProps(
  overrides: Partial<ComponentProps<typeof DriverShipmentDetail>> = {},
): ComponentProps<typeof DriverShipmentDetail> {
  return {
    detail: shipmentDetail,
    onCompleteCheckpoint: jest.fn<Promise<void>, [string]>().mockResolvedValue(undefined),
    onReportIssue: jest.fn<Promise<void>, [IssueReportValues]>().mockResolvedValue(undefined),
    onSubmitProofOfDelivery: jest
      .fn<Promise<void>, [ProofOfDeliveryValues]>()
      .mockResolvedValue(undefined),
    state: "ready",
    ...overrides,
  };
}

const shipmentDetail: DriverShipmentDetailView = {
  checkpoints: [
    {
      coordinates: { latitude: -33.9189, longitude: 18.4233 },
      id: "checkpoint-1",
      label: "Cape Town Depot",
      plannedTime: Date.UTC(2026, 0, 15, 8),
      status: "completed",
    },
    {
      coordinates: { latitude: -33.9321, longitude: 18.8602 },
      id: "checkpoint-2",
      label: "Stellenbosch Store",
      plannedTime: Date.UTC(2026, 0, 15, 12),
      status: "pending",
    },
  ],
  currentEta: Date.UTC(2026, 0, 15, 12),
  destinationName: "Stellenbosch Store",
  id: "shipment-driver-1",
  laneLabel: "Cape Town Depot to Stellenbosch Store",
  originName: "Cape Town Depot",
  referenceCode: "SP-DRIVER-1",
  riskLevel: "low",
  routeDistanceMeters: 4200,
  routeDurationSeconds: 1440,
  routeGeometry: [
    { latitude: -33.9189, longitude: 18.4233 },
    { latitude: -33.922, longitude: 18.55 },
    { latitude: -33.928, longitude: 18.73 },
    { latitude: -33.9321, longitude: 18.8602 },
  ],
  routeProvider: "osrm",
  routeStatus: "established",
  status: "in_transit",
};
