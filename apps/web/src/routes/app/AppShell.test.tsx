// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { Screen } from "@starter/ui-web";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppShell, type AppSearchResult } from "./AppShell.js";

afterEach(cleanup);

describe("AppShell", () => {
  it("renders product navigation with active state and a functional collapse control", () => {
    renderShell();

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Workspace" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Shipments" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /Operations/u })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Collapse navigation" }));
    expect(screen.getByRole("button", { name: "Expand navigation" })).toBeInTheDocument();
  });

  it("opens command search with the keyboard shortcut and navigates selected results", () => {
    const onNavigate = vi.fn();
    renderShell({ onNavigate });

    fireEvent.keyDown(window, { key: "k", metaKey: true });

    const search = screen.getByRole("combobox", { name: "Global search" });
    expect(search).toHaveFocus();
    expect(search).toHaveAttribute("aria-expanded", "true");

    fireEvent.change(search, { target: { value: "operations" } });
    const listbox = screen.getByRole("listbox", { name: "Search results" });
    expect(within(listbox).getByRole("option", { name: /Operations board/u })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    fireEvent.keyDown(search, { key: "Enter" });

    expect(onNavigate).toHaveBeenCalledWith("/app/admin/operations");
    expect(search).toHaveValue("");
  });

  it("supports pointer selection, escape close, and empty states", () => {
    const onNavigate = vi.fn();
    renderShell({ onNavigate });

    const search = screen.getByRole("combobox", { name: "Global search" });
    fireEvent.focus(search);
    fireEvent.change(search, { target: { value: "SP-1046" } });
    fireEvent.click(screen.getByRole("option", { name: /SP-1046/u }));
    expect(onNavigate).toHaveBeenCalledWith("/app/admin/shipments/shipment-1046");

    fireEvent.focus(search);
    fireEvent.change(search, { target: { value: "does-not-exist" } });
    expect(
      screen.getByText("No matching routes, shipments, drivers, or exceptions."),
    ).toBeVisible();

    fireEvent.keyDown(search, { key: "Escape" });
    expect(search).toHaveAttribute("aria-expanded", "false");
  });
});

function renderShell({
  onNavigate = vi.fn(),
}: {
  readonly onNavigate?: (to: string) => void;
} = {}): void {
  render(
    <Screen mode="dark">
      <AppShell
        appEnv="local"
        currentPath="/app/shipments"
        currentUserInitials="RC"
        currentUserLabel="Riley Customer"
        currentUserMeta="Customer"
        onNavigate={onNavigate}
        searchResults={searchResults}
        showDemoAccess
        showLocalTools
      >
        <h1>Customer shipments</h1>
      </AppShell>
    </Screen>,
  );
}

const searchResults: readonly AppSearchResult[] = [
  {
    category: "Route",
    description: "Track customer shipments",
    id: "shipments",
    label: "Customer shipments",
    to: "/app/shipments",
  },
  {
    category: "Route",
    description: "Monitor shipment risk",
    id: "operations",
    label: "Operations board",
    to: "/app/admin/operations",
  },
  {
    category: "Shipment",
    description: "Temperature alert",
    id: "admin-shipment-1046",
    label: "SP-1046",
    to: "/app/admin/shipments/shipment-1046",
  },
];
