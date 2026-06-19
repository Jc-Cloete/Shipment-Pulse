import {
  ChartPanel,
  DoughnutChart,
  type ChartLegendItem,
  type ChartSegment,
} from "@starter/ui-web/charts";
import { Icon, type IconName } from "@starter/ui-web";
import type { ReactNode } from "react";
import styles from "./shipment-components.module.css";
import type { ShipmentChartDatum, ShipmentMetricSummary } from "./shipment-types.js";

export type ShipmentMetricsProps = {
  readonly exceptionMix: readonly ShipmentChartDatum[];
  readonly metrics: ShipmentMetricSummary;
  readonly slaRisk: readonly ShipmentChartDatum[];
  readonly statusDistribution: readonly ShipmentChartDatum[];
};

export function ShipmentMetrics({
  exceptionMix,
  metrics,
  slaRisk,
  statusDistribution,
}: ShipmentMetricsProps): ReactNode {
  return (
    <section className={styles["section"]}>
      <div className={styles["metricsGrid"]}>
        <Metric icon="package" label="Active" value={metrics.activeCount} />
        <Metric icon="navigation" label="In transit" value={metrics.inTransitCount} />
        <Metric icon="alert" label="At risk" value={metrics.atRiskCount} />
        <Metric icon="check" label="Delivered this week" value={metrics.deliveredThisWeekCount} />
      </div>
      <div className={styles["chartGrid"]}>
        <ChartPanel
          legend={chartLegend(statusDistribution, "No statuses")}
          summary={`${String(totalCount(statusDistribution))} visible shipments by current status.`}
          title="Status distribution"
          variant="compact"
        >
          <DoughnutChart
            centerLabel="Shipments"
            centerValue={String(totalCount(statusDistribution))}
            label="Status distribution chart"
            segments={chartSegments(statusDistribution, "No statuses")}
          />
        </ChartPanel>
        <ChartPanel
          legend={chartLegend(exceptionMix, "No exceptions")}
          summary={`${String(totalCount(exceptionMix))} active customer-visible exception signals.`}
          title="Exception mix"
          variant="compact"
        >
          <DoughnutChart
            centerLabel="Exceptions"
            centerValue={String(totalCount(exceptionMix))}
            label="Exception mix chart"
            segments={chartSegments(exceptionMix, "No exceptions")}
          />
        </ChartPanel>
        <ChartPanel
          legend={[
            {
              label: "On time",
              tone: "success",
              value: `${String(clampedRate(metrics.onTimeRate))}%`,
            },
            {
              label: "At risk",
              tone: "warning",
              value: `${String(100 - clampedRate(metrics.onTimeRate))}%`,
            },
          ]}
          summary={`${String(clampedRate(metrics.onTimeRate))}% of visible shipments are currently on time.`}
          title="On-time rate"
          variant="compact"
        >
          <DoughnutChart
            centerLabel="On time"
            centerValue={`${String(clampedRate(metrics.onTimeRate))}%`}
            label="On-time rate chart"
            segments={[
              {
                id: "on-time",
                label: "On time",
                tone: "success",
                value: clampedRate(metrics.onTimeRate),
              },
              {
                id: "at-risk",
                label: "At risk",
                tone: "warning",
                value: 100 - clampedRate(metrics.onTimeRate),
              },
            ]}
          />
        </ChartPanel>
        <ChartPanel
          legend={chartLegend(slaRisk, "No SLA risk")}
          summary={`${String(totalCount(slaRisk.filter((item) => item.label !== "None")))} shipments need SLA attention.`}
          title="SLA risk"
          variant="compact"
        >
          <DoughnutChart
            centerLabel="At risk"
            centerValue={String(totalCount(slaRisk.filter((item) => item.label !== "None")))}
            label="SLA risk distribution chart"
            segments={chartSegments(slaRisk, "No SLA risk")}
          />
        </ChartPanel>
      </div>
    </section>
  );
}

function Metric({
  icon,
  label,
  value,
}: {
  readonly icon: IconName;
  readonly label: string;
  readonly value: number;
}): ReactNode {
  return (
    <div aria-label={`${label}: ${String(value)}`} className={styles["metric"]}>
      <Icon aria-hidden="true" className={styles["metricIcon"]} name={icon} size={18} />
      <span className={styles["metricValue"]}>{value}</span>
      <span className={styles["metricLabel"]}>{label}</span>
    </div>
  );
}

function chartSegments(
  data: readonly ShipmentChartDatum[],
  emptyLabel: string,
): readonly ChartSegment[] {
  if (data.length === 0 || totalCount(data) === 0) {
    return [{ id: "empty", label: emptyLabel, tone: "neutral", value: 1 }];
  }

  return data.map((item) => ({
    id: item.label.toLowerCase().replaceAll(" ", "-"),
    label: item.label,
    tone: item.tone,
    value: item.count,
  }));
}

function chartLegend(
  data: readonly ShipmentChartDatum[],
  emptyLabel: string,
): readonly ChartLegendItem[] {
  if (data.length === 0 || totalCount(data) === 0) {
    return [{ label: emptyLabel, tone: "neutral", value: "0" }];
  }

  return data.map((item) => ({
    label: item.label,
    tone: item.tone,
    value: String(item.count),
  }));
}

function totalCount(data: readonly ShipmentChartDatum[]): number {
  return data.reduce((total, item) => total + item.count, 0);
}

function clampedRate(value: number): number {
  return Math.max(0, Math.min(100, value));
}
