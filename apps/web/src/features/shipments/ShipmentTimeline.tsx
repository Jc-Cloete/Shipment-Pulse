import { formatDateTime } from "@starter/core";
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
        title="Customer-visible"
      />
      {showInternalEvents ? (
        <TimelineSection
          events={internalEvents}
          label="Internal operations timeline"
          title="Internal operations"
        />
      ) : null}
    </section>
  );
}

function TimelineSection({
  events,
  label,
  title,
}: {
  readonly events: readonly ShipmentTimelineEvent[];
  readonly label: string;
  readonly title: string;
}): ReactNode {
  return (
    <section aria-label={label} className={styles["panel"]}>
      <h3>{title}</h3>
      <ol className={styles["timelineList"]}>
        {events.map((event) => (
          <li className={styles["timelineItem"]} key={`${event.label}-${String(event.createdAt)}`}>
            <strong>{event.label}</strong>
            <span className={styles["timelineMeta"]}>{formatDateTime(event.createdAt)}</span>
            <span>{event.description}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
