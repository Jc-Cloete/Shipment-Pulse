import {
  ActionCard,
  Avatar,
  Badge,
  BrandLockup,
  Button,
  CapacityBar,
  CheckboxField,
  CommandHint,
  DataTable,
  EmptyState,
  ErrorState,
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
  RouteMapFrame,
  SectionHeader,
  SegmentedControl,
  SideNav,
  Stack,
  StatusDot,
  SelectField,
  TextArea,
  TextInput,
  Timeline,
  TopBar,
  WorkflowList,
} from "@starter/ui-web";
import { ChartPanel, DoughnutChart, Sparkline, StackedBarChart } from "@starter/ui-web/charts";
import type { ReactNode } from "react";

export function ComponentGallery(): ReactNode {
  return (
    <Stack gap="lg">
      <Panel
        header={
          <SectionHeader
            description="Reusable app chrome pieces for customer, operations, and driver surfaces."
            title="Shell and navigation"
          />
        }
      >
        <TopBar
          actions={
            <>
              <CommandHint>Cmd K</CommandHint>
              <IconButton
                badge="3"
                badgeLabel="3 unread notifications"
                icon="bell"
                label="Notifications"
                variant="ghost"
              />
              <Avatar initials="AD" label="Admin Dispatcher" meta="Ops" state="impersonating" />
            </>
          }
          brand={<BrandLockup />}
          center={<StatusDot label="Live data" tone="success" />}
        />
        <SideNav
          aria-label="Gallery navigation"
          items={[
            {
              active: true,
              href: "#operations",
              icon: "gauge",
              id: "operations",
              label: "Operations",
            },
            {
              badge: "14",
              href: "#exceptions",
              icon: "alert",
              id: "exceptions",
              label: "Exceptions",
            },
            { href: "#settings", icon: "settings", id: "settings", label: "Settings" },
          ]}
          onCollapseToggle={() => undefined}
          variant="admin"
        />
      </Panel>
      <Stack gap="sm">
        <Button>Primary action</Button>
        <Button variant="secondary">Secondary action</Button>
        <Button variant="warning">Acknowledge delay</Button>
        <Button variant="destructive-outline">Arm cancellation</Button>
        <Button loading>Saving</Button>
        <IconButton icon="archive" label="Archive item" variant="secondary" />
        <CommandHint disabled>Cmd K unavailable</CommandHint>
      </Stack>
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
        actions={<Button variant="secondary">Back to operations</Button>}
        badges={
          <>
            <Badge tone="warning">At risk</Badge>
            <Badge tone="danger">Exception</Badge>
          </>
        }
        eyebrow="Shipment console"
        metadata={
          <MetadataStrip
            items={[
              { id: "mode", label: "Mode", value: "Road freight" },
              { id: "carrier", label: "Carrier", value: "ColdChain SA" },
              { id: "equipment", label: "Equipment", value: "Reefer 40" },
              { id: "updated", label: "Last update", tone: "warning", value: "4 min ago" },
            ]}
            label="Gallery shipment metadata"
            variant="grid"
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
        state="pending"
        title="Next action"
        tone="primary"
        variant="workflow"
      />
      <Panel
        header={
          <SectionHeader
            description="Shared stop, checkpoint, and workflow row patterns with status markers and selected rails."
            title="Workflow lists"
          />
        }
      >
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
        <WorkflowList
          label="Gallery checkpoint queue"
          steps={[
            {
              id: "reroute",
              meta: "Dispatcher review",
              status: "delayed",
              title: "Reroute approval",
              trailing: "8 min",
            },
            {
              id: "cold-chain",
              meta: "Sensor breach",
              status: "exception",
              title: "Cold-chain check",
              trailing: "High",
            },
          ]}
          variant="auditQueue"
        />
      </Panel>
      <Panel
        header={
          <SectionHeader
            description="Shared field wrappers for dispatcher and customer-safe workflows."
            title="Forms and workflow actions"
          />
        }
      >
        <TextInput
          defaultValue="SP-1046"
          helpText="Shared text input fixture."
          id="gallery-reference"
          label="Shipment reference"
          leadingIcon="route"
          pending
          trailingIcon="calendar"
        />
        <TextArea
          helpText="Visible to operations only."
          id="gallery-resolution-note"
          label="Internal resolution note"
          maxLength={280}
          pending
          required
          value="Temperature alert acknowledged at checkpoint."
          variant="operational"
        />
        <SelectField
          id="gallery-driver"
          label="Assign driver"
          leadingIcon="users"
          loading
          onValueChange={() => undefined}
          options={[
            { label: "Maya Naidoo", value: "driver-maya" },
            { label: "Leo Smith", value: "driver-leo" },
          ]}
          value="driver-maya"
        />
        <CheckboxField
          checked
          helpText="Queues a customer-visible update after resolution."
          id="gallery-customer-update"
          label="Send customer update"
          onCheckedChange={() => undefined}
          variant="confirmation"
        />
        <CheckboxField
          checked={false}
          disabled
          helpText="Disabled until the exception has an acknowledged resolution note."
          id="gallery-locked-customer-update"
          label="Customer update locked"
          variant="confirmation"
        />
        <FormActions align="end" label="Gallery workflow actions">
          <Button variant="secondary">Acknowledge</Button>
          <Button tone="danger">Resolve exception</Button>
        </FormActions>
      </Panel>
      <Panel
        header={
          <SectionHeader
            badge={<Badge tone="danger">14</Badge>}
            expanded={false}
            state="countChanged"
            title="Open exceptions"
          />
        }
      >
        <MetricStrip state="loading" stateMessage="Refreshing metrics">
          <MetricCard label="Open exceptions" state="selected" tone="danger" value="14" />
          <MetricCard label="On-time performance" state="loading" tone="success" value="91%" />
          <MetricCard label="Telemetry freshness" state="stale" tone="warning" value="4m" />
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
          label="Gallery open exception records"
          state="stale"
          stateMessage="Exception records last refreshed 4m ago"
        />
      </Panel>
      <Panel
        header={
          <SectionHeader
            description="Shared map shell primitives without product-specific route projection."
            title="Route map primitives"
          />
        }
      >
        <RouteMapFrame
          controls={
            <MapControls
              controls={[
                { icon: "plus", label: "Zoom route", variant: "zoom" },
                { active: true, icon: "layers", label: "Toggle route layers", variant: "layers" },
                { icon: "maximize", label: "Open full map", variant: "fullscreen" },
              ]}
              label="Gallery map controls"
            />
          }
          label="Gallery operations route map"
          legend={
            <MapLegend
              items={[
                { id: "driver", label: "Driver", marker: "driver", tone: "primary", value: "1" },
                {
                  id: "checkpoint",
                  label: "Checkpoint",
                  marker: "checkpoint",
                  tone: "info",
                  value: "3",
                },
                {
                  id: "exception",
                  label: "Exception",
                  marker: "exception",
                  tone: "danger",
                  value: "1",
                },
              ]}
              label="Gallery route legend"
              variant="operations"
            />
          }
          state="live"
          variant="operationsOverview"
        >
          <MapMarker label="Cape Town depot" meta="Origin" tone="success" variant="depot" />
          <MapMarker label="Maya driver" meta="12 km away" selected variant="driver" />
          <MapMarker
            label="Temperature alert"
            meta="High severity"
            tone="danger"
            variant="exception"
          />
          <MapMarker
            label="Stellenbosch customer"
            meta="ETA 14:20"
            tone="success"
            variant="customer"
          />
        </RouteMapFrame>
      </Panel>
      <Panel
        header={
          <SectionHeader
            description="Composable dashboard data surfaces with stable states and responsive chart shells."
            title="Data, charts, and timelines"
          />
        }
      >
        <SegmentedControl
          label="Gallery status filter"
          onValueChange={() => undefined}
          options={[
            { label: "All", value: "all" },
            { count: 14, label: "Exceptions", value: "exceptions" },
          ]}
          value="exceptions"
        />
        <DataTable
          caption="Gallery exception queue"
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
          ]}
        />
        <CapacityBar label="Maya driver capacity" max={8} tone="warning" value={6} />
        <CapacityBar label="Overbooked driver capacity" max={8} tone="danger" value={10} />
        <Pagination
          label="Gallery exception queue pagination"
          page={2}
          pageCount={5}
          rangeLabel="11-20 of 46"
          state="loading"
        />
        <Timeline
          events={[
            {
              id: "scan",
              meta: "Driver app",
              selected: true,
              timestamp: "12:42",
              title: "Checkpoint scanned",
              tone: "success",
              visibility: "Customer-visible",
            },
            {
              durationMs: 1860,
              id: "risk",
              meta: "Risk engine",
              timestamp: "12:43",
              title: "Temperature risk recalculated",
              tone: "danger",
              visibility: "Internal",
            },
          ]}
          label="Gallery audit waterfall"
          variant="telemetry"
        />
      </Panel>
      <ChartPanel
        legend={[
          { label: "High", tone: "danger", value: "8" },
          { label: "Medium", tone: "warning", value: "6" },
        ]}
        summary="14 shipments are currently at SLA risk."
        title="SLA risk"
      >
        <DoughnutChart
          centerLabel="At risk"
          centerValue="14"
          label="Gallery SLA risk distribution"
          segments={[
            { id: "high", label: "High", tone: "danger", value: 8 },
            { id: "medium", label: "Medium", tone: "warning", value: 6 },
          ]}
        />
      </ChartPanel>
      <ChartPanel title="Throughput" variant="wide">
        <StackedBarChart
          bars={[
            { delivered: 18, exceptions: 2, label: "08:00", scanned: 24 },
            { delivered: 21, exceptions: 4, label: "12:00", scanned: 30 },
          ]}
          label="Gallery shipment throughput"
          series={[
            { id: "scanned", label: "Scanned", tone: "primary" },
            { id: "delivered", label: "Delivered", tone: "success" },
            { id: "exceptions", label: "Exceptions", tone: "danger" },
          ]}
        />
        <Sparkline label="Gallery throughput trend" points={[18, 24, 21, 30, 28]} tone="success" />
      </ChartPanel>
      <Panel
        header={<SectionHeader title="Panel states" />}
        state="stale"
        stateMessage="Telemetry is 4 minutes old. Live updates will resume after reconnect."
      >
        <RecordList
          items={[
            {
              id: "panel-state-stale",
              meta: "Last sync 12:43",
              status: <StatusDot label="Stale data" tone="warning" />,
              title: "Route telemetry cache",
            },
          ]}
        />
      </Panel>
      <EmptyState title="Empty state" description="No records are available." />
      <ErrorState title="Error state" description="Retry the operation." />
      <LoadingState title="Loading state" description="Fetching records." />
    </Stack>
  );
}
