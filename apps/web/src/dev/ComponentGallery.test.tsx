// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ComponentGallery } from "./ComponentGallery.js";

afterEach(cleanup);

describe("ComponentGallery", () => {
  it("shows shell, navigation, and operational primitive examples", () => {
    render(
      <Screen>
        <ComponentGallery />
      </Screen>,
    );

    expect(screen.getByText("Shell and navigation")).toBeInTheDocument();
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Gallery navigation" })).toBeInTheDocument();
    expect(screen.getByText("Operations")).toBeInTheDocument();
    expect(screen.getAllByText("Open exceptions")).toHaveLength(2);
    expect(screen.getByText("SP-1046 Temperature alert")).toBeInTheDocument();
  });
});
