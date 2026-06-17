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
        <Metric label="Active" value={metrics.activeCount} />
        <Metric label="In transit" value={metrics.inTransitCount} />
        <Metric label="At risk" value={metrics.atRiskCount} />
        <Metric label="Delivered this week" value={metrics.deliveredThisWeekCount} />
      </div>
      <div className={styles["chartGrid"]}>
        <BarChart data={statusDistribution} title="Status distribution" />
        <BarChart data={exceptionMix} title="Exception mix" />
        <div className={styles["panel"]}>
          <h3>On-time rate</h3>
          <div aria-label={`${String(metrics.onTimeRate)}% on-time`} className={styles["chart"]}>
            <div className={styles["barTrack"]}>
              <span
                className={`${styles["bar"] ?? ""} ${styles["toneSuccess"] ?? ""}`}
                style={{ width: `${String(Math.max(0, Math.min(100, metrics.onTimeRate)))}%` }}
              />
            </div>
            <span className={styles["metricValue"]}>{metrics.onTimeRate}%</span>
          </div>
        </div>
        <BarChart data={slaRisk} title="SLA risk" />
      </div>
    </section>
  );
}

function Metric({ label, value }: { readonly label: string; readonly value: number }): ReactNode {
  return (
    <div aria-label={`${label}: ${String(value)}`} className={styles["metric"]}>
      <span className={styles["metricValue"]}>{value}</span>
      <span className={styles["metricLabel"]}>{label}</span>
    </div>
  );
}

function BarChart({
  data,
  title,
}: {
  readonly data: readonly ShipmentChartDatum[];
  readonly title: string;
}): ReactNode {
  const maxCount = Math.max(1, ...data.map((item) => item.count));

  return (
    <div className={styles["panel"]}>
      <h3>{title}</h3>
      <div className={styles["chart"]}>
        {data.map((item) => (
          <div className={styles["barRow"]} key={item.label}>
            <span className={styles["chartMeta"]}>{item.label}</span>
            <span className={styles["barTrack"]}>
              <span
                className={`${styles["bar"] ?? ""} ${toneClassName(item.tone)}`}
                style={{ width: `${String(Math.max(6, (item.count / maxCount) * 100))}%` }}
              />
            </span>
            <strong>{item.count}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function toneClassName(tone: ShipmentChartDatum["tone"]): string {
  if (tone === "danger") {
    return styles["toneDanger"] ?? "";
  }

  if (tone === "info") {
    return styles["toneInfo"] ?? "";
  }

  if (tone === "success") {
    return styles["toneSuccess"] ?? "";
  }

  if (tone === "warning") {
    return styles["toneWarning"] ?? "";
  }

  return styles["toneNeutral"] ?? "";
}
