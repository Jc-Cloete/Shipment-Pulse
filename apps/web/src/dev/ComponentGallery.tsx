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
import {
  AdminOperationsBoard,
  AdminShipmentConsole,
  type AdminDriverOption,
  type AdminOperationsView,
  type AdminShipmentDetailView,
} from "../features/admin-operations/index.js";
import {
  CustomerShipmentPortal,
  type CustomerShipmentSummary,
} from "../features/shipments/index.js";
import styles from "./ComponentGallery.module.css";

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
        <div className={styles["shellPreview"]}>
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
          <div className={styles["shellPreviewBody"]}>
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
            <div aria-hidden="true" className={styles["shellPreviewCanvas"]} />
          </div>
        </div>
      </Panel>
      <div className={styles["controlTray"]}>
        <Button>Primary action</Button>
        <Button variant="secondary">Secondary action</Button>
        <Button variant="warning">Acknowledge delay</Button>
        <Button variant="destructive-outline">Arm cancellation</Button>
        <Button loading>Saving</Button>
        <IconButton icon="archive" label="Archive item" variant="secondary" />
        <CommandHint disabled>Cmd K unavailable</CommandHint>
      </div>
      <div className={styles["badgeTray"]}>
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
      </div>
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
        title="Gallery SLA risk"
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
      <ChartPanel title="Gallery throughput" variant="wide">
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
        header={
          <SectionHeader
            description="Route-level components composed from the same shared primitives and deterministic data used by product tests."
            title="Product compositions"
          />
        }
      >
        <div className={styles["productStack"]}>
          <CustomerShipmentPortal
            onArchiveOrCancel={galleryAsyncAction}
            onCreate={galleryAsyncAction}
            shipments={galleryCustomerShipments}
            state="ready"
          />
          <AdminOperationsBoard
            driverOptions={galleryDriverOptions}
            onAssignShipment={galleryAsyncAction}
            operations={galleryOperationsView}
            state="ready"
          />
          <AdminShipmentConsole
            detail={galleryAdminShipmentDetail}
            driverOptions={galleryDriverOptions}
            onAcknowledgeException={galleryAsyncAction}
            onAddInternalNote={galleryAsyncAction}
            onAdjustEtaAndStatus={galleryAsyncAction}
            onAssignDriver={galleryAsyncAction}
            onBack={() => undefined}
            onResolveException={galleryAsyncAction}
            state="ready"
          />
        </div>
      </Panel>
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

function galleryAsyncAction(): Promise<void> {
  return Promise.resolve();
}

const galleryCustomerShipments: readonly CustomerShipmentSummary[] = [
  {
    currentEta: Date.UTC(2026, 0, 15, 12),
    deliveryWindowEnd: Date.UTC(2026, 0, 15, 13),
    deliveryWindowStart: Date.UTC(2026, 0, 15, 10),
    destinationName: "Stellenbosch Store",
    id: "gallery-shipment-booked",
    laneLabel: "Cape Town to Stellenbosch",
    originName: "Cape Town Depot",
    priority: "standard",
    referenceCode: "SP-BOOKED",
    riskLevel: "low",
    riskReason: "Booked inside delivery window",
    routePreview: [
      {
        coordinates: { latitude: -33.9189, longitude: 18.4233 },
        label: "Cape Town Depot",
        status: "pending",
      },
      {
        coordinates: { latitude: -33.9321, longitude: 18.8602 },
        label: "Stellenbosch Store",
        status: "pending",
      },
    ],
    status: "booked",
  },
  {
    currentEta: Date.UTC(2026, 0, 15, 15),
    customerVisibleException: "Traffic delay shared with customer",
    deliveryWindowEnd: Date.UTC(2026, 0, 15, 13),
    deliveryWindowStart: Date.UTC(2026, 0, 15, 10),
    destinationName: "Sandton Receiver",
    exceptionMarkers: [{ latitude: -26.13, longitude: 28.03, label: "Traffic delay" }],
    id: "gallery-shipment-delay",
    laneLabel: "Johannesburg to Sandton",
    originName: "Johannesburg Depot",
    priority: "expedited",
    referenceCode: "SP-DELAY",
    riskLevel: "medium",
    riskReason: "ETA is outside the committed window",
    routePreview: [
      {
        coordinates: { latitude: -26.2041, longitude: 28.0473 },
        label: "Johannesburg Depot",
        status: "completed",
      },
      {
        coordinates: { latitude: -26.1076, longitude: 28.0567 },
        label: "Sandton Receiver",
        status: "pending",
      },
    ],
    status: "delayed",
  },
  {
    currentEta: Date.UTC(2026, 0, 16, 11),
    customerVisibleException: "Customs hold reported",
    deliveryWindowEnd: Date.UTC(2026, 0, 16, 11),
    deliveryWindowStart: Date.UTC(2026, 0, 16, 9),
    destinationName: "Richards Bay Receiver",
    exceptionMarkers: [{ latitude: -29.2, longitude: 31.01, label: "Customs hold" }],
    id: "gallery-shipment-exception",
    laneLabel: "Durban to Richards Bay",
    originName: "Durban Depot",
    priority: "critical",
    referenceCode: "SP-EXCEPTION",
    riskLevel: "high",
    riskReason: "Customs hold is open",
    routePreview: [
      {
        coordinates: { latitude: -29.8587, longitude: 31.0218 },
        label: "Durban Depot",
        status: "completed",
      },
      {
        coordinates: { latitude: -28.7807, longitude: 32.0383 },
        label: "Richards Bay Receiver",
        status: "missed",
      },
    ],
    status: "exception",
  },
  {
    currentEta: Date.UTC(2026, 0, 13, 11),
    deliveryWindowEnd: Date.UTC(2026, 0, 13, 12),
    deliveryWindowStart: Date.UTC(2026, 0, 13, 10),
    destinationName: "Port Elizabeth Receiver",
    id: "gallery-shipment-delivered",
    laneLabel: "Cape Town to Port Elizabeth",
    originName: "Cape Town Depot",
    priority: "standard",
    referenceCode: "SP-DELIVERED",
    riskLevel: "none",
    riskReason: "Delivered with proof of delivery",
    routePreview: [
      {
        coordinates: { latitude: -33.9189, longitude: 18.4233 },
        label: "Cape Town Depot",
        status: "completed",
      },
      {
        coordinates: { latitude: -33.9608, longitude: 25.6022 },
        label: "Port Elizabeth Receiver",
        status: "completed",
      },
    ],
    status: "delivered",
  },
];

const galleryDriverOptions: readonly AdminDriverOption[] = [
  {
    displayName: "Maya Driver",
    userId: "driver-maya",
  },
  {
    displayName: "Leo Dispatcher",
    userId: "driver-leo",
  },
];

const galleryOperationsView: AdminOperationsView = {
  driverWorkload: [
    {
      activeShipmentCount: 3,
      displayName: "Maya Driver",
      userId: "driver-maya",
    },
    {
      activeShipmentCount: 7,
      displayName: "Leo Dispatcher",
      userId: "driver-leo",
    },
  ],
  exceptions: [
    {
      createdAt: Date.UTC(2026, 0, 15, 7),
      description: "Older high severity issue",
      id: "gallery-exception-high-old",
      kind: "vehicle_issue",
      referenceCode: "SP-HIGH-OLD",
      riskLevel: "high",
      severity: "high",
      shipmentId: "gallery-admin-shipment-risk",
      status: "open",
    },
    {
      createdAt: Date.UTC(2026, 0, 15, 8),
      description: "Newer temperature alert",
      id: "gallery-exception-high-new",
      kind: "temperature_alert",
      referenceCode: "SP-HIGH-NEW",
      riskLevel: "high",
      severity: "high",
      shipmentId: "gallery-admin-shipment-risk",
      status: "open",
    },
    {
      createdAt: Date.UTC(2026, 0, 15, 6),
      description: "Medium severity address issue",
      id: "gallery-exception-medium",
      kind: "address_issue",
      referenceCode: "SP-MEDIUM",
      riskLevel: "medium",
      severity: "medium",
      shipmentId: "gallery-admin-shipment-new",
      status: "acknowledged",
    },
  ],
  shipments: [
    {
      assignedDriverUserId: undefined,
      currentEta: Date.UTC(2026, 0, 15, 12),
      destinationName: "Stellenbosch Store",
      id: "gallery-admin-shipment-new",
      laneLabel: "Cape Town Depot to Stellenbosch Store",
      originName: "Cape Town Depot",
      referenceCode: "SP-NEW",
      riskLevel: "low",
      riskReason: "Ready for assignment",
      routePreview: [
        {
          coordinates: { latitude: -33.9189, longitude: 18.4233 },
          label: "Cape Town Depot",
          status: "pending",
        },
        {
          coordinates: { latitude: -33.9321, longitude: 18.8602 },
          label: "Stellenbosch Store",
          status: "pending",
        },
      ],
      status: "booked",
      updatedAt: Date.UTC(2026, 0, 15, 9),
    },
    {
      assignedDriverUserId: "driver-maya",
      currentEta: Date.UTC(2026, 0, 15, 15),
      destinationName: "Knysna Waterfront",
      id: "gallery-admin-shipment-risk",
      laneLabel: "George DC to Knysna Waterfront",
      originName: "George DC",
      referenceCode: "SP-RISK",
      riskLevel: "high",
      riskReason: "High severity exception is open",
      routePreview: [
        {
          coordinates: { latitude: -33.9648, longitude: 22.4617 },
          label: "George DC",
          status: "completed",
        },
        {
          coordinates: { latitude: -34.0351, longitude: 23.0471 },
          label: "Knysna Waterfront",
          status: "missed",
        },
      ],
      status: "exception",
      updatedAt: Date.UTC(2026, 0, 15, 10),
    },
    {
      assignedDriverUserId: "driver-leo",
      currentEta: Date.UTC(2026, 0, 14, 15),
      destinationName: "Port Elizabeth Receiver",
      id: "gallery-admin-shipment-delivered",
      laneLabel: "Cape Town Depot to Port Elizabeth Receiver",
      originName: "Cape Town Depot",
      referenceCode: "SP-CLOSED",
      riskLevel: "none",
      riskReason: "Delivered with proof of delivery",
      routePreview: [
        {
          coordinates: { latitude: -33.9189, longitude: 18.4233 },
          label: "Cape Town Depot",
          status: "completed",
        },
        {
          coordinates: { latitude: -33.9608, longitude: 25.6022 },
          label: "Port Elizabeth Receiver",
          status: "completed",
        },
      ],
      status: "delivered",
      updatedAt: Date.UTC(2026, 0, 14, 15),
    },
  ],
};

const galleryAdminShipmentDetail: AdminShipmentDetailView = {
  assignedDriverUserId: "driver-maya",
  currentEta: Date.UTC(2026, 0, 15, 15),
  destinationName: "Knysna Waterfront",
  events: [
    {
      createdAt: Date.UTC(2026, 0, 15, 8),
      description: "Customer can see this update.",
      label: "Customer update",
      visibility: "customer",
    },
    {
      createdAt: Date.UTC(2026, 0, 15, 8, 30),
      description: "Ops note: hold at checkpoint until supervisor review.",
      label: "Internal note",
      visibility: "internal",
    },
    {
      createdAt: Date.UTC(2026, 0, 15, 8, 45),
      description: "Vehicle issue before final delivery.",
      label: "Exception opened",
      visibility: "internal",
    },
  ],
  exceptions: galleryOperationsView.exceptions.filter(
    (exception) => exception.shipmentId === "gallery-admin-shipment-risk",
  ),
  id: "gallery-admin-shipment-risk",
  laneLabel: "George DC to Knysna Waterfront",
  originName: "George DC",
  priority: "critical",
  referenceCode: "SP-RISK",
  riskLevel: "high",
  riskReason: "High severity exception is open",
  routePreview: [
    {
      coordinates: { latitude: -33.9648, longitude: 22.4617 },
      label: "George DC",
      status: "completed",
    },
    {
      coordinates: { latitude: -34.0351, longitude: 23.0471 },
      label: "Knysna Waterfront",
      status: "missed",
    },
  ],
  status: "exception",
  updatedAt: Date.UTC(2026, 0, 15, 10),
};
