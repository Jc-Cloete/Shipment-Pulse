import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { testIds } from "@starter/core";
import { ProjectForm } from "./ProjectForm";

describe("ProjectForm", () => {
  it("validates the project name before submit", async () => {
    const onSubmit = jest.fn();
    const { getByTestId, getByText } = await render(
      <ProjectForm onSubmit={onSubmit} submitLabel="Create project" />,
    );

    await act(async () => {
      await fireEvent.press(getByTestId(testIds.projects.submitButton));
    });

    await waitFor(() => {
      expect(getByText("Too small: expected string to have >=1 characters")).toBeTruthy();
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("renders submit pending state", async () => {
    const { getByRole } = await render(
      <ProjectForm onSubmit={jest.fn()} pending submitLabel="Create project" />,
    );

    expect(
      getByRole("button", { name: "Create project" }).props["accessibilityState"],
    ).toMatchObject({
      busy: true,
      disabled: true,
    });
  });
});
