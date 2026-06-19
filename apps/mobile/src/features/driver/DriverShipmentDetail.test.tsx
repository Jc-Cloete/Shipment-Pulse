import { act, fireEvent, render } from "@testing-library/react-native";
import { testIds } from "@starter/core";
import type { ComponentProps } from "react";
import { DriverShipmentDetail } from "./DriverShipmentDetail";
import type {
  DriverShipmentDetailView,
  IssueReportValues,
  ProofOfDeliveryValues,
} from "./driver-types";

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
    expect(detail.getByLabelText("Driver route legend")).toBeTruthy();
    expect(detail.getByLabelText("Cape Town Depot, Completed")).toBeTruthy();
    expect(
      detail.getByLabelText("Stellenbosch Store, Current").props["accessibilityState"],
    ).toMatchObject({
      selected: true,
    });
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
      id: "checkpoint-1",
      label: "Cape Town Depot",
      plannedTime: Date.UTC(2026, 0, 15, 8),
      status: "completed",
    },
    {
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
  status: "in_transit",
};
