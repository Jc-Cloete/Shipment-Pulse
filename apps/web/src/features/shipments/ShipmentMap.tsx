import { testIds } from "@starter/core";
import {
  MapControls,
  MapLegend,
  type MapLegendProps,
  RouteMapFrame,
  type RouteMapFrameProps,
} from "@starter/ui-web";
import { memo, useCallback, useEffect, useState, type ReactNode } from "react";
import {
  webConfig,
  type WebMapProviderConfig,
  type WebRouteGeometryProviderConfig,
} from "../../config/env.js";
import { useOptionalTheme } from "../../theme/ThemeProvider.js";
import { ShipmentMapLibre } from "./ShipmentMapLibre.js";
import { fetchShipmentRouteGeometry } from "./shipment-route-geometry.js";
import styles from "./shipment-components.module.css";
import type {
  ShipmentCoordinate,
  ShipmentMapCheckpoint,
  ShipmentMapExceptionMarker,
} from "./shipment-types.js";

type ShipmentMapVariant = NonNullable<RouteMapFrameProps["variant"]>;
type ShipmentMapLegendItem = MapLegendProps["items"][number];

export type ShipmentMapProps = {
  readonly activeDriver?: ShipmentCoordinate | undefined;
  readonly checkpoints: readonly ShipmentMapCheckpoint[];
  readonly exceptionMarkers?: readonly ShipmentMapExceptionMarker[] | undefined;
  readonly label?: string | undefined;
  readonly mapProvider?: WebMapProviderConfig | undefined;
  readonly resolvedTheme?: "dark" | "light" | undefined;
  readonly routeGeometry?: readonly ShipmentCoordinate[] | undefined;
  readonly routeGeometryProvider?: WebRouteGeometryProviderConfig | undefined;
  readonly routeStatus?: "established" | "unavailable" | undefined;
  readonly routeUnavailableReason?: string | undefined;
  readonly variant?: ShipmentMapVariant | undefined;
};

const viewBoxSize = 100;
const padding = 10;

type MapViewCommand = {
  readonly id: number;
  readonly kind: "centerRoute" | "zoomIn";
};

function ShipmentMapComponent({
  activeDriver,
  checkpoints,
  exceptionMarkers = [],
  label = "Shipment route map",
  mapProvider = webConfig.mapProvider,
  resolvedTheme,
  routeGeometry,
  routeGeometryProvider = webConfig.routeGeometryProvider,
  routeStatus = "established",
  routeUnavailableReason,
  variant = "shipmentDetail",
}: ShipmentMapProps): ReactNode {
  const theme = useOptionalTheme();
  const [zoomed, setZoomed] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [realMapUnavailable, setRealMapUnavailable] = useState(false);
  const [routeFetchUnavailable, setRouteFetchUnavailable] = useState(false);
  const [fetchedRouteGeometry, setFetchedRouteGeometry] = useState<
    readonly ShipmentCoordinate[] | undefined
  >();
  const [mapViewCommand, setMapViewCommand] = useState<MapViewCommand>();
  const activeTheme = resolvedTheme ?? theme?.resolvedMode ?? "light";
  const handleRealMapUnavailable = useCallback(() => {
    setRealMapUnavailable(true);
  }, []);
  const checkpointGeometryKey = checkpoints
    .map(
      (checkpoint) =>
        `${String(checkpoint.coordinates.longitude)},${String(checkpoint.coordinates.latitude)}:${checkpoint.status}`,
    )
    .join("|");
  const routeGeometryProviderKey =
    routeGeometryProvider.kind === "osrm"
      ? `${routeGeometryProvider.kind}:${routeGeometryProvider.baseUrl}`
      : routeGeometryProvider.kind;
  const effectiveRouteGeometry = routeGeometry ?? fetchedRouteGeometry;
  const routeUnavailable =
    routeStatus === "unavailable" ||
    routeFetchUnavailable ||
    (effectiveRouteGeometry === undefined && routeGeometryProvider.kind === "none");
  const routeCoordinates =
    routeUnavailable || effectiveRouteGeometry === undefined || effectiveRouteGeometry.length === 0
      ? []
      : effectiveRouteGeometry;
  const points = [
    ...routeCoordinates,
    ...checkpoints.map((checkpoint) => checkpoint.coordinates),
    ...exceptionMarkers,
    ...(activeDriver === undefined ? [] : [activeDriver]),
  ];
  const project = projector(points);
  const routePoints = routeCoordinates
    .map((coordinate) => project(coordinate))
    .map((point) => `${String(point.x)},${String(point.y)}`)
    .join(" ");
  const activeStyleUrl =
    mapProvider.kind === "maplibre" ? mapProvider.styleUrls[activeTheme] : undefined;
  const showRealMap =
    mapProvider.kind === "maplibre" && activeStyleUrl !== undefined && !realMapUnavailable;
  const mapProviderKey =
    mapProvider.kind === "maplibre"
      ? `${mapProvider.kind}:${mapProvider.styleUrls.light}:${mapProvider.styleUrls.dark}:${activeTheme}`
      : mapProvider.kind;

  useEffect(() => {
    setRealMapUnavailable(false);
  }, [mapProviderKey]);

  useEffect(() => {
    setRouteFetchUnavailable(false);

    if (
      routeStatus === "unavailable" ||
      routeGeometry !== undefined ||
      routeGeometryProvider.kind === "none"
    ) {
      setFetchedRouteGeometry(undefined);
      return undefined;
    }

    const abortController = new AbortController();

    void fetchShipmentRouteGeometry({
      checkpoints,
      provider: routeGeometryProvider,
      signal: abortController.signal,
    })
      .then((geometry) => {
        if (!abortController.signal.aborted) {
          setFetchedRouteGeometry(geometry);
          setRouteFetchUnavailable(geometry === undefined || geometry.length < 2);
        }
      })
      .catch(() => {
        if (!abortController.signal.aborted) {
          setFetchedRouteGeometry(undefined);
          setRouteFetchUnavailable(true);
        }
      });

    return () => {
      abortController.abort();
    };
  }, [
    checkpointGeometryKey,
    checkpoints,
    routeGeometry,
    routeGeometryProvider,
    routeGeometryProviderKey,
    routeStatus,
  ]);

  return (
    <RouteMapFrame
      controls={
        <MapControls
          controls={[
            {
              active: zoomed,
              icon: "plus",
              label: "Zoom in",
              onClick: () => {
                if (showRealMap) {
                  setMapViewCommand((command) => ({
                    id: (command?.id ?? 0) + 1,
                    kind: "zoomIn",
                  }));
                } else {
                  setZoomed(true);
                }
              },
              variant: "zoom",
            },
            {
              icon: "route",
              label: "Center route",
              onClick: () => {
                if (showRealMap) {
                  setMapViewCommand((command) => ({
                    id: (command?.id ?? 0) + 1,
                    kind: "centerRoute",
                  }));
                } else {
                  setZoomed(false);
                }
              },
              variant: "currentLocation",
            },
            {
              active: showLabels,
              icon: "layers",
              label: "Toggle labels",
              onClick: () => {
                setShowLabels((value) => !value);
              },
              variant: "layers",
            },
          ]}
          label="Route map controls"
        />
      }
      data-testid={testIds.shipments.map}
      label={label}
      legend={
        <MapLegend
          items={legendItems(checkpoints, exceptionMarkers, activeDriver)}
          label="Route map legend"
        />
      }
      variant={variant}
    >
      {showRealMap ? (
        <ShipmentMapLibre
          activeDriver={activeDriver}
          checkpoints={checkpoints}
          exceptionMarkers={exceptionMarkers}
          label={label}
          mapViewCommand={mapViewCommand}
          onUnavailable={handleRealMapUnavailable}
          routeGeometry={effectiveRouteGeometry}
          showLabels={showLabels}
          styleUrl={activeStyleUrl}
          theme={activeTheme}
        />
      ) : (
        <svg
          aria-label={label}
          className={styles["mapSvg"]}
          role="img"
          viewBox={zoomed ? "10 10 80 80" : `0 0 ${String(viewBoxSize)} ${String(viewBoxSize)}`}
        >
          {routeCoordinates.length < 2 ? null : (
            <polyline
              aria-hidden="true"
              className={styles["mapRouteLine"]}
              fill="none"
              points={routePoints}
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
            />
          )}
          {checkpoints.map((checkpoint, index) => {
            const point = project(checkpoint.coordinates);
            return (
              <g key={`${checkpoint.label}-${String(index)}`}>
                <circle
                  aria-hidden="true"
                  className={styles["mapCheckpointMarker"]}
                  cx={point.x}
                  cy={point.y}
                  fill={checkpoint.status === "completed" ? "currentColor" : "white"}
                  r="3"
                  stroke="currentColor"
                  strokeWidth="2"
                  data-status={checkpoint.status}
                />
                {showLabels ? (
                  <text className={styles["mapLabel"]} x={point.x + 3} y={point.y - 4}>
                    {checkpoint.label}
                  </text>
                ) : null}
              </g>
            );
          })}
          {activeDriver === undefined ? null : (
            <circle
              aria-hidden="true"
              className={styles["mapDriverMarker"]}
              cx={project(activeDriver).x}
              cy={project(activeDriver).y}
              fill="currentColor"
              r="2.5"
            />
          )}
          {exceptionMarkers.map((marker, index) => {
            const point = project(marker);
            return (
              <g
                aria-hidden="true"
                className={styles["mapExceptionMarker"]}
                data-map-layer="exception-marker"
                key={`${marker.label}-${String(index)}`}
                transform={`translate(${String(point.x)} ${String(point.y)})`}
              >
                <path d="M 0 -5 L 5 5 L -5 5 Z" />
                <text className={styles["mapExceptionGlyph"]} x="0" y="3">
                  !
                </text>
                {showLabels ? (
                  <text className={styles["mapExceptionLabel"]} x="7" y="-7">
                    {marker.label}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      )}
      {routeUnavailable ? (
        <div className={styles["routeUnavailableNotice"]} role="status">
          <strong>Route unavailable</strong>
          <span>{routeUnavailableReasonText(routeUnavailableReason, routeGeometryProvider)}</span>
        </div>
      ) : null}
      <ul aria-label="Route checkpoints" className={styles["mapCheckpointList"]}>
        {checkpoints.map((checkpoint) => (
          <li
            aria-label={`${checkpoint.label}, ${checkpointStatusLabel(checkpoint.status)}`}
            className={styles["mapCheckpointItem"]}
            key={checkpoint.label}
          >
            <span>{checkpoint.label}</span>
            <strong>{checkpointStatusLabel(checkpoint.status)}</strong>
          </li>
        ))}
        {exceptionMarkers.map((marker) => (
          <li
            aria-label={`${marker.label}, Exception`}
            className={styles["mapCheckpointItem"]}
            key={marker.label}
          >
            <span>{marker.label}</span>
            <strong>Exception</strong>
          </li>
        ))}
        {activeDriver === undefined ? null : (
          <li aria-label="Active driver, Current" className={styles["mapCheckpointItem"]}>
            <span>Active driver</span>
            <strong>Current</strong>
          </li>
        )}
      </ul>
    </RouteMapFrame>
  );
}

export const ShipmentMap = memo(ShipmentMapComponent, areShipmentMapPropsEqual);

function areShipmentMapPropsEqual(previous: ShipmentMapProps, next: ShipmentMapProps): boolean {
  return (
    previous.label === next.label &&
    previous.resolvedTheme === next.resolvedTheme &&
    previous.routeStatus === next.routeStatus &&
    previous.routeUnavailableReason === next.routeUnavailableReason &&
    previous.variant === next.variant &&
    coordinatesEqual(previous.activeDriver, next.activeDriver) &&
    mapProvidersEqual(previous.mapProvider, next.mapProvider) &&
    routeGeometryProvidersEqual(previous.routeGeometryProvider, next.routeGeometryProvider) &&
    coordinateListsEqual(previous.routeGeometry, next.routeGeometry) &&
    checkpointsEqual(previous.checkpoints, next.checkpoints) &&
    exceptionMarkersEqual(previous.exceptionMarkers ?? [], next.exceptionMarkers ?? [])
  );
}

function routeUnavailableReasonText(
  reason: string | undefined,
  provider: WebRouteGeometryProviderConfig,
): string {
  if (reason !== undefined && reason.trim().length > 0) {
    return reason;
  }

  return provider.kind === "none"
    ? "Route geometry provider is not configured for this environment."
    : "Route provider did not return a drivable route for the selected addresses.";
}

function mapProvidersEqual(
  previous: WebMapProviderConfig | undefined,
  next: WebMapProviderConfig | undefined,
): boolean {
  if (previous === next) {
    return true;
  }
  if (previous === undefined || next === undefined || previous.kind !== next.kind) {
    return false;
  }
  if (previous.kind !== "maplibre" || next.kind !== "maplibre") {
    return true;
  }

  return (
    previous.styleUrls.dark === next.styleUrls.dark &&
    previous.styleUrls.light === next.styleUrls.light
  );
}

function routeGeometryProvidersEqual(
  previous: WebRouteGeometryProviderConfig | undefined,
  next: WebRouteGeometryProviderConfig | undefined,
): boolean {
  if (previous === next) {
    return true;
  }
  if (previous === undefined || next === undefined || previous.kind !== next.kind) {
    return false;
  }

  return previous.kind !== "osrm" || next.kind !== "osrm" || previous.baseUrl === next.baseUrl;
}

function checkpointsEqual(
  previous: readonly ShipmentMapCheckpoint[],
  next: readonly ShipmentMapCheckpoint[],
): boolean {
  return (
    previous.length === next.length &&
    previous.every((checkpoint, index) => {
      const nextCheckpoint = next[index];

      return (
        nextCheckpoint !== undefined &&
        checkpoint.label === nextCheckpoint.label &&
        checkpoint.status === nextCheckpoint.status &&
        coordinatesEqual(checkpoint.coordinates, nextCheckpoint.coordinates)
      );
    })
  );
}

function exceptionMarkersEqual(
  previous: readonly ShipmentMapExceptionMarker[],
  next: readonly ShipmentMapExceptionMarker[],
): boolean {
  return (
    previous.length === next.length &&
    previous.every((marker, index) => {
      const nextMarker = next[index];

      return (
        nextMarker !== undefined &&
        marker.label === nextMarker.label &&
        coordinatesEqual(marker, nextMarker)
      );
    })
  );
}

function coordinateListsEqual(
  previous: readonly ShipmentCoordinate[] | undefined,
  next: readonly ShipmentCoordinate[] | undefined,
): boolean {
  if (previous === next) {
    return true;
  }
  if (previous === undefined || next === undefined || previous.length !== next.length) {
    return false;
  }

  return previous.every((coordinate, index) => coordinatesEqual(coordinate, next[index]));
}

function coordinatesEqual(
  previous: ShipmentCoordinate | undefined,
  next: ShipmentCoordinate | undefined,
): boolean {
  return (
    previous === next ||
    (previous !== undefined &&
      next !== undefined &&
      previous.latitude === next.latitude &&
      previous.longitude === next.longitude)
  );
}

function legendItems(
  checkpoints: readonly ShipmentMapCheckpoint[],
  exceptionMarkers: readonly ShipmentMapExceptionMarker[],
  activeDriver: ShipmentCoordinate | undefined,
): readonly ShipmentMapLegendItem[] {
  const checkpointStatusCounts = checkpoints.reduce<
    Record<ShipmentMapCheckpoint["status"], number>
  >(
    (counts, checkpoint) => ({
      ...counts,
      [checkpoint.status]: counts[checkpoint.status] + 1,
    }),
    { arrived: 0, completed: 0, missed: 0, pending: 0 },
  );

  return [
    ...(checkpointStatusCounts.completed > 0
      ? [
          {
            id: "completed",
            label: "Completed",
            marker: "completed" as const,
            tone: "success" as const,
            value: String(checkpointStatusCounts.completed),
          },
        ]
      : []),
    ...(checkpointStatusCounts.arrived > 0
      ? [
          {
            id: "current",
            label: "Current",
            marker: "current" as const,
            tone: "primary" as const,
            value: String(checkpointStatusCounts.arrived),
          },
        ]
      : []),
    ...(checkpointStatusCounts.pending > 0
      ? [
          {
            id: "pending",
            label: "Pending",
            marker: "pending" as const,
            tone: "neutral" as const,
            value: String(checkpointStatusCounts.pending),
          },
        ]
      : []),
    ...(checkpointStatusCounts.missed + exceptionMarkers.length > 0
      ? [
          {
            id: "exception",
            label: "Exception",
            marker: "exception" as const,
            tone: "danger" as const,
            value: String(checkpointStatusCounts.missed + exceptionMarkers.length),
          },
        ]
      : []),
    ...(activeDriver === undefined
      ? []
      : [
          {
            id: "driver",
            label: "Driver",
            marker: "driver" as const,
            tone: "primary" as const,
          },
        ]),
  ];
}

function checkpointStatusLabel(status: ShipmentMapCheckpoint["status"]): string {
  switch (status) {
    case "arrived":
      return "Current";
    case "completed":
      return "Completed";
    case "missed":
      return "Exception";
    case "pending":
      return "Pending";
  }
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
