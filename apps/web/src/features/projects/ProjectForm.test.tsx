// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import type { ProjectFormValues } from "@starter/domain";
import { Screen } from "@starter/ui-web";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProjectForm } from "./ProjectForm.js";

afterEach(cleanup);

describe("ProjectForm", () => {
  it("submits valid project values", async () => {
    const submissions: ProjectFormValues[] = [];

    render(
      <Screen>
        <ProjectForm
          onSubmit={(values) => {
            submissions.push(values);
            return Promise.resolve();
          }}
          submitLabel="Create project"
        />
      </Screen>,
    );

    fireEvent.change(screen.getByRole("textbox", { name: /Project name/u }), {
      target: { value: "Launch" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: /Description/u }), {
      target: { value: "Build the first slice" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create project" }));

    await waitFor(() => {
      expect(submissions).toEqual([{ description: "Build the first slice", name: "Launch" }]);
    });
  });

  it("blocks invalid project values", async () => {
    const submissions: ProjectFormValues[] = [];

    render(
      <Screen>
        <ProjectForm
          onSubmit={(values) => {
            submissions.push(values);
            return Promise.resolve();
          }}
          submitLabel="Create project"
        />
      </Screen>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Create project" }));

    await waitFor(() => {
      expect(submissions).toEqual([]);
    });
  });

  it("disables submit while pending", () => {
    render(
      <Screen>
        <ProjectForm onSubmit={async () => {}} pending submitLabel="Create project" />
      </Screen>,
    );

    expect(screen.getByRole("button", { name: "Create project" })).toBeDisabled();
  });
});
