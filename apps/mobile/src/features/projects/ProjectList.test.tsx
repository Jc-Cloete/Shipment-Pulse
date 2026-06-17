import { act, fireEvent, render } from "@testing-library/react-native";
import { testIds } from "@starter/core";
import { ProjectList } from "./ProjectList";
import type { ProjectSummary } from "./project-types";

const project = {
  id: "project-1",
  name: "Launch plan",
  updatedAt: 1_780_000_000_000,
} as ProjectSummary;

describe("ProjectList", () => {
  it("renders loading, empty, error, and populated states", async () => {
    const noop = jest.fn();
    const loading = await render(
      <ProjectList onArchive={noop} onOpenProject={noop} projects={[]} state="loading" />,
    );
    expect(loading.getByText("Loading projects")).toBeTruthy();

    await loading.rerender(
      <ProjectList onArchive={noop} onOpenProject={noop} projects={[]} state="empty" />,
    );
    expect(loading.getByText("No projects yet.")).toBeTruthy();

    await loading.rerender(
      <ProjectList onArchive={noop} onOpenProject={noop} projects={[]} state="error" />,
    );
    expect(loading.getByText("Projects unavailable")).toBeTruthy();

    await loading.rerender(
      <ProjectList onArchive={noop} onOpenProject={noop} projects={[project]} state="ready" />,
    );
    expect(loading.getByTestId(testIds.projects.list)).toBeTruthy();
    expect(loading.getByText("Launch plan")).toBeTruthy();
  });

  it("archives a project", async () => {
    const onArchive = jest.fn<Promise<void>, [ProjectSummary["id"]]>().mockResolvedValue(undefined);
    const { getByTestId } = await render(
      <ProjectList
        onArchive={onArchive}
        onOpenProject={jest.fn()}
        projects={[project]}
        state="ready"
      />,
    );

    await act(async () => {
      await fireEvent.press(getByTestId(testIds.projects.archiveButton));
    });

    expect(onArchive).toHaveBeenCalledWith(project.id);
  });
});
