import { fireEvent, render } from "@testing-library/react-native";
import { DemoAccessChoices } from "./DemoAccessChoices";

describe("DemoAccessChoices", () => {
  it("offers visible role selection for demo users", async () => {
    const onSelectRoles = jest.fn();
    const { getByText } = await render(
      <DemoAccessChoices
        currentRoles={["driver"]}
        isSaving={false}
        onSelectRoles={onSelectRoles}
      />,
    );

    expect(getByText("Demo access")).toBeTruthy();
    expect(getByText("Customer")).toBeTruthy();
    expect(getByText("Dispatcher")).toBeTruthy();
    expect(getByText("Driver")).toBeTruthy();

    await fireEvent.press(getByText("All demo roles"));

    expect(onSelectRoles).toHaveBeenCalledWith(["customer", "admin", "driver"]);
  });
});
