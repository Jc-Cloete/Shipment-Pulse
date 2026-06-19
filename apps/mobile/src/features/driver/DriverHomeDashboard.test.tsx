import { act, fireEvent, render } from "@testing-library/react-native";
import { testIds } from "@starter/core";
import { DriverHomeDashboard } from "./DriverHomeDashboard";
import type { DriverShipmentSummary } from "./driver-types";

describe("DriverHomeDashboard", () => {
  it("renders the driver command surface and opens driver work", async () => {
    const onOpenDriverWork = jest.fn();
    const { getByRole, getByTestId, getByText } = await render(
      <DriverHomeDashboard
        onOpenDriverWork={onOpenDriverWork}
        shipments={[driverShipment]}
        state="ready"
      />,
    );

    expect(getByTestId(testIds.driver.homeDashboard)).toBeTruthy();
    expect(getByText("Shipment Pulse Driver")).toBeTruthy();
    expect(getByText("Next stop: Stellenbosch Store")).toBeTruthy();
    expect(getByText("Assigned")).toBeTruthy();

    await act(async () => {
      await fireEvent.press(getByRole("button", { name: "Open driver work" }));
    });

    expect(onOpenDriverWork).toHaveBeenCalledTimes(1);
  });
});

const driverShipment: DriverShipmentSummary = {
  currentEta: Date.UTC(2026, 0, 15, 12),
  id: "shipment-driver-1",
  laneLabel: "Cape Town Depot to Stellenbosch Store",
  nextStopLabel: "Stellenbosch Store",
  referenceCode: "SP-DRIVER-1",
  riskLevel: "low",
  status: "in_transit",
};
