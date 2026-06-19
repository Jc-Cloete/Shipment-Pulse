// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import axe from "axe-core";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  ActionCard,
  Avatar,
  Badge,
  BrandLockup,
  Button,
  CapacityBar,
  CommandHint,
  DataTable,
  EmptyState,
  EnvironmentBadge,
  ErrorState,
  CheckboxField,
  FormActions,
  HeroHeader,
  IconButton,
  LoadingState,
  MapControls,
  MapLegend,
  MapMarker,
  MetadataStrip,
  MetricCard,
  MetricStrip,
  Pagination,
  Panel,
  RecordList,
  SectionHeader,
  SegmentedControl,
  SideNav,
  Screen,
  StatusDot,
  RouteMapFrame,
  SelectField,
  TextArea,
  TextInput,
  ThemeControl,
  Timeline,
  TopBar,
  WorkflowList,
} from "./index.js";

beforeAll(() => {
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    configurable: true,
    value: () =>
      ({
        measureText: () => ({ width: 0 }),
      }) as unknown as CanvasRenderingContext2D,
  });

  const getComputedStyle = window.getComputedStyle.bind(window);
  vi.spyOn(window, "getComputedStyle").mockImplementation((element) => getComputedStyle(element));
});

afterEach(() => {
  cleanup();
});

describe("web primitives", () => {
  it("renders button variants with disabled and loading states", () => {
    render(
      <Screen>
        <Button variant="secondary">Save project</Button>
        <Button variant="warning">Acknowledge delay</Button>
        <Button variant="destructive-outline">Arm cancellation</Button>
        <Button leadingIcon="plus" trailingIcon="chevronRight">
          Create project
        </Button>
        <Button disabled>Disabled action</Button>
        <Button leadingIcon="plus" loading trailingIcon="chevronRight">
          Saving project
        </Button>
      </Screen>,
    );

    expect(screen.getByRole("button", { name: "Save project" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Acknowledge delay" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Arm cancellation" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Create project" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Disabled action" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Saving project" })).toBeDisabled();
  });

  it("requires an accessible name for icon buttons", () => {
    render(
      <Screen>
        <IconButton icon="archive" label="Archive project" />
        <IconButton
          badge="3"
          badgeLabel="3 unread notifications"
          icon="bell"
          label="Notifications"
          variant="ghost"
        />
      </Screen>,
    );

    expect(screen.getByRole("button", { name: "Archive project" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Notifications, 3 unread notifications" }),
    ).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("associates text input labels, help, and errors", () => {
    render(
      <Screen>
        <TextInput
          error="Name is required"
          helpText="Use a short recognizable name."
          id="project-name"
          label="Project name"
          leadingIcon="user"
          required
          trailingIcon="calendar"
        />
        <TextInput id="pending-project-name" label="Pending project name" pending value="Saving" />
      </Screen>,
    );

    const input = screen.getByRole("textbox", { name: /Project name/u });
    expect(input).toHaveAccessibleDescription("Use a short recognizable name. Name is required");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByTestId("project-name-leading-icon")).toBeInTheDocument();
    expect(screen.getByTestId("project-name-trailing-icon")).toBeInTheDocument();
    const pendingInput = screen.getByRole("textbox", { name: "Pending project name" });
    expect(pendingInput).toHaveAttribute("aria-busy", "true");
    expect(pendingInput).toHaveAttribute("data-pending", "true");
    expect(pendingInput).toHaveAttribute("readonly");
  });

  it("renders textarea, select, checkbox, and form action primitives", () => {
    const onSelectChange = vi.fn();
    const onLoadingSelectChange = vi.fn();
    const onCheckboxChange = vi.fn();

    render(
      <Screen>
        <TextArea
          error="Resolution note is required"
          helpText="Visible to operations only."
          id="resolution-note"
          label="Internal resolution note"
          maxLength={280}
          required
          value="Check seals."
        />
        <TextArea
          id="pending-resolution-note"
          label="Pending resolution note"
          pending
          value="Submitting dispatcher update."
        />
        <SelectField
          helpText="Assign the closest available driver."
          id="driver-select"
          label="Driver"
          leadingIcon="thermometer"
          onValueChange={onSelectChange}
          options={[
            { label: "Maya Driver", value: "driver-1" },
            { label: "Noah Driver", value: "driver-2" },
          ]}
          value="driver-1"
        />
        <SelectField
          id="loading-driver-select"
          label="Loading driver"
          loading
          onValueChange={onLoadingSelectChange}
          options={[
            { label: "Loading Maya Driver", value: "driver-1" },
            { label: "Loading Noah Driver", value: "driver-2" },
          ]}
          value="driver-1"
        />
        <CheckboxField
          checked
          helpText="Send safe status copy to the customer portal."
          id="customer-update"
          label="Send customer update"
          onCheckedChange={onCheckboxChange}
        />
        <FormActions label="Resolution actions">
          <Button variant="secondary">Acknowledge</Button>
          <Button variant="danger">Resolve exception</Button>
        </FormActions>
      </Screen>,
    );

    const textarea = screen.getByRole("textbox", { name: /Internal resolution note/u });
    expect(textarea).toHaveAccessibleDescription(
      "Visible to operations only. Resolution note is required 12 / 280",
    );
    expect(textarea).toHaveAttribute("aria-invalid", "true");
    const pendingTextarea = screen.getByRole("textbox", { name: "Pending resolution note" });
    expect(pendingTextarea).toHaveAttribute("aria-busy", "true");
    expect(pendingTextarea).toHaveAttribute("data-pending", "true");
    expect(pendingTextarea).toHaveAttribute("readonly");
    expect(screen.getByText("12 / 280")).toBeInTheDocument();
    expect(screen.getByTestId("driver-select-leading-icon")).toBeInTheDocument();
    const loadingSelect = screen.getByRole("combobox", { name: "Loading driver" });
    expect(loadingSelect).toHaveAttribute("aria-busy", "true");
    expect(loadingSelect).toBeDisabled();

    fireEvent.change(screen.getByRole("combobox", { name: "Driver" }), {
      target: { value: "driver-2" },
    });
    fireEvent.change(loadingSelect, {
      target: { value: "driver-2" },
    });
    expect(onSelectChange).toHaveBeenCalledWith("driver-2");
    expect(onLoadingSelectChange).not.toHaveBeenCalled();

    const checkbox = screen.getByRole("checkbox", { name: /Send customer update/u });
    expect(checkbox).toBeChecked();
    fireEvent.click(checkbox);
    expect(onCheckboxChange).toHaveBeenCalledWith(false);

    expect(screen.getByRole("group", { name: "Resolution actions" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Resolve exception" })).toBeInTheDocument();
  });

  it("keeps disabled checkbox fields non-interactive", () => {
    const onCheckboxChange = vi.fn();

    render(
      <Screen>
        <CheckboxField
          checked={false}
          disabled
          id="locked-update"
          label="Locked customer update"
          onCheckedChange={onCheckboxChange}
        />
      </Screen>,
    );

    const checkbox = screen.getByRole("checkbox", { name: "Locked customer update" });
    expect(checkbox).toBeDisabled();
    expect(checkbox.closest("[data-state]")).toHaveAttribute("data-disabled", "true");

    fireEvent.click(checkbox);
    expect(onCheckboxChange).not.toHaveBeenCalled();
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

  it("renders disabled command hints as unavailable", () => {
    render(
      <Screen>
        <CommandHint disabled>Cmd K</CommandHint>
      </Screen>,
    );

    expect(screen.getByText("Cmd K")).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText("Cmd K")).toHaveAttribute("data-disabled", "true");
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
    expect(screen.getByTestId("web-loading-state")).toHaveAttribute("role", "status");
    expect(screen.getByTestId("web-loading-route-mark").tagName.toLowerCase()).toBe("svg");
    expect(screen.getByTestId("web-loading-route-mark").querySelectorAll("circle")).toHaveLength(9);
  });

  it("renders composable dashboard panels, badges, metrics, and record lists", () => {
    render(
      <Screen mode="dark">
        <Panel
          footer={<Button variant="secondary">View all</Button>}
          header={
            <SectionHeader
              badge={<Badge tone="danger">14</Badge>}
              expanded={false}
              state="countChanged"
              title="Open exceptions"
            />
          }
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
    expect(
      screen.getByRole("heading", { name: "Open exceptions" }).closest("[data-section-header]"),
    ).toHaveAttribute("data-state", "countChanged");
    expect(
      screen.getByRole("heading", { name: "Open exceptions" }).closest("[data-section-header]"),
    ).toHaveAttribute("data-expanded", "false");
    expect(screen.getAllByText("Open exceptions")).toHaveLength(2);
    expect(screen.getAllByText("14")).toHaveLength(2);
    expect(screen.getByText("91%")).toBeInTheDocument();
    expect(
      screen.getByRole("listitem", { name: /SP-1046 Temperature alert/u }),
    ).toBeInTheDocument();
    expect(screen.getByText("High severity")).toBeInTheDocument();
  });

  it("renders record list states and empty content", () => {
    render(
      <Screen>
        <RecordList
          emptyState={<EmptyState title="No updates" description="No records are available." />}
          items={[]}
          label="Recent updates"
          state="loading"
          stateMessage="Refreshing updates"
        />
        <RecordList
          aria-label="Stale update feed"
          items={[
            {
              id: "sp-1048",
              meta: "4m ago",
              title: "SP-1048 customer notified",
            },
          ]}
          state="stale"
          stateMessage="Updates are 4m old"
        />
      </Screen>,
    );

    expect(screen.getByRole("list", { name: "Recent updates" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByText("Refreshing updates")).toHaveAttribute("role", "status");
    expect(screen.getByRole("heading", { name: "No updates" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Stale update feed" })).toHaveAttribute(
      "data-state",
      "stale",
    );
    expect(screen.getByText("Updates are 4m old")).toHaveAttribute("role", "status");
  });

  it("renders badge states with accessible semantics", () => {
    render(
      <Screen>
        <Badge state="selected" tone="primary">
          Selected route
        </Badge>
        <Badge state="live" tone="success">
          Live telemetry
        </Badge>
        <Badge state="disabled" tone="neutral">
          Archived
        </Badge>
      </Screen>,
    );

    expect(screen.getByText("Selected route")).toHaveAttribute("data-state", "selected");
    expect(screen.getByText("Live telemetry")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByText("Archived")).toHaveAttribute("aria-disabled", "true");
  });

  it("renders metric card states with accessible semantics", () => {
    render(
      <Screen>
        <MetricCard label="Open exceptions" state="selected" tone="danger" value="14" />
        <MetricCard label="On-time performance" state="loading" tone="success" value="91%" />
        <MetricCard label="Telemetry freshness" state="stale" tone="warning" value="4m" />
      </Screen>,
    );

    expect(screen.getByText("Open exceptions").closest("[data-state]")).toHaveAttribute(
      "data-state",
      "selected",
    );
    expect(screen.getByText("On-time performance").closest("[data-state]")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByText("Telemetry freshness").closest("[data-state]")).toHaveAttribute(
      "aria-live",
      "polite",
    );
  });

  it("renders metric strip states with accessible messages", () => {
    render(
      <Screen>
        <MetricStrip state="loading" stateMessage="Refreshing metrics">
          <MetricCard label="Open exceptions" tone="danger" value="14" />
        </MetricStrip>
        <MetricStrip state="stale" stateMessage="Metrics are 4m old">
          <MetricCard label="On-time performance" tone="success" value="91%" />
        </MetricStrip>
      </Screen>,
    );

    expect(screen.getByText("Refreshing metrics").closest("[data-state]")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByText("Refreshing metrics")).toHaveAttribute("role", "status");
    expect(screen.getByText("Metrics are 4m old").closest("[data-state]")).toHaveAttribute(
      "data-state",
      "stale",
    );
    expect(screen.getByText("Metrics are 4m old")).toHaveAttribute("role", "status");
  });

  it("renders panel state messages with accessible state semantics", () => {
    render(
      <Screen mode="dark">
        <Panel
          header={<SectionHeader title="Exception queue" />}
          state="loading"
          stateMessage="Refreshing exception queue"
        >
          <RecordList items={[]} />
        </Panel>
        <Panel aria-label="Route data" state="error" stateMessage="Route data unavailable">
          <Button variant="secondary">Retry</Button>
        </Panel>
      </Screen>,
    );

    expect(screen.getByRole("region", { name: "Exception queue" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByRole("status")).toHaveTextContent("Refreshing exception queue");
    expect(screen.getByRole("alert")).toHaveTextContent("Route data unavailable");
  });

  it("renders route map frame, markers, legend, and controls", () => {
    const onZoomIn = vi.fn();
    const onLayers = vi.fn();

    render(
      <Screen mode="dark">
        <RouteMapFrame
          controls={
            <MapControls
              controls={[
                { icon: "plus", label: "Zoom in", onClick: onZoomIn, variant: "zoom" },
                { active: true, icon: "layers", label: "Route layers", onClick: onLayers },
              ]}
              label="Map controls"
            />
          }
          label="Gallery route map"
          legend={
            <MapLegend
              items={[
                { id: "driver", label: "Driver", marker: "driver", tone: "primary" },
                { id: "exception", label: "Exception", marker: "exception", tone: "danger" },
              ]}
              label="Route legend"
            />
          }
          state="live"
          variant="operationsOverview"
        >
          <MapMarker label="Cape Town depot" tone="success" variant="depot" />
          <MapMarker label="Temperature alert" selected tone="danger" variant="exception" />
        </RouteMapFrame>
      </Screen>,
    );

    expect(screen.getByRole("region", { name: "Gallery route map" })).toHaveAttribute(
      "data-state",
      "live",
    );
    expect(screen.getByRole("img", { name: "Cape Town depot" })).toHaveAttribute(
      "data-variant",
      "depot",
    );
    expect(screen.getByRole("img", { name: "Temperature alert" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    expect(screen.getByRole("list", { name: "Route legend" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    fireEvent.click(screen.getByRole("button", { name: "Route layers" }));

    expect(onZoomIn).toHaveBeenCalledTimes(1);
    expect(onLayers).toHaveBeenCalledTimes(1);
  });

  it("renders hero headers, metadata strips, and action cards", () => {
    render(
      <Screen mode="dark">
        <HeroHeader
          actions={<Button variant="secondary">Back to operations</Button>}
          badges={<Badge tone="danger">At risk</Badge>}
          eyebrow="Shipment console"
          metadata={
            <MetadataStrip
              items={[
                { id: "mode", label: "Mode", value: "Road freight" },
                { id: "carrier", label: "Carrier", value: "ColdChain SA" },
                { id: "updated", label: "Last update", tone: "warning", value: "4 min ago" },
              ]}
              label="Shipment metadata"
            />
          }
          subtitle="Cape Town Depot to Stellenbosch Store"
          title="SP-1046"
          variant="shipment"
        />
        <ActionCard
          action={<Button>Complete checkpoint</Button>}
          description="Temperature checkpoint"
          icon="flag"
          meta="12 km away"
          title="Next action"
          tone="primary"
          variant="workflow"
        />
        <ActionCard state="pending" title="Pending checkpoint" />
        <ActionCard state="disabled" title="Locked checkpoint" />
      </Screen>,
    );

    expect(screen.getByRole("region", { name: "SP-1046" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "SP-1046" })).toBeInTheDocument();
    expect(screen.getByRole("definition", { name: "Last update" })).toHaveTextContent("4 min ago");
    expect(screen.getByRole("group", { name: "Next action" })).toHaveAccessibleDescription(
      "Temperature checkpoint 12 km away",
    );
    expect(screen.queryByRole("heading", { name: "Next action" })).not.toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Pending checkpoint" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByRole("group", { name: "Locked checkpoint" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(screen.getByRole("button", { name: "Complete checkpoint" })).toBeInTheDocument();
  });

  it("renders composable desktop shell and navigation primitives", () => {
    const onCollapseToggle = vi.fn();

    render(
      <Screen mode="dark">
        <TopBar
          actions={
            <>
              <CommandHint>Cmd K</CommandHint>
              <IconButton icon="bell" label="Notifications" variant="ghost" />
              <Avatar initials="AD" label="Admin Dispatcher" meta="Ops" state="impersonating" />
            </>
          }
          brand={<BrandLockup />}
          center={<StatusDot label="Live data" tone="success" />}
        />
        <SideNav
          aria-label="Workspace"
          onCollapseToggle={onCollapseToggle}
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

    const avatar = screen.getByRole("img", {
      name: "Admin Dispatcher, impersonating local role",
    });
    expect(avatar).toHaveAttribute("data-state", "impersonating");
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByText("Shipment Pulse")).toBeInTheDocument();
    expect(screen.getByTestId("web-brand-route-mark").tagName.toLowerCase()).toBe("svg");
    expect(screen.getByText("Cmd K")).toBeInTheDocument();
    expect(avatar).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Workspace" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Shipments" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /Exceptions/u })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Settings" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Collapse navigation" }));
    expect(onCollapseToggle).toHaveBeenCalledTimes(1);
  });

  it("renders data table, segmented control, pagination, and capacity primitives", () => {
    const onStatusChange = vi.fn();
    const onNext = vi.fn();
    const onPrevious = vi.fn();
    const onLoadingNext = vi.fn();

    render(
      <Screen mode="dark">
        <SegmentedControl
          label="Shipment status"
          onValueChange={onStatusChange}
          options={[
            { label: "All", value: "all" },
            { count: 14, label: "Exceptions", value: "exceptions" },
          ]}
          value="exceptions"
        />
        <DataTable
          caption="Open exception queue"
          columns={[
            { id: "shipment", header: "Shipment" },
            { id: "severity", header: "Severity" },
            { align: "end", id: "age", header: "SLA age" },
            { align: "end", id: "action", header: "Action" },
          ]}
          rows={[
            {
              cells: {
                action: <Button variant="secondary">Resolve</Button>,
                age: "2h 17m",
                severity: <Badge tone="danger">High</Badge>,
                shipment: "SP-1046",
              },
              id: "sp-1046",
              selected: true,
            },
            {
              cells: {
                action: (
                  <Button disabled variant="secondary">
                    Resolve
                  </Button>
                ),
                age: "Queued",
                severity: <Badge tone="neutral">Low</Badge>,
                shipment: "SP-1047",
              },
              disabled: true,
              id: "sp-1047",
            },
          ]}
        />
        <CapacityBar label="Maya driver capacity" max={8} tone="warning" value={6} />
        <CapacityBar label="Overbooked driver capacity" max={8} tone="danger" value={10} />
        <Pagination
          label="Exception queue pagination"
          onNext={onNext}
          onPrevious={onPrevious}
          page={2}
          pageCount={5}
          rangeLabel="11-20 of 46"
        />
        <Pagination
          label="Loading exception pagination"
          onNext={onLoadingNext}
          page={1}
          pageCount={5}
          rangeLabel="Loading records"
          state="loading"
        />
      </Screen>,
    );

    expect(screen.getByRole("group", { name: "Shipment status" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Exceptions 14" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(onStatusChange).toHaveBeenCalledWith("all");

    expect(screen.getByRole("table", { name: "Open exception queue" })).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Open exception queue scroll area" }),
    ).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("row", { name: /SP-1046 High 2h 17m Resolve/u })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("row", { name: /SP-1047 Low Queued Resolve/u })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(screen.getByRole("progressbar", { name: "Maya driver capacity" })).toHaveAttribute(
      "aria-valuenow",
      "6",
    );
    expect(screen.getByText("75%")).toBeInTheDocument();
    const overbookedCapacity = screen.getByRole("progressbar", {
      name: "Overbooked driver capacity",
    });
    expect(overbookedCapacity).toHaveAttribute("aria-valuetext", "10 of 8, 125%, over capacity");
    expect(overbookedCapacity.closest("[data-over-capacity]")).toHaveAttribute(
      "data-over-capacity",
      "true",
    );
    expect(screen.getByText("125%")).toBeInTheDocument();

    const activePagination = screen.getByRole("navigation", {
      name: "Exception queue pagination",
    });
    fireEvent.click(within(activePagination).getByRole("button", { name: "Previous page" }));
    fireEvent.click(within(activePagination).getByRole("button", { name: "Next page" }));
    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
    const loadingPagination = screen.getByRole("navigation", {
      name: "Loading exception pagination",
    });
    expect(loadingPagination).toHaveAttribute("aria-busy", "true");
    expect(within(loadingPagination).getByRole("button", { name: "Next page" })).toBeDisabled();
    fireEvent.click(within(loadingPagination).getByRole("button", { name: "Next page" }));
    expect(onLoadingNext).not.toHaveBeenCalled();
  });

  it("renders audit and telemetry timeline primitives with filtered and selected states", () => {
    render(
      <Screen mode="dark">
        <Timeline
          events={[
            {
              id: "driver-checkpoint",
              meta: "Driver app",
              selected: true,
              timestamp: "12:42",
              title: "Checkpoint scanned",
              tone: "success",
              visibility: "Customer-visible",
            },
            {
              durationMs: 1860,
              id: "telemetry-risk",
              meta: "Risk engine",
              timestamp: "12:43",
              title: "Temperature risk recalculated",
              tone: "danger",
              visibility: "Internal",
            },
          ]}
          label="Audit waterfall"
          variant="telemetry"
        />
      </Screen>,
    );

    expect(screen.getByRole("list", { name: "Audit waterfall" })).toBeInTheDocument();
    expect(screen.getByRole("listitem", { name: /Checkpoint scanned/u })).toHaveAttribute(
      "aria-current",
      "step",
    );
    expect(screen.getByText("Customer-visible")).toBeInTheDocument();
    expect(screen.getByText("1.86s")).toBeInTheDocument();
  });

  it("renders selectable workflow lists for stops and checkpoints", () => {
    const onStepSelect = vi.fn();

    render(
      <Screen mode="dark">
        <WorkflowList
          label="Driver stop list"
          onStepSelect={onStepSelect}
          steps={[
            {
              id: "origin",
              meta: "Completed 08:42",
              status: "completed",
              title: "Cape Town depot",
              trailing: "0 km",
            },
            {
              id: "checkpoint",
              meta: "ETA 10:20",
              selected: true,
              status: "current",
              title: "Temperature checkpoint",
              trailing: "12 km",
            },
            {
              id: "store",
              disabled: true,
              meta: "Pending proof",
              status: "pending",
              title: "Stellenbosch store",
            },
          ]}
          variant="stopList"
        />
      </Screen>,
    );

    expect(screen.getByRole("list", { name: "Driver stop list" })).toHaveAttribute(
      "data-variant",
      "stopList",
    );
    expect(screen.getByRole("listitem", { name: /Temperature checkpoint/u })).toHaveAttribute(
      "aria-current",
      "step",
    );
    expect(screen.getByText("Completed")).toBeInTheDocument();
    expect(screen.getByText("Current")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Stellenbosch store/u })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: /Temperature checkpoint/u }));
    expect(onStepSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "checkpoint", status: "current" }),
    );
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
          <CapacityBar label="Driver capacity" max={10} value={4} />
        </Panel>
        <SegmentedControl
          label="Risk filter"
          onValueChange={vi.fn()}
          options={[
            { label: "All", value: "all" },
            { label: "High", value: "high" },
          ]}
          value="all"
        />
        <ThemeControl mode="system" onModeChange={vi.fn()} />
        <EmptyState title="No shipments" description="Create the first shipment." />
      </Screen>,
    );

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
