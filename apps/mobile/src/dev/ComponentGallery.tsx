import {
  ActionCard,
  Badge,
  BottomTabBar,
  Button,
  CapacityBar,
  CheckboxField,
  CommandHint,
  Container,
  EmptyState,
  ErrorState,
  FormActions,
  LoadingState,
  IconButton,
  MapControls,
  MapLegend,
  MapMarker,
  HeroHeader,
  MetadataStrip,
  MetricCard,
  MetricStrip,
  MobileAppHeader,
  Pagination,
  Panel,
  RecordList,
  RouteMapFrame,
  SectionHeader,
  SegmentedControl,
  SelectField,
  Screen,
  Stack,
  TextArea,
  TextInput,
  Timeline,
  WorkflowList,
} from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { mobileConfig } from "../config/mobile-env";
import { useTheme } from "../theme/ThemeProvider";

export function ComponentGallery(): ReactNode {
  const { resolvedMode } = useTheme();

  if (mobileConfig.appEnv !== "local" && mobileConfig.appEnv !== "test") {
    return (
      <Screen mode={resolvedMode}>
        <Container>
          <ErrorState title="Unavailable" description="The component gallery is local/test only." />
        </Container>
      </Screen>
    );
  }

  return (
    <Screen mode={resolvedMode}>
      <Container>
        <Stack gap="lg">
          <Text>Mobile components</Text>
          <MobileAppHeader
            actions={<IconButton icon="bell" label="Notifications" variant="ghost" />}
            menu={{ label: "Open menu", onPress: () => undefined }}
          />
          <BottomTabBar
            accessibilityLabel="Gallery driver bottom navigation"
            centralAction={{
              icon: "camera",
              label: "Scan",
              onPress: () => undefined,
            }}
            items={[
              {
                active: true,
                icon: "truck",
                id: "shipment",
                label: "Shipment",
                onPress: () => undefined,
              },
              {
                icon: "route",
                id: "stops",
                label: "Stops",
                onPress: () => undefined,
              },
              {
                badge: "2",
                icon: "bell",
                id: "messages",
                label: "Messages",
                onPress: () => undefined,
              },
              {
                icon: "more",
                id: "more",
                label: "More",
                onPress: () => undefined,
              },
            ]}
          />
          <Button>Primary action</Button>
          <Button variant="secondary">Secondary action</Button>
          <Button variant="warning">Acknowledge delay</Button>
          <Button variant="destructive-outline">Arm cancellation</Button>
          <IconButton
            badge="3"
            badgeLabel="3 unread messages"
            icon="bell"
            label="Notifications"
            variant="ghost"
          />
          <CommandHint disabled>Offline shortcut unavailable</CommandHint>
          <Stack gap="sm">
            <Badge state="selected" tone="primary">
              Selected route
            </Badge>
            <Badge state="live" tone="success">
              Live telemetry
            </Badge>
            <Badge state="stale" tone="warning">
              Stale 4m
            </Badge>
            <Badge state="disabled" tone="neutral">
              Archived
            </Badge>
          </Stack>
          <HeroHeader
            badges={<Badge tone="warning">Temperature alert</Badge>}
            eyebrow="Active shipment"
            metadata={
              <MetadataStrip
                items={[
                  { id: "risk", label: "Risk", tone: "warning", value: "Medium" },
                  { id: "carrier", label: "Carrier", value: "ColdChain SA" },
                  { id: "equipment", label: "Equipment", value: "Reefer 40" },
                ]}
                label="Gallery driver shipment metadata"
                variant="mobile"
              />
            }
            subtitle="Cape Town Depot to Stellenbosch Store"
            title="SP-1046"
            variant="mobile"
          />
          <Panel
            header={<SectionHeader expanded={false} state="countChanged" title="Metric states" />}
          >
            <MetricStrip
              accessibilityLabel="Gallery shipment metrics"
              state="loading"
              stateMessage="Refreshing metrics"
            >
              <MetricCard label="Open exceptions" state="selected" tone="danger" value="14" />
              <MetricCard label="On-time performance" state="loading" tone="success" value="91%" />
              <MetricCard label="Telemetry freshness" state="stale" tone="warning" value="4m" />
            </MetricStrip>
          </Panel>
          <ActionCard
            action={<Button>Complete checkpoint</Button>}
            description="Temperature checkpoint"
            icon="flag"
            meta="12 km away"
            state="selected"
            title="Next action"
            tone="primary"
            variant="workflow"
          />
          <Panel
            header={
              <SectionHeader
                badge={<Badge tone="danger">Issue</Badge>}
                title="Driver form controls"
              />
            }
          >
            <SelectField
              id="gallery-issue-kind"
              label="Issue kind"
              leadingIcon="thermometer"
              loading
              onValueChange={() => undefined}
              options={[
                { label: "Traffic delay", value: "traffic_delay" },
                { label: "Temperature alert", value: "temperature_alert" },
              ]}
              value="traffic_delay"
            />
            <SelectField
              id="gallery-severity"
              label="Severity"
              onValueChange={() => undefined}
              options={[
                { label: "Medium", value: "medium" },
                { label: "High", value: "high" },
              ]}
              value="high"
              variant="danger"
            />
            <TextArea
              helpText="Keep notes safe for dispatcher review."
              id="gallery-issue-note"
              label="Issue note"
              maxLength={160}
              pending
              value="Traffic queue near checkpoint."
              variant="operational"
            />
            <TextInput
              id="gallery-recipient"
              label="Recipient"
              leadingIcon="user"
              pending
              value="Casey Receiver"
            />
            <CheckboxField
              checked
              helpText="Updates sync after connectivity returns."
              id="gallery-queue-customer-update"
              label="Queue customer update"
              onCheckedChange={() => undefined}
              variant="confirmation"
            />
            <CheckboxField
              checked={false}
              disabled
              helpText="Enabled after the issue note is valid."
              id="gallery-locked-customer-update"
              label="Customer update locked"
              variant="confirmation"
            />
            <FormActions label="Gallery driver issue actions">
              <Button variant="danger">Submit issue</Button>
            </FormActions>
          </Panel>
          <Panel
            header={
              <SectionHeader
                badge={<Badge tone="success">Synced</Badge>}
                title="Driver route strip"
              />
            }
          >
            <RouteMapFrame
              controls={
                <MapControls
                  controls={[{ icon: "maximize", label: "Open fullscreen route" }]}
                  label="Gallery mobile map controls"
                />
              }
              label="Gallery driver route strip"
              legend={
                <MapLegend
                  items={[
                    { id: "completed", label: "Completed", marker: "completed", tone: "success" },
                    { id: "current", label: "Current stop", marker: "current", tone: "warning" },
                    { id: "pending", label: "Pending", marker: "pending", tone: "neutral" },
                  ]}
                  label="Gallery mobile route legend"
                  variant="mobileCompact"
                />
              }
              variant="mobileRouteStrip"
            >
              <MapMarker label="Cape Town depot" tone="success" variant="completed" />
              <MapMarker
                label="Temperature checkpoint"
                meta="12 km away"
                selected
                tone="warning"
                variant="current"
              />
              <MapMarker label="Stellenbosch customer" tone="neutral" variant="pending" />
            </RouteMapFrame>
          </Panel>
          <Panel
            header={
              <SectionHeader
                badge={<Badge tone="warning">1 current</Badge>}
                title="Stop progression"
              />
            }
          >
            <SegmentedControl
              label="Stop filter"
              onValueChange={() => undefined}
              options={[
                { label: "All", value: "all" },
                { count: 1, label: "Current", value: "current" },
              ]}
              value="current"
              variant="risk"
            />
            <CapacityBar label="Stop progress" max={4} tone="success" value={3} />
            <CapacityBar label="Overbooked capacity" max={4} tone="danger" value={5} />
            <WorkflowList
              label="Gallery driver stop list"
              onStepSelect={() => undefined}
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
                  meta: "POD required",
                  status: "pending",
                  title: "Stellenbosch store",
                  trailing: "34 km",
                },
              ]}
              variant="stopList"
            />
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
              page={1}
              pageCount={3}
              rangeLabel="1-4 of 11"
              state="pending"
              variant="compact"
            />
          </Panel>
          <Panel
            header={<SectionHeader title="Panel states" />}
            state="loading"
            stateMessage="Refreshing route telemetry."
          >
            <RecordList
              accessibilityLabel="Gallery route telemetry records"
              items={[
                {
                  id: "panel-state-loading",
                  meta: "Sync in progress",
                  status: <Badge tone="info">Live</Badge>,
                  title: "Driver route telemetry",
                },
              ]}
              state="loading"
              stateMessage="Refreshing route records"
            />
          </Panel>
          <EmptyState title="Empty state" description="No records are available." />
          <ErrorState title="Error state" description="A recoverable error is visible." />
          <LoadingState title="Loading state" description="The app is waiting for data." />
        </Stack>
      </Container>
    </Screen>
  );
}
