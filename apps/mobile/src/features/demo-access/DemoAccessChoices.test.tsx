import { fireEvent, render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { MobileThemeProvider, darkMobileTheme } from "@starter/ui-mobile";
import { DemoAccessChoices } from "./DemoAccessChoices";

describe("DemoAccessChoices", () => {
  it("offers visible role selection for demo users", async () => {
    const onSelectRoles = jest.fn();
    const { getAllByText, getByText } = await render(
      <DemoAccessChoices
        currentRoles={["driver"]}
        isSaving={false}
        onSelectRoles={onSelectRoles}
      />,
    );

    expect(getByText("Demo access")).toBeTruthy();
    expect(getByText("Customer")).toBeTruthy();
    expect(getByText("Dispatcher")).toBeTruthy();
    expect(getAllByText("Driver").length).toBeGreaterThan(0);

    await fireEvent.press(getByText("All demo roles"));

    expect(onSelectRoles).toHaveBeenCalledWith(["customer", "admin", "driver"]);
  });

  it("uses readable themed text in dark mode", async () => {
    const { getByText } = await render(
      <MobileThemeProvider mode="dark">
        <DemoAccessChoices currentRoles={["driver"]} isSaving={false} onSelectRoles={jest.fn()} />
      </MobileThemeProvider>,
    );

    expect(StyleSheet.flatten(getByText("Current demo roles").props["style"])).toMatchObject({
      color: darkMobileTheme.color.textMuted,
    });
  });
});
