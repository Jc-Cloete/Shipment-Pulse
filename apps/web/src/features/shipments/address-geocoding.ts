import type { ShipmentGeocodedPlace } from "@starter/domain";
import type { WebGeocodingProviderConfig } from "../../config/env.js";

export type SearchAddressSuggestionsInput = {
  readonly fetchImpl?: typeof fetch | undefined;
  readonly provider: WebGeocodingProviderConfig;
  readonly query: string;
  readonly signal?: AbortSignal | undefined;
};

export async function searchAddressSuggestions({
  fetchImpl = globalThis.fetch,
  provider,
  query,
  signal,
}: SearchAddressSuggestionsInput): Promise<readonly ShipmentGeocodedPlace[]> {
  const trimmedQuery = query.trim();

  if (provider.kind === "none" || trimmedQuery.length < 3) {
    return [];
  }

  const response = await fetchImpl(
    photonSearchUrl(provider.baseUrl, trimmedQuery),
    signal === undefined ? {} : { signal },
  );

  if (!response.ok) {
    return [];
  }

  return parsePhotonSuggestions(await response.json());
}

function photonSearchUrl(baseUrl: string, query: string): string {
  return `${baseUrl.replace(/\/$/u, "")}?q=${encodeURIComponent(query)}&limit=6`;
}

function parsePhotonSuggestions(payload: unknown): readonly ShipmentGeocodedPlace[] {
  if (!isRecord(payload) || !Array.isArray(payload["features"])) {
    return [];
  }

  const seen = new Set<string>();
  const suggestions: ShipmentGeocodedPlace[] = [];

  for (const feature of payload["features"]) {
    const suggestion = parsePhotonFeature(feature);

    if (suggestion === undefined || seen.has(suggestion.label)) {
      continue;
    }

    seen.add(suggestion.label);
    suggestions.push(suggestion);
  }

  return suggestions;
}

function parsePhotonFeature(feature: unknown): ShipmentGeocodedPlace | undefined {
  if (!isRecord(feature) || !isRecord(feature["geometry"]) || !isRecord(feature["properties"])) {
    return undefined;
  }

  const coordinates = feature["geometry"]["coordinates"];

  if (
    !Array.isArray(coordinates) ||
    coordinates.length < 2 ||
    typeof coordinates[0] !== "number" ||
    typeof coordinates[1] !== "number"
  ) {
    return undefined;
  }

  const properties = feature["properties"];
  const label = placeLabel(properties);

  if (label === undefined) {
    return undefined;
  }

  const providerPlaceId = providerPlaceIdForPhoton(properties);

  return {
    coordinates: {
      latitude: coordinates[1],
      longitude: coordinates[0],
    },
    label,
    provider: "photon",
    ...(providerPlaceId === undefined ? {} : { providerPlaceId }),
  };
}

function placeLabel(properties: Record<string, unknown>): string | undefined {
  const parts = [
    stringProperty(properties, "name"),
    stringProperty(properties, "street"),
    stringProperty(properties, "city"),
    stringProperty(properties, "state"),
    stringProperty(properties, "country"),
  ]
    .filter((part): part is string => part !== undefined)
    .filter((part, index, allParts) => allParts.indexOf(part) === index);

  return parts.length === 0 ? undefined : parts.join(", ");
}

function providerPlaceIdForPhoton(properties: Record<string, unknown>): string | undefined {
  const osmType = stringProperty(properties, "osm_type");
  const osmId = properties["osm_id"];

  if (osmType === undefined || (typeof osmId !== "number" && typeof osmId !== "string")) {
    return undefined;
  }

  return `${osmType}:${String(osmId)}`;
}

function stringProperty(properties: Record<string, unknown>, key: string): string | undefined {
  const value = properties[key];
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
