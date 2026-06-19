import type { Feature, FeatureCollection, LineString, Point } from "geojson";
import type { DriverCheckpoint } from "./driver-types";

export type DriverShipmentMapCoordinate = {
  readonly latitude: number;
  readonly longitude: number;
};

export type DriverShipmentMapExceptionMarker = DriverShipmentMapCoordinate & {
  readonly label: string;
};

export type DriverShipmentMapDataInput = {
  readonly activeDriver?: DriverShipmentMapCoordinate | undefined;
  readonly checkpoints: readonly DriverCheckpoint[];
  readonly currentCheckpointId?: string | undefined;
  readonly exceptionMarkers?: readonly DriverShipmentMapExceptionMarker[] | undefined;
  readonly routeGeometry?: readonly DriverShipmentMapCoordinate[] | undefined;
};

export type DriverShipmentMapData = {
  readonly bounds: readonly [number, number, number, number];
  readonly checkpoints: FeatureCollection<Point, CheckpointProperties>;
  readonly driver: FeatureCollection<Point, DriverProperties>;
  readonly exceptions: FeatureCollection<Point, ExceptionProperties>;
  readonly route: FeatureCollection<LineString, RouteProperties>;
};

type RouteProperties = {
  readonly kind: "route";
};

type CheckpointProperties = {
  readonly kind: "checkpoint";
  readonly label: string;
  readonly status: DriverCheckpoint["status"] | "current";
};

type ExceptionProperties = {
  readonly kind: "exception";
  readonly label: string;
};

type DriverProperties = {
  readonly kind: "driver";
  readonly label: "Active driver";
};

export function buildDriverShipmentMapData({
  activeDriver,
  checkpoints,
  currentCheckpointId,
  exceptionMarkers = [],
  routeGeometry,
}: DriverShipmentMapDataInput): DriverShipmentMapData {
  const routeCoordinates =
    routeGeometry === undefined || routeGeometry.length < 2 ? [] : routeGeometry;
  const routeFeatures: Feature<LineString, RouteProperties>[] =
    routeCoordinates.length < 2
      ? []
      : [
          {
            geometry: {
              coordinates: routeCoordinates.map(coordinatesToLngLat),
              type: "LineString",
            },
            properties: { kind: "route" },
            type: "Feature",
          },
        ];
  const allCoordinates = [
    ...routeCoordinates,
    ...checkpoints.map((checkpoint) => checkpoint.coordinates),
    ...exceptionMarkers,
    ...(activeDriver === undefined ? [] : [activeDriver]),
  ];

  return {
    bounds: mapBounds(allCoordinates),
    checkpoints: featureCollection(
      checkpoints.map((checkpoint) =>
        pointFeature(coordinatesToLngLat(checkpoint.coordinates), {
          kind: "checkpoint",
          label: checkpoint.label,
          status:
            checkpoint.id === currentCheckpointId || checkpoint.status === "arrived"
              ? "current"
              : checkpoint.status,
        }),
      ),
    ),
    driver: featureCollection(
      activeDriver === undefined
        ? []
        : [
            pointFeature(coordinatesToLngLat(activeDriver), {
              kind: "driver",
              label: "Active driver",
            }),
          ],
    ),
    exceptions: featureCollection(
      exceptionMarkers.map((marker) =>
        pointFeature(coordinatesToLngLat(marker), {
          kind: "exception",
          label: marker.label,
        }),
      ),
    ),
    route: featureCollection(routeFeatures),
  };
}

function coordinatesToLngLat(coordinate: DriverShipmentMapCoordinate): [number, number] {
  return [coordinate.longitude, coordinate.latitude];
}

function pointFeature<TProperties>(
  coordinates: [number, number],
  properties: TProperties,
): Feature<Point, TProperties> {
  return {
    geometry: { coordinates, type: "Point" },
    properties,
    type: "Feature",
  };
}

function featureCollection<TGeometry extends LineString | Point, TProperties>(
  features: readonly Feature<TGeometry, TProperties>[],
): FeatureCollection<TGeometry, TProperties> {
  return { features: [...features], type: "FeatureCollection" };
}

function mapBounds(
  coordinates: readonly DriverShipmentMapCoordinate[],
): readonly [number, number, number, number] {
  if (coordinates.length === 0) {
    return [0, 0, 0, 0];
  }

  const longitudes = coordinates.map((coordinate) => coordinate.longitude);
  const latitudes = coordinates.map((coordinate) => coordinate.latitude);

  return [
    roundCoordinate(Math.min(...longitudes)),
    roundCoordinate(Math.min(...latitudes)),
    roundCoordinate(Math.max(...longitudes)),
    roundCoordinate(Math.max(...latitudes)),
  ];
}

function roundCoordinate(value: number): number {
  return Math.round(value * 10000) / 10000;
}
