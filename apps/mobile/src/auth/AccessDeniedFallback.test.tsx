import { fireEvent, render } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { ThemeProvider } from "../theme/ThemeProvider";

jest.mock("expo-router", () => ({
  useRouter: () => ({
    back: jest.fn(),
    canGoBack: () => false,
    replace: jest.fn(),
  }),
}));

import {
  AccessDeniedFallback,
  MobileRouteErrorBoundary,
  isMobileAccessDeniedError,
} from "./AccessDeniedFallback";

describe("AccessDeniedFallback", () => {
  it("renders access denied for known authorization errors and lets the user go back", async () => {
    const onGoBack = jest.fn();
    const onOpenDriver = jest.fn();
    const { getByText, queryByText } = await render(
      <ThemeProvider>
        <AccessDeniedFallback
          error={new Error("Driver access required")}
          onGoBack={onGoBack}
          onOpenDriver={onOpenDriver}
        />
      </ThemeProvider>,
    );

    expect(getByText("Access denied")).toBeTruthy();
    expect(
      getByText("Your signed-in account does not have access to this Shipment Pulse mobile route."),
    ).toBeTruthy();
    expect(queryByText("Driver access required")).toBeNull();

    await fireEvent.press(getByText("Go back"));
    expect(onGoBack).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByText("Open driver work"));
    expect(onOpenDriver).toHaveBeenCalledTimes(1);
  });

  it("keeps unrelated route errors generic", async () => {
    const { getByText } = await render(
      <ThemeProvider>
        <AccessDeniedFallback
          error={new Error("Shipment not found")}
          onGoBack={jest.fn()}
          onOpenDriver={jest.fn()}
        />
      </ThemeProvider>,
    );

    expect(getByText("Route unavailable")).toBeTruthy();
    expect(getByText("Shipment not found")).toBeTruthy();
  });

  it("classifies auth and membership errors only", () => {
    expect(isMobileAccessDeniedError(new Error("Auth required"))).toBe(true);
    expect(isMobileAccessDeniedError(new Error("Customer access required"))).toBe(true);
    expect(isMobileAccessDeniedError(new Error("Shipment not assigned to driver"))).toBe(true);
    expect(isMobileAccessDeniedError(new Error("Shipment not found"))).toBe(false);
  });

  it("catches protected-route render failures", async () => {
    const onGoBack = jest.fn();
    const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});

    try {
      const { getByText } = await render(
        <ThemeProvider>
          <MobileRouteErrorBoundary onGoBack={onGoBack} onOpenDriver={jest.fn()}>
            <ThrowingRoute />
          </MobileRouteErrorBoundary>
        </ThemeProvider>,
      );

      expect(getByText("Access denied")).toBeTruthy();

      await fireEvent.press(getByText("Go back"));
      expect(onGoBack).toHaveBeenCalledTimes(1);
    } finally {
      consoleError.mockRestore();
    }
  });
});

function ThrowingRoute(): ReactNode {
  throw new Error("Admin access required");
  return <Text>unreachable</Text>;
}
