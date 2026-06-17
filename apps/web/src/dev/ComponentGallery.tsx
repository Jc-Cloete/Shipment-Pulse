import {
  Avatar,
  Badge,
  BrandLockup,
  Button,
  CommandHint,
  EmptyState,
  ErrorState,
  IconButton,
  LoadingState,
  MetricCard,
  MetricStrip,
  Panel,
  RecordList,
  SectionHeader,
  SideNav,
  Stack,
  StatusDot,
  TextInput,
  TopBar,
} from "@starter/ui-web";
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
              <IconButton icon="bell" label="Notifications" variant="ghost" />
              <Avatar initials="AD" label="Admin Dispatcher" meta="Ops" />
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
          variant="admin"
        />
      </Panel>
      <Stack gap="sm">
        <Button>Primary action</Button>
        <Button variant="secondary">Secondary action</Button>
        <Button loading>Saving</Button>
        <IconButton icon="archive" label="Archive item" variant="secondary" />
      </Stack>
      <TextInput id="gallery-name" label="Project name" helpText="Shared text input fixture." />
      <Panel
        header={<SectionHeader badge={<Badge tone="danger">14</Badge>} title="Open exceptions" />}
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
      </Panel>
      <EmptyState title="Empty state" description="No records are available." />
      <ErrorState title="Error state" description="Retry the operation." />
      <LoadingState title="Loading state" description="Fetching records." />
    </Stack>
  );
}
