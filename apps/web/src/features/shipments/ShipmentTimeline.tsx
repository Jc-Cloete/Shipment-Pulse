import { formatDateTime } from "@starter/core";
import { Panel, SectionHeader, Timeline } from "@starter/ui-web";
import type { ReactNode } from "react";
import styles from "./shipment-components.module.css";
import type { ShipmentTimelineEvent } from "./shipment-types.js";

export type ShipmentTimelineProps = {
  readonly events: readonly ShipmentTimelineEvent[];
  readonly showInternalEvents?: boolean | undefined;
};

export function ShipmentTimeline({
  events,
  showInternalEvents = true,
}: ShipmentTimelineProps): ReactNode {
  const customerEvents = events.filter((event) => event.visibility === "customer");
  const internalEvents = events.filter((event) => event.visibility === "internal");

  return (
    <section className={styles["timelineGrid"]}>
      <TimelineSection
        events={customerEvents}
        label="Customer-visible timeline"
        icon="user"
        title="Customer-visible"
      />
      {showInternalEvents ? (
        <TimelineSection
          events={internalEvents}
          label="Internal operations timeline"
          icon="clipboard"
          title="Internal operations"
        />
      ) : null}
    </section>
  );
}

function TimelineSection({
  events,
  label,
  icon,
  title,
}: {
  readonly events: readonly ShipmentTimelineEvent[];
  readonly label: string;
  readonly icon: "clipboard" | "user";
  readonly title: string;
}): ReactNode {
  return (
    <Panel aria-label={label} header={<SectionHeader icon={icon} title={title} />}>
      <Timeline
        events={events.map((event, index) => ({
          id: `${event.label}-${event.visibility}-${String(event.createdAt)}-${String(index)}`,
          meta: event.description,
          timestamp: formatDateTime(event.createdAt),
          title: event.label,
          tone: event.visibility === "customer" ? "success" : "info",
          visibility: event.visibility === "customer" ? "Customer-visible" : "Internal",
        }))}
        label={label}
        variant={events.every((event) => event.visibility === "customer") ? "customer" : "internal"}
      />
    </Panel>
  );
}
