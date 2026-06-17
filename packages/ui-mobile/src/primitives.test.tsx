import { act, fireEvent, render } from "@testing-library/react-native";
import { Button, EnvironmentBadge, TextInput, ThemeControl, lightMobileTheme } from "./index";

describe("mobile UI primitives", () => {
  it("renders button role, label, disabled, and loading state", async () => {
    const { getByRole } = await render(
      <Button disabled loading>
        Save project
      </Button>,
    );

    const button = getByRole("button", { name: "Save project" });

    expect(button.props["accessibilityState"]).toMatchObject({ busy: true, disabled: true });
  });

  it("connects text input label and error behavior", async () => {
    const { getByLabelText, getByText } = await render(
      <TextInput
        error="Project name is required"
        id="project-name"
        label="Project name"
        value=""
      />,
    );

    expect(getByLabelText("Project name")).toBeTruthy();
    expect(getByText("Project name is required").props["accessibilityRole"]).toBe("alert");
  });

  it("hides production environment badge and renders non-production badges", async () => {
    const { queryByText, getByText, rerender } = await render(
      <EnvironmentBadge appEnv="production" />,
    );

    expect(queryByText("production")).toBeNull();

    await rerender(<EnvironmentBadge appEnv="local" />);

    expect(getByText("local")).toBeTruthy();
  });

  it("changes theme mode through accessible controls", async () => {
    const onModeChange = jest.fn();

    const { getByRole } = await render(<ThemeControl mode="system" onModeChange={onModeChange} />);
    await act(async () => {
      await fireEvent.press(getByRole("button", { name: "Use dark theme" }));
    });

    expect(onModeChange).toHaveBeenCalledWith("dark");
  });

  it("exports theme objects instead of raw component color constants", () => {
    expect(lightMobileTheme.color.surface).toBe("#ffffff");
  });
});
