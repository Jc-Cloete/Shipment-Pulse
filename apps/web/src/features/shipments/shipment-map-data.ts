import type {
  ShipmentCoordinate,
  ShipmentMapCheckpoint,
  ShipmentMapExceptionMarker,
} from "./shipment-types.js";

export type ShipmentMapDataInput = {
  readonly activeDriver?: ShipmentCoordinate | undefined;
  readonly checkpoints: readonly ShipmentMapCheckpoint[];
  readonly exceptionMarkers?: readonly ShipmentMapExceptionMarker[] | undefined;
  readonly routeGeometry?: readonly ShipmentCoordinate[] | undefined;
};

export type ShipmentMapData = {
  readonly bounds: readonly [number, number, number, number];
  readonly checkpoints: GeoJsonFeatureCollection<CheckpointProperties, PointGeometry>;
  readonly driver: GeoJsonFeatureCollection<DriverProperties, PointGeometry>;
  readonly exceptions: GeoJsonFeatureCollection<ExceptionProperties, PointGeometry>;
  readonly route: GeoJsonFeatureCollection<RouteProperties, LineStringGeometry>;
  readonly routeProgress: RouteProgress;
};

type GeoJsonFeatureCollection<TProperties, TGeometry> = {
  readonly features: readonly GeoJsonFeature<TProperties, TGeometry>[];
  readonly type: "FeatureCollection";
};

type GeoJsonFeature<TProperties, TGeometry> = {
  readonly geometry: TGeometry;
  readonly properties: TProperties;
  readonly type: "Feature";
};

type LineStringGeometry = {
  readonly coordinates: readonly (readonly [number, number])[];
  readonly type: "LineString";
};

type PointGeometry = {
  readonly coordinates: readonly [number, number];
  readonly type: "Point";
};

type RouteProperties = {
  readonly kind: "route";
};

type RouteProgress = {
  readonly completedRatio: number;
  readonly exceptionRatio?: number | undefined;
};

type CheckpointProperties = {
  readonly kind: "checkpoint";
  readonly label: string;
  readonly status: ShipmentMapCheckpoint["status"];
};

type ExceptionProperties = {
  readonly kind: "exception";
  readonly label: string;
};

type DriverProperties = {
  readonly kind: "driver";
  readonly label: "Active driver";
};

export function buildShipmentMapData({
  activeDriver,
  checkpoints,
  exceptionMarkers = [],
  routeGeometry,
}: ShipmentMapDataInput): ShipmentMapData {
  const routeCoordinates =
    routeGeometry === undefined || routeGeometry.length === 0
      ? checkpoints.map((checkpoint) => checkpoint.coordinates)
      : routeGeometry;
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
          status: checkpoint.status,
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
    route: featureCollection([
      {
        geometry: {
          coordinates: routeCoordinates.map(coordinatesToLngLat),
          type: "LineString",
        },
        properties: { kind: "route" },
        type: "Feature",
      },
    ]),
    routeProgress: routeProgress(checkpoints, exceptionMarkers),
  };
}

function coordinatesToLngLat(coordinate: ShipmentCoordinate): readonly [number, number] {
  return [coordinate.longitude, coordinate.latitude];
}

function pointFeature<TProperties>(
  coordinates: readonly [number, number],
  properties: TProperties,
): GeoJsonFeature<TProperties, PointGeometry> {
  return {
    geometry: { coordinates, type: "Point" },
    properties,
    type: "Feature",
  };
}

function featureCollection<TProperties, TGeometry>(
  features: readonly GeoJsonFeature<TProperties, TGeometry>[],
): GeoJsonFeatureCollection<TProperties, TGeometry> {
  return { features, type: "FeatureCollection" };
}

function mapBounds(
  coordinates: readonly ShipmentCoordinate[],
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

function routeProgress(
  checkpoints: readonly ShipmentMapCheckpoint[],
  exceptionMarkers: readonly ShipmentMapExceptionMarker[],
): RouteProgress {
  const segmentCount = Math.max(checkpoints.length - 1, 1);
  const completedStopCount = checkpoints.filter(
    (checkpoint) => checkpoint.status === "completed" || checkpoint.status === "arrived",
  ).length;
  const completedRatio = Math.min(completedStopCount / segmentCount, 1);

  if (exceptionMarkers.length === 0) {
    return { completedRatio };
  }

  return {
    completedRatio,
    exceptionRatio: Math.max(completedRatio, 0.68),
  };
}
