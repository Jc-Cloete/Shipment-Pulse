// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { ProjectId } from "../../convex/api.js";
import { ProjectList } from "./ProjectList.js";
import type { ProjectSummary } from "./project-types.js";

const projectId = "project_1" as ProjectId;
const project: ProjectSummary = {
  description: "Build the first slice",
  id: projectId,
  name: "Launch",
  updatedAt: 1_787_443_200_000,
};

afterEach(cleanup);

describe("ProjectList", () => {
  it("renders loading, empty, and error states", () => {
    const { rerender } = render(
      <Screen>
        <ProjectList onArchive={async () => {}} projects={[]} state="loading" />
      </Screen>,
    );

    expect(screen.getByRole("heading", { name: "Loading projects" })).toBeInTheDocument();

    rerender(
      <Screen>
        <ProjectList onArchive={async () => {}} projects={[]} state="empty" />
      </Screen>,
    );
    expect(screen.getByRole("heading", { name: "No projects yet." })).toBeInTheDocument();

    rerender(
      <Screen>
        <ProjectList onArchive={async () => {}} projects={[]} state="error" />
      </Screen>,
    );
    expect(screen.getByRole("heading", { name: "Projects unavailable" })).toBeInTheDocument();
  });

  it("renders projects and archives from the list", async () => {
    const archivedProjects: ProjectId[] = [];

    render(
      <Screen>
        <ProjectList
          onArchive={(archivedProjectId) => {
            archivedProjects.push(archivedProjectId);
            return Promise.resolve();
          }}
          projects={[project]}
          state="ready"
        />
      </Screen>,
    );

    expect(screen.getByText("Launch")).toBeInTheDocument();
    expect(screen.getByText("Build the first slice")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Archive" }));

    await waitFor(() => {
      expect(archivedProjects).toEqual([projectId]);
    });
  });

  it("shows archive and load-more pending states", () => {
    render(
      <Screen>
        <ProjectList
          canLoadMore
          loadingMore
          onArchive={async () => {}}
          onLoadMore={() => {}}
          pendingArchiveProjectId={projectId}
          projects={[project]}
          state="ready"
        />
      </Screen>,
    );

    expect(screen.getByRole("button", { name: "Archive" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Load more" })).toBeDisabled();
  });
});
