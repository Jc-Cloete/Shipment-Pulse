import { act, fireEvent, render } from "@testing-library/react-native";
import { StyleSheet, Text, type ViewStyle } from "react-native";
import {
  ActionCard,
  Avatar,
  Badge,
  BottomTabBar,
  BrandLockup,
  Button,
  CapacityBar,
  CheckboxField,
  CommandHint,
  EmptyState,
  EnvironmentBadge,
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
  MobileAppHeader,
  MobileThemeProvider,
  Pagination,
  Panel,
  RecordList,
  RouteMapFrame,
  Screen,
  SectionHeader,
  SelectField,
  SegmentedControl,
  StatusDot,
  TextArea,
  TextInput,
  ThemeControl,
  Timeline,
  WorkflowList,
  darkMobileTheme,
  lightMobileTheme,
} from "./index";

describe("mobile UI primitives", () => {
  it("renders screen content inside a keyboard-friendly scroll container", async () => {
    const { getByTestId, getByText, rerender } = await render(
      <Screen testID="mobile-screen">
        <Text>Driver route actions</Text>
      </Screen>,
    );

    const screen = getByTestId("mobile-screen");
    const screenContentStyle = StyleSheet.flatten(
      screen.props["contentContainerStyle"],
    ) as ViewStyle;

    expect(getByText("Driver route actions")).toBeTruthy();
    expect(screen.props["keyboardShouldPersistTaps"]).toBe("handled");
    expect(screen.props["scrollEnabled"]).toBe(true);
    expect(screenContentStyle.paddingBottom).toBe(lightMobileTheme.space.xxl * 2);

    await rerender(
      <Screen scrollEnabled={false} testID="mobile-screen">
        <Text>Driver route actions</Text>
      </Screen>,
    );

    expect(getByTestId("mobile-screen").props["scrollEnabled"]).toBe(false);
  });

  it("renders button role, label, disabled, and loading state", async () => {
    const { getByRole, getByText } = await render(
      <>
        <Button disabled loading>
          Save project
        </Button>
        <Button variant="warning">Acknowledge delay</Button>
        <Button variant="destructive-outline">Arm cancellation</Button>
        <IconButton
          badge="3"
          badgeLabel="3 unread messages"
          icon="bell"
          label="Notifications"
          variant="ghost"
        />
      </>,
    );

    const button = getByRole("button", { name: "Save project" });

    expect(button.props["accessibilityState"]).toMatchObject({ busy: true, disabled: true });
    expect(getByRole("button", { name: "Acknowledge delay" })).toBeTruthy();
    expect(getByRole("button", { name: "Arm cancellation" })).toBeTruthy();
    expect(getByRole("button", { name: "Notifications, 3 unread messages" })).toBeTruthy();
    expect(getByText("3")).toBeTruthy();
  });

  it("renders the branded mobile loading route mark", async () => {
    const { getByTestId, getByText } = await render(
      <LoadingState title="Opening Shipment Pulse" description="Restoring your session." />,
    );
    const frameStyle = StyleSheet.flatten(
      getByTestId("mobile-loading-state").props["style"],
    ) as ViewStyle;
    const markStyle = StyleSheet.flatten(
      getByTestId("mobile-loading-route-mark").props["style"],
    ) as ViewStyle;

    expect(getByTestId("mobile-loading-route-mark")).toBeTruthy();
    expect(frameStyle).toMatchObject({ alignItems: "center", flex: 1, justifyContent: "center" });
    expect(markStyle).toMatchObject({ height: 148, width: 220 });
    expect(markStyle.borderWidth).toBeUndefined();
    expect(getByText("Opening Shipment Pulse")).toBeTruthy();
    expect(getByText("Restoring your session.")).toBeTruthy();
  });

  it("connects text input label and error behavior", async () => {
    const { getByLabelText, getByTestId, getByText } = await render(
      <>
        <TextInput
          error="Project name is required"
          id="project-name"
          label="Project name"
          leadingIcon="user"
          trailingIcon="calendar"
          value=""
        />
        <TextInput id="pending-project-name" label="Pending project name" pending value="Saving" />
      </>,
    );

    expect(getByLabelText("Project name")).toBeTruthy();
    expect(getByLabelText("Pending project name").props["accessibilityState"]).toMatchObject({
      busy: true,
    });
    expect(getByLabelText("Pending project name").props["editable"]).toBe(false);
    expect(getByTestId("project-name-leading-icon")).toBeTruthy();
    expect(getByTestId("project-name-trailing-icon")).toBeTruthy();
    expect(getByText("Project name is required").props["accessibilityRole"]).toBe("alert");
  });

  it("renders mobile textarea, select, checkbox, and form actions", async () => {
    const onSelectChange = jest.fn();
    const onLoadingSelectChange = jest.fn();
    const onCheckedChange = jest.fn();

    const { getByLabelText, getByRole, getByTestId, getByText } = await render(
      <>
        <TextArea
          error="Issue note is required"
          helpText="Keep notes safe for dispatch."
          id="issue-note"
          label="Issue note"
          maxLength={160}
          value="Traffic queue"
        />
        <TextArea
          id="pending-issue-note"
          label="Pending issue note"
          pending
          value="Queued for dispatch."
        />
        <SelectField
          helpText="Choose the safest issue kind."
          id="issue-kind"
          label="Issue kind"
          leadingIcon="thermometer"
          onValueChange={onSelectChange}
          options={[
            { label: "Traffic delay", value: "traffic_delay" },
            { label: "Temperature alert", value: "temperature_alert" },
          ]}
          value="traffic_delay"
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
          helpText="Queue this update for customer-safe status copy."
          id="customer-update"
          label="Send customer update"
          onCheckedChange={onCheckedChange}
        />
        <FormActions label="Driver issue actions">
          <Button variant="danger">Submit issue</Button>
        </FormActions>
      </>,
    );

    expect(getByLabelText("Issue note")).toBeTruthy();
    expect(getByLabelText("Pending issue note").props["accessibilityState"]).toMatchObject({
      busy: true,
    });
    expect(getByLabelText("Pending issue note").props["editable"]).toBe(false);
    expect(getByText("13 / 160")).toBeTruthy();
    expect(getByText("Issue note is required").props["accessibilityRole"]).toBe("alert");
    expect(getByTestId("issue-kind-leading-icon")).toBeTruthy();
    expect(getByLabelText("Loading driver").props["accessibilityState"]).toMatchObject({
      busy: true,
      disabled: true,
    });

    await act(async () => {
      await fireEvent.press(getByLabelText("Temperature alert"));
      await fireEvent.press(getByLabelText("Loading Noah Driver"));
      await fireEvent.press(getByRole("checkbox", { name: "Send customer update" }));
    });

    expect(onSelectChange).toHaveBeenCalledWith("temperature_alert");
    expect(onLoadingSelectChange).not.toHaveBeenCalled();
    expect(onCheckedChange).toHaveBeenCalledWith(false);
    expect(getByLabelText("Driver issue actions")).toBeTruthy();
    expect(getByText("Submit issue")).toBeTruthy();
  });

  it("keeps disabled mobile checkbox fields non-interactive", async () => {
    const onCheckedChange = jest.fn();

    const { getByRole } = await render(
      <CheckboxField
        checked={false}
        disabled
        id="locked-update"
        label="Locked customer update"
        onCheckedChange={onCheckedChange}
      />,
    );

    const checkbox = getByRole("checkbox", { name: "Locked customer update" });
    expect(checkbox.props["accessibilityState"]).toMatchObject({
      checked: false,
      disabled: true,
    });

    await act(async () => {
      await fireEvent.press(checkbox);
    });

    expect(onCheckedChange).not.toHaveBeenCalled();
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

  it("applies the shared mobile theme provider to representative primitives", async () => {
    const { getByLabelText, getByText } = await render(
      <MobileThemeProvider mode="dark">
        <Button>Open driver work</Button>
        <Badge tone="primary">Live</Badge>
        <TextInput id="dark-project" label="Dark project" value="Shipment Pulse" />
        <ThemeControl mode="system" onModeChange={jest.fn()} />
        <Panel header={<SectionHeader title="Operational proof" />}>
          <RecordList
            items={[
              {
                id: "checkpoint",
                meta: "Complete route stops from the field app.",
                title: "Checkpoint updates",
              },
            ]}
            label="Driver workflow proof"
          />
        </Panel>
      </MobileThemeProvider>,
    );

    expect(getByText("Open driver work").props["style"]).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ color: darkMobileTheme.color.primaryText }),
      ]),
    );
    expect(getByText("Live").props["style"]).toEqual(
      expect.arrayContaining([expect.objectContaining({ color: darkMobileTheme.color.primary })]),
    );
    expect(getByLabelText("Dark project").props["placeholderTextColor"]).toBe(
      darkMobileTheme.color.textMuted,
    );
    expect(getByLabelText("Dark project").props["selectionColor"]).toBe(
      darkMobileTheme.color.primary,
    );
    expect(StyleSheet.flatten(getByLabelText("Dark project").props["style"])).toMatchObject({
      backgroundColor: darkMobileTheme.color.surface,
      color: darkMobileTheme.color.text,
    });
    expect(getByText("system").props["style"]).toEqual(
      expect.arrayContaining([expect.objectContaining({ color: darkMobileTheme.color.primary })]),
    );
    expect(getByText("Operational proof").props["style"]).toEqual(
      expect.arrayContaining([expect.objectContaining({ color: darkMobileTheme.color.text })]),
    );
    expect(getByText("Checkpoint updates").props["style"]).toEqual(
      expect.arrayContaining([expect.objectContaining({ color: darkMobileTheme.color.text })]),
    );
  });

  it("renders disabled mobile command hints as unavailable", async () => {
    const { getByText } = await render(<CommandHint disabled>Cmd K</CommandHint>);

    const hint = getByText("Cmd K");
    expect(hint.parent?.props["accessibilityState"]).toMatchObject({ disabled: true });
  });

  it("renders composable operational panels, badges, metrics, and records", async () => {
    const { getAllByText, getByLabelText, getByText } = await render(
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
          <MetricCard label="Open exceptions" tone="danger" value="14" />
          <MetricCard label="On-time performance" tone="success" value="91%" />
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
      </Panel>,
    );

    expect(getAllByText("Open exceptions")).toHaveLength(2);
    expect(
      getByLabelText("Open exceptions, count changed, collapsed").props["accessibilityState"],
    ).toMatchObject({ expanded: false });
    expect(getByText("91%")).toBeTruthy();
    expect(getByText("SP-1046 Temperature alert")).toBeTruthy();
    expect(getByLabelText("High severity")).toBeTruthy();
  });

  it("renders mobile badge states with accessible semantics", async () => {
    const { getByLabelText, getByText } = await render(
      <>
        <Badge state="selected" tone="primary">
          Selected route
        </Badge>
        <Badge state="live" tone="success">
          Live telemetry
        </Badge>
        <Badge state="disabled" tone="neutral">
          Archived
        </Badge>
      </>,
    );

    expect(getByLabelText("Selected route").props["accessibilityState"]).toMatchObject({
      selected: true,
    });
    expect(getByText("Live telemetry").props["accessibilityLiveRegion"]).toBe("polite");
    expect(getByLabelText("Archived").props["accessibilityState"]).toMatchObject({
      disabled: true,
    });
  });

  it("renders mobile metric card states with accessible semantics", async () => {
    const { getByLabelText } = await render(
      <>
        <MetricCard label="Open exceptions" state="selected" tone="danger" value="14" />
        <MetricCard label="On-time performance" state="loading" tone="success" value="91%" />
        <MetricCard label="Telemetry freshness" state="stale" tone="warning" value="4m" />
      </>,
    );

    expect(getByLabelText("Open exceptions 14").props["accessibilityState"]).toMatchObject({
      selected: true,
    });
    expect(getByLabelText("On-time performance 91%").props["accessibilityState"]).toMatchObject({
      busy: true,
    });
    expect(getByLabelText("Telemetry freshness 4m").props["accessibilityLiveRegion"]).toBe(
      "polite",
    );
  });

  it("renders mobile metric strip states with accessible messages", async () => {
    const { getByLabelText, getByText } = await render(
      <MetricStrip
        accessibilityLabel="Shipment metrics"
        state="loading"
        stateMessage="Refreshing metrics"
      >
        <MetricCard label="Open exceptions" tone="danger" value="14" />
      </MetricStrip>,
    );

    expect(getByLabelText("Shipment metrics").props["accessibilityState"]).toMatchObject({
      busy: true,
    });
    expect(getByText("Refreshing metrics").props["accessibilityLiveRegion"]).toBe("polite");
  });

  it("renders mobile record list states and empty content", async () => {
    const { getByLabelText, getByText } = await render(
      <RecordList
        accessibilityLabel="Recent updates"
        emptyState={<EmptyState title="No updates" description="No records are available." />}
        items={[]}
        state="loading"
        stateMessage="Refreshing updates"
      />,
    );

    expect(getByLabelText("Recent updates").props["accessibilityState"]).toMatchObject({
      busy: true,
    });
    expect(getByText("Refreshing updates").props["accessibilityLiveRegion"]).toBe("polite");
    expect(getByText("No updates")).toBeTruthy();
  });

  it("renders mobile panel state messages with accessible state semantics", async () => {
    const { getByLabelText, getByText } = await render(
      <>
        <Panel
          header={<SectionHeader title="Exception queue" />}
          state="loading"
          stateMessage="Refreshing exception queue"
        >
          <RecordList items={[]} />
        </Panel>
        <Panel accessibilityLabel="Route data" state="error" stateMessage="Route data unavailable">
          <Button variant="secondary">Retry</Button>
        </Panel>
      </>,
    );

    expect(getByLabelText("Exception queue").props["accessibilityState"]).toMatchObject({
      busy: true,
    });
    expect(getByText("Refreshing exception queue").props["accessibilityLiveRegion"]).toBe("polite");
    expect(getByText("Route data unavailable").props["accessibilityRole"]).toBe("alert");
  });

  it("renders mobile shell header and bottom tab primitives", async () => {
    const onMenuPress = jest.fn();
    const onScan = jest.fn();
    const onMessages = jest.fn();

    const { getByLabelText, getByRole, getByText } = await render(
      <>
        <MobileAppHeader
          actions={
            <>
              <CommandHint>Synced</CommandHint>
              <Avatar initials="MD" label="Maya Driver" meta="Offline" state="unavailable" />
              <Avatar initials="LT" label="Local test dispatcher" state="impersonating" />
            </>
          }
          brand={<BrandLockup variant="compact" />}
          menu={{ label: "Open menu", onPress: onMenuPress }}
          syncStatus={<StatusDot label="Synced" tone="success" />}
        />
        <BottomTabBar
          centralAction={{ icon: "camera", label: "Scan", onPress: onScan }}
          items={[
            { active: true, icon: "truck", id: "shipment", label: "Shipment" },
            { badge: "2", icon: "bell", id: "messages", label: "Messages", onPress: onMessages },
          ]}
        />
      </>,
    );

    expect(getByText("Shipment Pulse")).toBeTruthy();
    expect(getByRole("button", { name: "Open menu" })).toBeTruthy();
    expect(getByLabelText("Maya Driver, unavailable").props["accessibilityState"]).toMatchObject({
      disabled: true,
    });
    expect(getByLabelText("Local test dispatcher, impersonating local role")).toBeTruthy();
    expect(getByLabelText("Shipment tab")).toBeTruthy();
    expect(getByLabelText("Messages tab, 2 updates")).toBeTruthy();

    await act(async () => {
      await fireEvent.press(getByRole("button", { name: "Open menu" }));
      await fireEvent.press(getByRole("button", { name: "Scan" }));
      await fireEvent.press(getByLabelText("Messages tab, 2 updates"));
    });

    expect(onMenuPress).toHaveBeenCalledTimes(1);
    expect(onScan).toHaveBeenCalledTimes(1);
    expect(onMessages).toHaveBeenCalledTimes(1);
  });

  it("renders mobile segmented controls, pagination, capacity bars, and timelines", async () => {
    const onFilterChange = jest.fn();
    const onNext = jest.fn();
    const onPrevious = jest.fn();

    const { getAllByLabelText, getByLabelText, getByText } = await render(
      <>
        <SegmentedControl
          label="Stop filter"
          onValueChange={onFilterChange}
          options={[
            { label: "All", value: "all" },
            { count: 1, label: "Current", value: "current" },
          ]}
          value="current"
          variant="risk"
        />
        <CapacityBar label="Stop progress" max={4} tone="success" value={3} />
        <CapacityBar label="Overbooked capacity" max={4} tone="danger" value={5} />
        <Timeline
          events={[
            {
              id: "origin",
              meta: "Completed 08:42",
              timestamp: "08:42",
              title: "Cape Town depot",
              tone: "success",
              visibility: "Driver-visible",
            },
            {
              id: "checkpoint",
              meta: "12 km away",
              selected: true,
              timestamp: "10:20",
              title: "Temperature checkpoint",
              tone: "warning",
              visibility: "Current stop",
            },
          ]}
          label="Stop progression"
          variant="stopProgress"
        />
        <Pagination
          label="Stop list pages"
          onNext={onNext}
          onPrevious={onPrevious}
          page={1}
          pageCount={3}
          rangeLabel="1-4 of 11"
          variant="compact"
        />
        <Pagination
          label="Loading stop pages"
          page={1}
          pageCount={3}
          rangeLabel="Loading records"
          state="loading"
          variant="compact"
        />
      </>,
    );

    const nextPageButtons = getAllByLabelText("Next page");
    const [activeNextPageButton, loadingNextPageButton] = nextPageButtons;
    if (activeNextPageButton === undefined || loadingNextPageButton === undefined) {
      throw new Error("Expected active and loading pagination next buttons");
    }

    await act(async () => {
      await fireEvent.press(getByLabelText("All"));
      await fireEvent.press(activeNextPageButton);
    });

    expect(onFilterChange).toHaveBeenCalledWith("all");
    expect(getByLabelText("Current 1").props["accessibilityState"]).toMatchObject({
      selected: true,
    });
    expect(getByLabelText("Stop filter").props["style"]).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          borderColor: lightMobileTheme.color.warning,
        }),
      ]),
    );
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onPrevious).toHaveBeenCalledTimes(0);
    expect(getByLabelText("Stop progress, 3 of 4, 75%")).toBeTruthy();
    expect(getByLabelText("Overbooked capacity, 5 of 4, 125%, over capacity")).toBeTruthy();
    expect(getByLabelText("Loading stop pages").props["accessibilityState"]).toMatchObject({
      busy: true,
    });
    expect(loadingNextPageButton.props["accessibilityState"]).toMatchObject({
      disabled: true,
    });
    expect(getByLabelText(/Temperature checkpoint/u).props["accessibilityState"]).toMatchObject({
      selected: true,
    });
    expect(getByText("1-4 of 11")).toBeTruthy();
  });

  it("renders mobile workflow lists for stops and checkpoints", async () => {
    const onStepSelect = jest.fn();

    const { getByLabelText, getByText } = await render(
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
            disabled: true,
            id: "store",
            meta: "Pending proof",
            status: "pending",
            title: "Stellenbosch store",
          },
        ]}
        variant="stopList"
      />,
    );

    expect(getByLabelText("Driver stop list")).toBeTruthy();
    expect(getByText("Completed")).toBeTruthy();
    expect(getByText("Current")).toBeTruthy();
    expect(getByLabelText(/Temperature checkpoint/u).props["accessibilityState"]).toMatchObject({
      selected: true,
    });
    expect(getByLabelText(/Stellenbosch store/u).props["accessibilityState"]).toMatchObject({
      disabled: true,
    });

    await act(async () => {
      await fireEvent.press(getByLabelText(/Temperature checkpoint/u));
    });

    expect(onStepSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "checkpoint", status: "current" }),
    );
  });

  it("renders mobile route map frame, markers, legend, and controls", async () => {
    const onFullscreen = jest.fn();

    const { getByLabelText, getByRole, getByText } = await render(
      <RouteMapFrame
        controls={
          <MapControls
            controls={[{ icon: "maximize", label: "Open fullscreen map", onPress: onFullscreen }]}
            label="Mobile map controls"
          />
        }
        label="Driver route strip"
        legend={
          <MapLegend
            items={[
              { id: "completed", label: "Completed", marker: "completed", tone: "success" },
              { id: "current", label: "Current stop", marker: "current", tone: "warning" },
            ]}
            label="Mobile route legend"
            variant="mobileCompact"
          />
        }
        variant="mobileRouteStrip"
      >
        <MapMarker label="Cape Town depot" tone="success" variant="completed" />
        <MapMarker label="Temperature checkpoint" selected tone="warning" variant="current" />
      </RouteMapFrame>,
    );

    const routeStrip = getByLabelText("Driver route strip");
    const routeStripStyle = StyleSheet.flatten(routeStrip.props["style"]) as ViewStyle;

    expect(routeStrip).toBeTruthy();
    expect(routeStripStyle.height).toBe(164);
    expect(getByLabelText("Cape Town depot")).toBeTruthy();
    expect(getByLabelText("Temperature checkpoint").props["accessibilityState"]).toMatchObject({
      selected: true,
    });
    expect(getByText("Completed")).toBeTruthy();
    expect(getByText("Current stop")).toBeTruthy();

    await act(async () => {
      await fireEvent.press(getByRole("button", { name: "Open fullscreen map" }));
    });

    expect(onFullscreen).toHaveBeenCalledTimes(1);
  });

  it("keeps shipment detail route maps compact around the native viewport", async () => {
    const { getByTestId } = await render(
      <RouteMapFrame
        label="Shipment detail route map"
        testID="shipment-route-map"
        variant="shipmentDetail"
      >
        <Text>Native map preview</Text>
      </RouteMapFrame>,
    );

    const routeFrameStyle = StyleSheet.flatten(
      getByTestId("shipment-route-map").props["style"],
    ) as ViewStyle;
    const viewportStyle = StyleSheet.flatten(
      getByTestId("shipment-route-map.viewport").props["style"],
    ) as ViewStyle;

    expect(routeFrameStyle.minHeight).toBe(0);
    expect(viewportStyle.minHeight).toBe(0);
    expect(viewportStyle.padding).toBe(0);
  });

  it("themes route map surfaces for dark mode", async () => {
    const { getByLabelText, getByTestId, getByText } = await render(
      <MobileThemeProvider mode="dark">
        <RouteMapFrame
          controls={
            <MapControls
              controls={[{ active: true, icon: "layers", label: "Toggle labels" }]}
              label="Mobile map controls"
            />
          }
          label="Driver route strip"
          legend={
            <MapLegend
              items={[{ id: "current", label: "Current stop", marker: "current" }]}
              label="Mobile route legend"
              variant="mobileCompact"
            />
          }
          testID="dark-route-frame"
          variant="mobileRouteStrip"
        >
          <MapMarker label="Temperature checkpoint" meta="Current" selected variant="current" />
        </RouteMapFrame>
      </MobileThemeProvider>,
    );

    expect(StyleSheet.flatten(getByTestId("dark-route-frame").props["style"])).toMatchObject({
      backgroundColor: darkMobileTheme.color.surfacePanel,
      borderColor: darkMobileTheme.color.border,
    });
    expect(StyleSheet.flatten(getByLabelText("Mobile route legend").props["style"])).toMatchObject({
      backgroundColor: darkMobileTheme.color.surfacePanelGlass,
      borderColor: darkMobileTheme.color.border,
    });
    expect(StyleSheet.flatten(getByText("Current").props["style"])).toMatchObject({
      color: darkMobileTheme.color.textMuted,
    });
  });

  it("renders mobile hero headers, metadata strips, and action cards", async () => {
    const onComplete = jest.fn();

    const { getByLabelText, getByRole, getByText } = await render(
      <>
        <HeroHeader
          badges={<Badge tone="warning">Temperature alert</Badge>}
          eyebrow="Active shipment"
          metadata={
            <MetadataStrip
              items={[
                { id: "risk", label: "Risk", tone: "warning", value: "Medium" },
                { id: "carrier", label: "Carrier", value: "ColdChain SA" },
              ]}
              label="Driver shipment metadata"
              variant="mobile"
            />
          }
          subtitle="Cape Town Depot to Stellenbosch Store"
          title="SP-1046"
          variant="mobile"
        />
        <ActionCard
          action={<Button onPress={onComplete}>Complete checkpoint</Button>}
          description="Temperature checkpoint"
          icon="flag"
          meta="12 km away"
          title="Next action"
          tone="primary"
          variant="workflow"
        />
      </>,
    );

    expect(getByLabelText("SP-1046")).toBeTruthy();
    expect(getByText("Active shipment")).toBeTruthy();
    expect(getByText("Risk")).toBeTruthy();
    expect(getByText("Medium")).toBeTruthy();
    expect(getByLabelText("Next action, Temperature checkpoint, 12 km away")).toBeTruthy();

    await act(async () => {
      await fireEvent.press(getByRole("button", { name: "Complete checkpoint" }));
    });

    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
