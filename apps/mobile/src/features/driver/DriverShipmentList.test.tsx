import { act, fireEvent, render } from "@testing-library/react-native";
import { testIds } from "@starter/core";
import { DriverShipmentList } from "./DriverShipmentList";
import type { DriverShipmentSummary } from "./driver-types";

describe("DriverShipmentList", () => {
  it("renders loading, empty, error, and populated states", async () => {
    const onOpenShipment = jest.fn();
    const loading = await render(
      <DriverShipmentList onOpenShipment={onOpenShipment} shipments={[]} state="loading" />,
    );
    expect(loading.getByText("Loading driver shipments")).toBeTruthy();

    await loading.rerender(
      <DriverShipmentList onOpenShipment={onOpenShipment} shipments={[]} state="empty" />,
    );
    expect(loading.getByText("No assigned shipments")).toBeTruthy();

    await loading.rerender(
      <DriverShipmentList onOpenShipment={onOpenShipment} shipments={[]} state="error" />,
    );
    expect(loading.getByText("Driver shipments unavailable")).toBeTruthy();

    await loading.rerender(
      <DriverShipmentList
        onOpenShipment={onOpenShipment}
        shipments={[driverShipment]}
        state="ready"
      />,
    );
    expect(loading.getByTestId(testIds.driver.todayList)).toBeTruthy();
    expect(loading.getByText("SP-DRIVER-1")).toBeTruthy();
    expect(loading.getByText("Next: Stellenbosch Store")).toBeTruthy();
  });

  it("opens a shipment from today's assigned list", async () => {
    const onOpenShipment = jest.fn();
    const { getByText } = await render(
      <DriverShipmentList
        onOpenShipment={onOpenShipment}
        shipments={[driverShipment]}
        state="ready"
      />,
    );

    await act(async () => {
      await fireEvent.press(getByText("SP-DRIVER-1"));
    });

    expect(onOpenShipment).toHaveBeenCalledWith("shipment-driver-1");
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
