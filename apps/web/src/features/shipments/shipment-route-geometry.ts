import type { WebRouteGeometryProviderConfig } from "../../config/env.js";
import type { ShipmentCoordinate, ShipmentMapCheckpoint } from "./shipment-types.js";

export type FetchShipmentRouteGeometryInput = {
  readonly checkpoints: readonly ShipmentMapCheckpoint[];
  readonly fetchImpl?: typeof fetch | undefined;
  readonly provider: WebRouteGeometryProviderConfig;
  readonly signal?: AbortSignal | undefined;
};

export async function fetchShipmentRouteGeometry({
  checkpoints,
  fetchImpl = globalThis.fetch,
  provider,
  signal,
}: FetchShipmentRouteGeometryInput): Promise<readonly ShipmentCoordinate[] | undefined> {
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

function osrmRouteUrl(baseUrl: string, checkpoints: readonly ShipmentMapCheckpoint[]): string {
  const coordinates = checkpoints
    .map(
      ({ coordinates: coordinate }) =>
        `${String(coordinate.longitude)},${String(coordinate.latitude)}`,
    )
    .join(";");

  return `${baseUrl.replace(/\/$/u, "")}/${coordinates}?overview=full&geometries=geojson&steps=false`;
}

function parseOsrmRouteGeometry(payload: unknown): readonly ShipmentCoordinate[] | undefined {
  if (!isRecord(payload) || !Array.isArray(payload["routes"])) {
    return undefined;
  }

  const routes = payload["routes"];
  const route: unknown = routes[0];

  if (!isRecord(route)) {
    return undefined;
  }

  const geometry = route["geometry"];

  if (!isRecord(geometry)) {
    return undefined;
  }

  const coordinates = geometry["coordinates"];

  if (!Array.isArray(coordinates) || coordinates.length < 2) {
    return undefined;
  }

  const parsedCoordinates = coordinates
    .map((coordinate): ShipmentCoordinate | undefined => {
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
    .filter((coordinate): coordinate is ShipmentCoordinate => coordinate !== undefined);

  return parsedCoordinates.length < 2 ? undefined : parsedCoordinates;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
