import type {
  ChartLegendItemContract,
  ChartPanelVariant,
  ComponentTone,
} from "@starter/ui-contracts";
import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge, Panel, SectionHeader } from "./primitives.js";
import styles from "./primitives.module.css";

export type ChartLegendItem = ChartLegendItemContract;

export type ChartPanelProps = {
  readonly children: ReactNode;
  readonly legend?: readonly ChartLegendItem[] | undefined;
  readonly subtitle?: ReactNode | undefined;
  readonly summary?: ReactNode | undefined;
  readonly title: ReactNode;
  readonly variant?: ChartPanelVariant | undefined;
};

export function ChartPanel({
  children,
  legend,
  subtitle,
  summary,
  title,
  variant = "standard",
}: ChartPanelProps): ReactNode {
  return (
    <Panel
      className={css("chartPanel")}
      header={<SectionHeader description={subtitle} title={title} />}
      variant={variant === "telemetry" ? "raised" : "standard"}
    >
      {summary === undefined ? null : <p className={css("chartSummary")}>{summary}</p>}
      <div className={classNames(css("chartViewport"), css(`chartViewport-${variant}`))}>
        {children}
      </div>
      {legend === undefined ? null : <ChartLegend items={legend} />}
    </Panel>
  );
}

export type ChartSegment = {
  readonly id: string;
  readonly label: string;
  readonly tone: ComponentTone;
  readonly value: number;
};

export type DoughnutChartProps = {
  readonly centerLabel?: string | undefined;
  readonly centerValue?: string | undefined;
  readonly label: string;
  readonly segments: readonly ChartSegment[];
};

export function DoughnutChart({
  centerLabel,
  centerValue,
  label,
  segments,
}: DoughnutChartProps): ReactNode {
  return (
    <div aria-label={label} className={css("chartVisual")} role="img">
      <ChartFrame>
        {({ height, width }) => (
          <PieChart height={height} margin={{ bottom: 8, left: 8, right: 8, top: 8 }} width={width}>
            <Pie
              animationDuration={chartAnimationDurationMs}
              cx="50%"
              cy="50%"
              data={segments.map((segment) => ({ ...segment, fill: toneHex(segment.tone) }))}
              dataKey="value"
              innerRadius="62%"
              isAnimationActive
              nameKey="label"
              outerRadius="88%"
              paddingAngle={2}
            />
            <Tooltip
              content={<ChartTooltipContent ariaLabel={label} />}
              wrapperStyle={tooltipWrapperStyle}
            />
          </PieChart>
        )}
      </ChartFrame>
      {centerValue === undefined ? null : (
        <span aria-hidden="true" className={css("doughnutCenter")}>
          <span className={css("doughnutCenterValue")}>{centerValue}</span>
          {centerLabel === undefined ? null : (
            <span className={css("doughnutCenterLabel")}>{centerLabel}</span>
          )}
        </span>
      )}
    </div>
  );
}

export type StackedBarSeries = {
  readonly id: string;
  readonly label: string;
  readonly tone: ComponentTone;
};

export type StackedBarDatum = {
  readonly label: string;
  readonly [seriesId: string]: number | string;
};

export type StackedBarChartProps = {
  readonly bars: readonly StackedBarDatum[];
  readonly label: string;
  readonly series: readonly StackedBarSeries[];
};

export function StackedBarChart({ bars, label, series }: StackedBarChartProps): ReactNode {
  return (
    <div aria-label={label} className={css("chartVisual")} role="img">
      <ChartFrame>
        {({ height, width }) => (
          <BarChart
            data={bars}
            height={height}
            margin={{ bottom: 8, left: 0, right: 12, top: 8 }}
            width={width}
          >
            <CartesianGrid stroke="rgba(148, 163, 184, 0.22)" vertical={false} />
            <XAxis dataKey="label" stroke="#94a3b8" tickLine={false} />
            <YAxis stroke="#94a3b8" tickLine={false} width={32} />
            <Tooltip
              content={<ChartTooltipContent ariaLabel={label} />}
              cursor={{ fill: "rgba(148, 163, 184, 0.12)" }}
              wrapperStyle={tooltipWrapperStyle}
            />
            {series.map((item) => (
              <Bar dataKey={item.id} fill={toneHex(item.tone)} key={item.id} stackId="throughput" />
            ))}
          </BarChart>
        )}
      </ChartFrame>
      <ChartLegend
        className={css("chartInlineLegend")}
        items={series.map((item) => ({ label: item.label, tone: item.tone }))}
      />
    </div>
  );
}

export type SparklineProps = {
  readonly label: string;
  readonly points: readonly number[];
  readonly tone?: ComponentTone | undefined;
};

export function Sparkline({ label, points, tone = "primary" }: SparklineProps): ReactNode {
  const data = points.map((value, index) => ({ index, value }));

  return (
    <div aria-label={label} className={css("sparkline")} role="img">
      <ChartFrame>
        {({ height, width }) => (
          <LineChart
            data={data}
            height={height}
            margin={{ bottom: 4, left: 4, right: 4, top: 4 }}
            width={width}
          >
            <Line
              animationDuration={chartAnimationDurationMs}
              dataKey="value"
              dot={false}
              isAnimationActive
              stroke={toneHex(tone)}
              strokeWidth={2}
              type="monotone"
            />
            <Tooltip
              content={<ChartTooltipContent ariaLabel={label} compact />}
              cursor={{ stroke: "rgba(148, 163, 184, 0.32)", strokeWidth: 1 }}
              wrapperStyle={tooltipWrapperStyle}
            />
          </LineChart>
        )}
      </ChartFrame>
    </div>
  );
}

export type ChartTooltipPayloadItem = {
  readonly color?: string | undefined;
  readonly dataKey?: string | number | undefined;
  readonly fill?: string | undefined;
  readonly name?: string | number | undefined;
  readonly payload?: { readonly label?: string | number | undefined } | undefined;
  readonly value?: string | number | readonly (string | number)[] | undefined;
};

export type ChartTooltipContentProps = {
  readonly active?: boolean | undefined;
  readonly ariaLabel?: string | undefined;
  readonly compact?: boolean | undefined;
  readonly label?: string | number | undefined;
  readonly payload?: readonly ChartTooltipPayloadItem[] | undefined;
};

export function ChartTooltipContent({
  active,
  ariaLabel,
  compact = false,
  label,
  payload,
}: ChartTooltipContentProps): ReactNode {
  const visiblePayload = (payload ?? []).filter((item) => item.value !== undefined);

  if (active !== true || visiblePayload.length === 0) {
    return null;
  }

  const resolvedLabel = ariaLabel ?? formatTooltipValue(label ?? visiblePayload[0]?.payload?.label);

  return (
    <div
      aria-label={resolvedLabel}
      className={css("chartTooltip")}
      data-compact={compact ? "true" : "false"}
      role="tooltip"
    >
      {resolvedLabel.length === 0 ? null : (
        <p className={css("chartTooltipLabel")}>{resolvedLabel}</p>
      )}
      <ul className={css("chartTooltipList")}>
        {visiblePayload.map((item, index) => (
          <li
            className={css("chartTooltipItem")}
            key={`${formatTooltipName(item)}-${String(index)}`}
          >
            <span
              aria-hidden="true"
              className={css("chartTooltipSwatch")}
              style={{ "--ui-chart-tooltip-swatch": chartTooltipColor(item) } as CSSProperties}
            />
            <span className={css("chartTooltipName")}>{formatTooltipName(item)}</span>
            <span className={css("chartTooltipValue")}>{formatTooltipValue(item.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type ChartLegendProps = {
  readonly className?: string | undefined;
  readonly items: readonly ChartLegendItem[];
};

type ChartFrameSize = {
  readonly height: number;
  readonly width: number;
};

type ChartFrameProps = {
  readonly children: (size: ChartFrameSize) => ReactNode;
};

function ChartFrame({ children }: ChartFrameProps): ReactNode {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<ChartFrameSize | null>(null);

  useLayoutEffect(() => {
    const frame = frameRef.current;

    if (frame === null) {
      return undefined;
    }

    const updateSize = (): void => {
      const rect = frame.getBoundingClientRect();
      const nextSize = {
        height: Math.floor(rect.height),
        width: Math.floor(rect.width),
      };

      if (nextSize.height <= 0 || nextSize.width <= 0) {
        return;
      }

      setSize((currentSize) =>
        currentSize?.height === nextSize.height && currentSize.width === nextSize.width
          ? currentSize
          : nextSize,
      );
    };

    updateSize();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateSize);
      return () => {
        window.removeEventListener("resize", updateSize);
      };
    }

    const observer = new ResizeObserver(updateSize);
    observer.observe(frame);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div className={css("chartFrame")} ref={frameRef}>
      {size === null ? null : children(size)}
    </div>
  );
}

function ChartLegend({ className, items }: ChartLegendProps): ReactNode {
  return (
    <ul className={classNames(css("chartLegend"), className)}>
      {items.map((item) => (
        <li className={css("chartLegendItem")} key={`${item.label}-${item.value ?? ""}`}>
          <Badge tone={item.tone} variant="status">
            {item.label}
          </Badge>
          {item.value === undefined ? null : (
            <span className={css("chartLegendValue")}>{item.value}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

const tooltipWrapperStyle: CSSProperties = {
  outline: "none",
  pointerEvents: "none",
  zIndex: 30,
};

const chartAnimationDurationMs = 360;

function chartTooltipColor(item: ChartTooltipPayloadItem): string {
  return item.color ?? item.fill ?? "#94a3b8";
}

function formatTooltipName(item: ChartTooltipPayloadItem): string {
  return String(item.name ?? item.dataKey ?? "Value");
}

function formatTooltipValue(
  value: string | number | readonly (string | number)[] | undefined,
): string {
  if (value === undefined) {
    return "";
  }

  if (Array.isArray(value)) {
    return value.map((item) => String(item)).join(" - ");
  }

  return String(value);
}

function toneHex(tone: ComponentTone): string {
  if (tone === "primary") {
    return "#0b7cff";
  }
  if (tone === "info") {
    return "#38bdf8";
  }
  if (tone === "success") {
    return "#22c55e";
  }
  if (tone === "warning") {
    return "#f59e0b";
  }
  if (tone === "danger") {
    return "#ef4444";
  }
  return "#94a3b8";
}

function classNames(...values: readonly (string | undefined)[]): string {
  return values.filter((value) => value !== undefined && value !== "").join(" ");
}

function css(name: string): string {
  return styles[name] ?? name;
}
