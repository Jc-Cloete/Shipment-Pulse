import type {
  ShipmentCoordinate,
  ShipmentEstablishedRoutePlan,
  ShipmentGeocodedPlace,
  ShipmentRoutePlan,
} from "@starter/domain";
import type { WebRouteGeometryProviderConfig } from "../../config/env.js";

export type EstablishShipmentRouteInput = {
  readonly destination: ShipmentGeocodedPlace;
  readonly fetchImpl?: typeof fetch | undefined;
  readonly origin: ShipmentGeocodedPlace;
  readonly provider: WebRouteGeometryProviderConfig;
  readonly signal?: AbortSignal | undefined;
};

const unavailableReason =
  "Route provider did not return a drivable route for the selected addresses.";

export async function establishShipmentRoute({
  destination,
  fetchImpl = globalThis.fetch,
  origin,
  provider,
  signal,
}: EstablishShipmentRouteInput): Promise<ShipmentRoutePlan> {
  if (provider.kind === "none") {
    return {
      provider: "none",
      reason: "Routing service is not configured.",
      status: "unavailable",
    };
  }

  const response = await fetchImpl(
    osrmRouteUrl(provider.baseUrl, origin.coordinates, destination.coordinates),
    signal === undefined ? {} : { signal },
  );

  if (!response.ok) {
    return { provider: "osrm", reason: unavailableReason, status: "unavailable" };
  }

  const route = parseOsrmEstablishedRoute(await response.json(), origin, destination);
  return route ?? { provider: "osrm", reason: unavailableReason, status: "unavailable" };
}

function osrmRouteUrl(
  baseUrl: string,
  origin: ShipmentCoordinate,
  destination: ShipmentCoordinate,
): string {
  const coordinates = [
    `${String(origin.longitude)},${String(origin.latitude)}`,
    `${String(destination.longitude)},${String(destination.latitude)}`,
  ].join(";");

  return `${baseUrl.replace(/\/$/u, "")}/${coordinates}?overview=full&geometries=geojson&steps=false`;
}

function parseOsrmEstablishedRoute(
  payload: unknown,
  origin: ShipmentGeocodedPlace,
  destination: ShipmentGeocodedPlace,
): ShipmentEstablishedRoutePlan | undefined {
  if (!isRecord(payload)) {
    return undefined;
  }

  const routes = payload["routes"];

  if (!Array.isArray(routes)) {
    return undefined;
  }

  const firstRoute: unknown = routes[0];

  if (!isRecord(firstRoute)) {
    return undefined;
  }

  const distance = firstRoute["distance"];
  const duration = firstRoute["duration"];
  const geometry = firstRoute["geometry"];

  if (typeof distance !== "number" || typeof duration !== "number" || !isRecord(geometry)) {
    return undefined;
  }

  const coordinates = geometry["coordinates"];

  if (!Array.isArray(coordinates)) {
    return undefined;
  }

  const parsedGeometry = coordinates
    .map(parseLngLatCoordinate)
    .filter((coordinate): coordinate is ShipmentCoordinate => coordinate !== undefined);

  if (parsedGeometry.length < 2) {
    return undefined;
  }

  return {
    checkpoints: routeCheckpoints(parsedGeometry, origin, destination),
    distanceMeters: distance,
    durationSeconds: duration,
    geometry: parsedGeometry,
    provider: "osrm",
    status: "established",
  };
}

function routeCheckpoints(
  geometry: readonly ShipmentCoordinate[],
  origin: ShipmentGeocodedPlace,
  destination: ShipmentGeocodedPlace,
): ShipmentEstablishedRoutePlan["checkpoints"] {
  const firstIntermediateIndex = Math.max(1, Math.round((geometry.length - 1) / 3));
  const secondIntermediateIndex = Math.min(
    geometry.length - 2,
    Math.round(((geometry.length - 1) * 2) / 3),
  );

  return [
    { coordinates: origin.coordinates, label: origin.label },
    {
      coordinates: geometry[firstIntermediateIndex] ?? origin.coordinates,
      label: "Route checkpoint 1",
    },
    {
      coordinates: geometry[secondIntermediateIndex] ?? destination.coordinates,
      label: "Route checkpoint 2",
    },
    { coordinates: destination.coordinates, label: destination.label },
  ];
}

function parseLngLatCoordinate(value: unknown): ShipmentCoordinate | undefined {
  if (
    !Array.isArray(value) ||
    value.length < 2 ||
    typeof value[0] !== "number" ||
    typeof value[1] !== "number"
  ) {
    return undefined;
  }

  return { latitude: value[1], longitude: value[0] };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
