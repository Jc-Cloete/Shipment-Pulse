import { testIds } from "@starter/core";
import type { ReactNode } from "react";
import styles from "./shipment-components.module.css";
import type {
  ShipmentCoordinate,
  ShipmentMapCheckpoint,
  ShipmentMapExceptionMarker,
} from "./shipment-types.js";

export type ShipmentMapProps = {
  readonly activeDriver?: ShipmentCoordinate | undefined;
  readonly checkpoints: readonly ShipmentMapCheckpoint[];
  readonly exceptionMarkers?: readonly ShipmentMapExceptionMarker[] | undefined;
};

const viewBoxSize = 100;
const padding = 10;

export function ShipmentMap({
  activeDriver,
  checkpoints,
  exceptionMarkers = [],
}: ShipmentMapProps): ReactNode {
  const points = [
    ...checkpoints.map((checkpoint) => checkpoint.coordinates),
    ...exceptionMarkers,
    ...(activeDriver === undefined ? [] : [activeDriver]),
  ];
  const project = projector(points);
  const routePoints = checkpoints
    .map((checkpoint) => project(checkpoint.coordinates))
    .map((point) => `${String(point.x)},${String(point.y)}`)
    .join(" ");

  return (
    <section className={styles["mapShell"]} data-testid={testIds.shipments.map}>
      <svg
        aria-label="Shipment route map"
        className={styles["mapSvg"]}
        role="img"
        viewBox={`0 0 ${String(viewBoxSize)} ${String(viewBoxSize)}`}
      >
        <polyline
          aria-label="Route line"
          fill="none"
          points={routePoints}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
        {checkpoints.map((checkpoint, index) => {
          const point = project(checkpoint.coordinates);
          return (
            <g key={`${checkpoint.label}-${String(index)}`}>
              <circle
                aria-label={`${checkpoint.label} checkpoint`}
                cx={point.x}
                cy={point.y}
                fill={checkpoint.status === "completed" ? "currentColor" : "white"}
                r="3"
                stroke="currentColor"
                strokeWidth="2"
              />
              <text className={styles["mapLabel"]} x={point.x + 3} y={point.y - 4}>
                {checkpoint.label}
              </text>
            </g>
          );
        })}
        {activeDriver === undefined ? null : (
          <circle
            aria-label="Active driver"
            cx={project(activeDriver).x}
            cy={project(activeDriver).y}
            fill="currentColor"
            r="2.5"
          />
        )}
        {exceptionMarkers.map((marker) => {
          const point = project(marker);
          return (
            <path
              aria-label={`Exception: ${marker.label}`}
              d={[
                "M",
                String(point.x),
                String(point.y - 4),
                "L",
                String(point.x + 4),
                String(point.y + 4),
                "L",
                String(point.x - 4),
                String(point.y + 4),
                "Z",
              ].join(" ")}
              fill="currentColor"
              key={marker.label}
            />
          );
        })}
      </svg>
    </section>
  );
}

function projector(points: readonly ShipmentCoordinate[]): (point: ShipmentCoordinate) => {
  readonly x: number;
  readonly y: number;
} {
  if (points.length === 0) {
    return () => ({
      x: viewBoxSize / 2,
      y: viewBoxSize / 2,
    });
  }

  const longitudes = points.map((point) => point.longitude);
  const latitudes = points.map((point) => point.latitude);
  const minLongitude = Math.min(...longitudes);
  const maxLongitude = Math.max(...longitudes);
  const minLatitude = Math.min(...latitudes);
  const maxLatitude = Math.max(...latitudes);
  const longitudeSpan = Math.max(0.0001, maxLongitude - minLongitude);
  const latitudeSpan = Math.max(0.0001, maxLatitude - minLatitude);

  return (point) => ({
    x: roundCoordinate(padding + ((point.longitude - minLongitude) / longitudeSpan) * 80),
    y: roundCoordinate(
      viewBoxSize - padding - ((point.latitude - minLatitude) / latitudeSpan) * 80,
    ),
  });
}

function roundCoordinate(value: number): number {
  return Math.round(value * 100) / 100;
}
