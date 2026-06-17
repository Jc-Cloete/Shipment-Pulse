import { act, fireEvent, render } from "@testing-library/react-native";
import {
  Avatar,
  Badge,
  BottomTabBar,
  BrandLockup,
  Button,
  CommandHint,
  EnvironmentBadge,
  MetricCard,
  MetricStrip,
  MobileAppHeader,
  Panel,
  RecordList,
  SectionHeader,
  StatusDot,
  TextInput,
  ThemeControl,
  lightMobileTheme,
} from "./index";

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

  it("renders composable operational panels, badges, metrics, and records", async () => {
    const { getAllByText, getByLabelText, getByText } = await render(
      <Panel
        footer={<Button variant="secondary">View all</Button>}
        header={<SectionHeader badge={<Badge tone="danger">14</Badge>} title="Open exceptions" />}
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
    expect(getByText("91%")).toBeTruthy();
    expect(getByText("SP-1046 Temperature alert")).toBeTruthy();
    expect(getByLabelText("High severity")).toBeTruthy();
  });

  it("renders mobile shell header and bottom tab primitives", async () => {
    const onScan = jest.fn();
    const onMessages = jest.fn();

    const { getByLabelText, getByRole, getByText } = await render(
      <>
        <MobileAppHeader
          actions={
            <>
              <CommandHint>Synced</CommandHint>
              <Avatar initials="MD" label="Maya Driver" />
            </>
          }
          brand={<BrandLockup variant="compact" />}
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
    expect(getByLabelText("Maya Driver")).toBeTruthy();
    expect(getByLabelText("Shipment tab")).toBeTruthy();
    expect(getByLabelText("Messages tab, 2 updates")).toBeTruthy();

    await act(async () => {
      await fireEvent.press(getByRole("button", { name: "Scan" }));
      await fireEvent.press(getByLabelText("Messages tab, 2 updates"));
    });

    expect(onScan).toHaveBeenCalledTimes(1);
    expect(onMessages).toHaveBeenCalledTimes(1);
  });
});
