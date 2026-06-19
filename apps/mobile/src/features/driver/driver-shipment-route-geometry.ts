import type { MobileRouteGeometryProviderConfig } from "../../config/mobile-env";
import type { DriverCheckpoint } from "./driver-types";

export type FetchDriverShipmentRouteGeometryInput = {
  readonly checkpoints: readonly DriverCheckpoint[];
  readonly fetchImpl?: typeof fetch | undefined;
  readonly provider: MobileRouteGeometryProviderConfig;
  readonly signal?: AbortSignal | undefined;
};

export type DriverShipmentFetchedRouteGeometry = {
  readonly coordinates: readonly DriverCheckpoint["coordinates"][];
  readonly distanceMeters?: number | undefined;
  readonly durationSeconds?: number | undefined;
  readonly provider: "osrm";
};

export async function fetchDriverShipmentRouteGeometry({
  checkpoints,
  fetchImpl = globalThis.fetch,
  provider,
  signal,
}: FetchDriverShipmentRouteGeometryInput): Promise<DriverShipmentFetchedRouteGeometry | undefined> {
  if (provider.kind === "none" || checkpoints.length < 2) {
    return undefined;
  }

  const response = await fetchImpl(
    osrmRouteUrl(provider.baseUrl, checkpoints),
    signal === undefined ? {} : { signal },
  );

  if (!response.ok) {
    return undefined;
  }

  return parseOsrmRouteGeometry(await response.json());
}

function osrmRouteUrl(baseUrl: string, checkpoints: readonly DriverCheckpoint[]): string {
  const coordinates = checkpoints
    .map(
      ({ coordinates: coordinate }) =>
        `${String(coordinate.longitude)},${String(coordinate.latitude)}`,
    )
    .join(";");

  return `${baseUrl.replace(/\/$/u, "")}/${coordinates}?overview=full&geometries=geojson&steps=false`;
}

function parseOsrmRouteGeometry(payload: unknown): DriverShipmentFetchedRouteGeometry | undefined {
  if (!isRecord(payload) || !Array.isArray(payload["routes"])) {
    return undefined;
  }

  const routes = payload["routes"];
  const route: unknown = routes[0];

  if (!isRecord(route)) {
    return undefined;
  }

  const geometry = route["geometry"];
  const distance = route["distance"];
  const duration = route["duration"];

  if (!isRecord(geometry)) {
    return undefined;
  }

  const coordinates = geometry["coordinates"];

  if (!Array.isArray(coordinates) || coordinates.length < 2) {
    return undefined;
  }

  const parsedCoordinates = coordinates
    .map((coordinate): DriverCheckpoint["coordinates"] | undefined => {
      if (
        !Array.isArray(coordinate) ||
        coordinate.length < 2 ||
        typeof coordinate[0] !== "number" ||
        typeof coordinate[1] !== "number"
      ) {
        return undefined;
      }

      return { latitude: coordinate[1], longitude: coordinate[0] };
    })
    .filter(
      (coordinate): coordinate is DriverCheckpoint["coordinates"] => coordinate !== undefined,
    );

  if (parsedCoordinates.length < 2) {
    return undefined;
  }

  return {
    coordinates: parsedCoordinates,
    distanceMeters: typeof distance === "number" ? distance : undefined,
    durationSeconds: typeof duration === "number" ? duration : undefined,
    provider: "osrm",
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
