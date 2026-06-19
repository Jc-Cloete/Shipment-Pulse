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

    const onRetry = jest.fn();
    await loading.rerender(
      <DriverShipmentList
        onOpenShipment={onOpenShipment}
        onRetry={onRetry}
        shipments={[]}
        state="error"
      />,
    );
    await act(async () => {
      await fireEvent.press(loading.getByRole("button", { name: "Retry driver shipments" }));
    });
    expect(onRetry).toHaveBeenCalledTimes(1);

    await loading.rerender(
      <DriverShipmentList
        onOpenShipment={onOpenShipment}
        shipments={[driverShipment, highRiskShipment]}
        state="ready"
      />,
    );
    expect(loading.getByTestId(testIds.driver.todayList)).toBeTruthy();
    expect(loading.getByText("Today's driver work")).toBeTruthy();
    expect(loading.getByText("Assigned")).toBeTruthy();
    expect(loading.getByText("2")).toBeTruthy();
    expect(loading.getByText("At risk")).toBeTruthy();
    expect(loading.getAllByText("1").length).toBeGreaterThan(0);
    expect(loading.getByText("SP-DRIVER-1")).toBeTruthy();
    expect(loading.getAllByText("Next stop: Stellenbosch Store").length).toBeGreaterThan(0);
    expect(loading.getByRole("button", { name: "Open SP-DRIVER-1" })).toBeTruthy();
  });

  it("opens a shipment from today's assigned list", async () => {
    const onOpenShipment = jest.fn();
    const { getByTestId } = await render(
      <DriverShipmentList
        onOpenShipment={onOpenShipment}
        shipments={[driverShipment]}
        state="ready"
      />,
    );

    await act(async () => {
      await fireEvent.press(getByTestId(testIds.driver.openShipmentButton));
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

const highRiskShipment: DriverShipmentSummary = {
  currentEta: Date.UTC(2026, 0, 15, 16),
  id: "shipment-driver-2",
  laneLabel: "Cape Town Depot to Paarl DC",
  nextStopLabel: "Paarl DC",
  referenceCode: "SP-DRIVER-2",
  riskLevel: "high",
  status: "exception",
};
