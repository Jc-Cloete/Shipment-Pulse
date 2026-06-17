// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import axe from "axe-core";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Avatar,
  Badge,
  BrandLockup,
  Button,
  CommandHint,
  EmptyState,
  EnvironmentBadge,
  ErrorState,
  IconButton,
  LoadingState,
  MetricCard,
  MetricStrip,
  Panel,
  RecordList,
  SectionHeader,
  SideNav,
  Screen,
  StatusDot,
  TextInput,
  ThemeControl,
  TopBar,
} from "./index.js";

afterEach(() => {
  cleanup();
});

describe("web primitives", () => {
  it("renders button variants with disabled and loading states", () => {
    render(
      <Screen>
        <Button variant="secondary">Save project</Button>
        <Button disabled>Disabled action</Button>
        <Button loading>Saving project</Button>
      </Screen>,
    );

    expect(screen.getByRole("button", { name: "Save project" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Disabled action" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Saving project" })).toBeDisabled();
  });

  it("requires an accessible name for icon buttons", () => {
    render(
      <Screen>
        <IconButton icon="archive" label="Archive project" />
      </Screen>,
    );

    expect(screen.getByRole("button", { name: "Archive project" })).toBeInTheDocument();
  });

  it("associates text input labels, help, and errors", () => {
    render(
      <Screen>
        <TextInput
          error="Name is required"
          helpText="Use a short recognizable name."
          id="project-name"
          label="Project name"
          required
        />
      </Screen>,
    );

    const input = screen.getByRole("textbox", { name: /Project name/u });
    expect(input).toHaveAccessibleDescription("Use a short recognizable name. Name is required");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("hides production environment badge and shows non-production badges", () => {
    const { rerender } = render(
      <Screen>
        <EnvironmentBadge appEnv="local" />
      </Screen>,
    );

    expect(screen.getByText("local")).toBeInTheDocument();

    rerender(
      <Screen>
        <EnvironmentBadge appEnv="production" />
      </Screen>,
    );

    expect(screen.queryByText("production")).not.toBeInTheDocument();
  });

  it("changes theme mode through a segmented control", () => {
    const onModeChange = vi.fn();

    render(
      <Screen>
        <ThemeControl mode="light" onModeChange={onModeChange} />
      </Screen>,
    );

    fireEvent.click(screen.getByRole("button", { name: "dark" }));
    expect(onModeChange).toHaveBeenCalledWith("dark");
  });

  it("renders accessible state fixtures", () => {
    render(
      <Screen>
        <EmptyState title="No shipments" description="Create the first shipment." />
        <ErrorState title="Shipment failed" description="Retry the request." />
        <LoadingState title="Loading shipments" description="Fetching current data." />
      </Screen>,
    );

    expect(screen.getByRole("heading", { name: "No shipments" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Shipment failed" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Loading shipments" })).toBeInTheDocument();
  });

  it("renders composable dashboard panels, badges, metrics, and record lists", () => {
    render(
      <Screen mode="dark">
        <Panel
          footer={<Button variant="secondary">View all</Button>}
          header={<SectionHeader badge={<Badge tone="danger">14</Badge>} title="Open exceptions" />}
          variant="raised"
        >
          <MetricStrip>
            <MetricCard
              label="Open exceptions"
              tone="danger"
              trend={{ direction: "up", label: "3 vs yesterday" }}
              value="14"
            />
            <MetricCard
              label="On-time performance"
              tone="success"
              trend={{ direction: "up", label: "6 pp vs yesterday" }}
              value="91%"
            />
          </MetricStrip>
          <RecordList
            items={[
              {
                id: "sp-1046",
                meta: "2h 17m",
                status: <StatusDot label="High severity" tone="danger" />,
                title: "SP-1046 Temperature alert",
              },
            ]}
          />
        </Panel>
      </Screen>,
    );

    expect(screen.getByRole("region", { name: "Open exceptions" })).toBeInTheDocument();
    expect(screen.getAllByText("Open exceptions")).toHaveLength(2);
    expect(screen.getAllByText("14")).toHaveLength(2);
    expect(screen.getByText("91%")).toBeInTheDocument();
    expect(
      screen.getByRole("listitem", { name: /SP-1046 Temperature alert/u }),
    ).toBeInTheDocument();
    expect(screen.getByText("High severity")).toBeInTheDocument();
  });

  it("renders composable desktop shell and navigation primitives", () => {
    render(
      <Screen mode="dark">
        <TopBar
          actions={
            <>
              <CommandHint>Cmd K</CommandHint>
              <IconButton icon="bell" label="Notifications" variant="ghost" />
              <Avatar initials="AD" label="Admin Dispatcher" meta="Ops" />
            </>
          }
          brand={<BrandLockup />}
          center={<StatusDot label="Live data" tone="success" />}
        />
        <SideNav
          aria-label="Workspace"
          items={[
            {
              active: true,
              href: "#shipments",
              icon: "truck",
              id: "shipments",
              label: "Shipments",
            },
            {
              badge: "14",
              href: "#exceptions",
              icon: "alert",
              id: "exceptions",
              label: "Exceptions",
            },
            { disabled: true, icon: "settings", id: "settings", label: "Settings" },
          ]}
        />
      </Screen>,
    );

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByText("Shipment Pulse")).toBeInTheDocument();
    expect(screen.getByText("Cmd K")).toBeInTheDocument();
    expect(screen.getByLabelText("Admin Dispatcher")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Workspace" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Shipments" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /Exceptions/u })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Settings" })).toBeDisabled();
  });

  it("passes axe checks for the primitive gallery fixture", async () => {
    const { container } = render(
      <Screen>
        <TopBar
          actions={<Avatar initials="RC" label="Riley Customer" />}
          brand={<BrandLockup />}
          center={<CommandHint>Cmd K</CommandHint>}
        />
        <SideNav
          aria-label="Workspace"
          items={[
            {
              active: true,
              href: "#shipments",
              icon: "truck",
              id: "shipments",
              label: "Shipments",
            },
          ]}
        />
        <Button>Create shipment</Button>
        <IconButton icon="archive" label="Archive shipment" />
        <Badge tone="success">Delivered</Badge>
        <TextInput
          helpText="Use a short recognizable name."
          id="axe-shipment-reference"
          label="Shipment reference"
          required
        />
        <Panel header={<SectionHeader title="Route state" />}>
          <StatusDot label="Live data" tone="success" />
        </Panel>
        <ThemeControl mode="system" onModeChange={vi.fn()} />
        <EmptyState title="No shipments" description="Create the first shipment." />
      </Screen>,
    );

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
