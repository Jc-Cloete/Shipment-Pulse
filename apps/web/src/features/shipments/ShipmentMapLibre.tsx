import { useEffect, useMemo, useRef, type ReactNode } from "react";
import type { WebMapProviderConfig } from "../../config/env.js";
import { buildShipmentMapData } from "./shipment-map-data.js";
import styles from "./shipment-components.module.css";
import type {
  ShipmentCoordinate,
  ShipmentMapCheckpoint,
  ShipmentMapExceptionMarker,
} from "./shipment-types.js";

function mapTextFont(): string[] {
  return ["Noto Sans Regular"];
}

type MapViewCommand = {
  readonly id: number;
  readonly kind: "centerRoute" | "zoomIn";
};

export type ShipmentMapLibreProps = {
  readonly activeDriver?: ShipmentCoordinate | undefined;
  readonly checkpoints: readonly ShipmentMapCheckpoint[];
  readonly exceptionMarkers: readonly ShipmentMapExceptionMarker[];
  readonly label: string;
  readonly mapViewCommand?: MapViewCommand | undefined;
  readonly onUnavailable: () => void;
  readonly routeGeometry?: readonly ShipmentCoordinate[] | undefined;
  readonly showLabels: boolean;
  readonly styleUrl: Extract<WebMapProviderConfig, { readonly kind: "maplibre" }>["styleUrls"][
    | "dark"
    | "light"];
  readonly theme: "dark" | "light";
};

export function ShipmentMapLibre({
  activeDriver,
  checkpoints,
  exceptionMarkers,
  label,
  mapViewCommand,
  onUnavailable,
  routeGeometry,
  showLabels,
  styleUrl,
  theme,
}: ShipmentMapLibreProps): ReactNode {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<import("maplibre-gl").Map | null>(null);
  const mapDataRef = useRef<ReturnType<typeof buildShipmentMapData> | undefined>(undefined);
  const fittedBoundsKeyRef = useRef<string | undefined>(undefined);
  const mapLoadedRef = useRef(false);
  const showLabelsRef = useRef(showLabels);
  const mapData = useMemo(
    () => buildShipmentMapData({ activeDriver, checkpoints, exceptionMarkers, routeGeometry }),
    [activeDriver, checkpoints, exceptionMarkers, routeGeometry],
  );
  mapDataRef.current = mapData;
  showLabelsRef.current = showLabels;

  useEffect(() => {
    if (!canInitializeMapLibre() || mapContainerRef.current === null) {
      return undefined;
    }

    let disposed = false;
    let mapLoaded = false;
    let map: { remove: () => void } | undefined;

    void import("maplibre-gl")
      .then((maplibre) => {
        if (disposed || mapContainerRef.current === null) {
          return;
        }

        const nextMap = new maplibre.Map({
          attributionControl: { compact: true },
          bounds: [
            [mapData.bounds[0], mapData.bounds[1]],
            [mapData.bounds[2], mapData.bounds[3]],
          ],
          container: mapContainerRef.current,
          fitBoundsOptions: { padding: 48 },
          style: styleUrl,
        });
        const canvas = nextMap.getCanvas();
        canvas.setAttribute("aria-hidden", "true");
        canvas.setAttribute("role", "presentation");
        canvas.tabIndex = -1;
        map = nextMap;
        mapInstanceRef.current = nextMap;
        void nextMap.once("load", () => {
          if (disposed) {
            return;
          }

          try {
            const currentMapData = mapDataRef.current;

            if (currentMapData === undefined) {
              onUnavailable();
              return;
            }

            addShipmentLayers(nextMap, currentMapData, showLabelsRef.current, theme);
            fittedBoundsKeyRef.current = boundsKey(currentMapData.bounds);
            mapLoaded = true;
            mapLoadedRef.current = true;
          } catch {
            onUnavailable();
          }
        });
        void nextMap.once("error", () => {
          if (!disposed && !mapLoaded) {
            onUnavailable();
          }
        });
      })
      .catch(() => {
        if (!disposed) {
          onUnavailable();
        }
      });

    return () => {
      disposed = true;
      fittedBoundsKeyRef.current = undefined;
      mapLoadedRef.current = false;
      mapInstanceRef.current = null;
      map?.remove();
    };
  }, [onUnavailable, styleUrl, theme]);

  useEffect(() => {
    const map = mapInstanceRef.current;

    if (map === null || !mapLoadedRef.current) {
      return;
    }

    updateShipmentSources(map, mapData);
    const nextBoundsKey = boundsKey(mapData.bounds);

    if (fittedBoundsKeyRef.current !== nextBoundsKey) {
      fittedBoundsKeyRef.current = nextBoundsKey;
      fitShipmentBounds(map, mapData.bounds, { duration: 240 });
    }
  }, [mapData]);

  useEffect(() => {
    const map = mapInstanceRef.current;

    if (map === null || !mapLoadedRef.current) {
      return;
    }

    const visibility = showLabels ? "visible" : "none";
    map.setLayoutProperty("shipment-checkpoint-labels", "visibility", visibility);
    map.setLayoutProperty("shipment-exception-labels", "visibility", visibility);
  }, [showLabels]);

  useEffect(() => {
    const map = mapInstanceRef.current;

    if (map === null || mapViewCommand === undefined) {
      return;
    }

    if (mapViewCommand.kind === "zoomIn") {
      void map.zoomIn({ duration: 240 });
      return;
    }

    fitShipmentBounds(map, mapData.bounds, { duration: 240 });
  }, [mapData.bounds, mapViewCommand]);

  return (
    <div
      className={styles["realMapCanvas"]}
      data-map-provider="maplibre"
      data-map-style-url={styleUrl}
      data-map-theme={theme}
      ref={mapContainerRef}
    >
      <span className={styles["realMapFallbackLabel"]}>{label}</span>
    </div>
  );
}

function updateShipmentSources(
  map: import("maplibre-gl").Map,
  mapData: ReturnType<typeof buildShipmentMapData>,
): void {
  setGeoJsonSourceData(map, "shipment-route", mapData.route);
  setGeoJsonSourceData(map, "shipment-checkpoints", mapData.checkpoints);
  setGeoJsonSourceData(map, "shipment-exceptions", mapData.exceptions);
  setGeoJsonSourceData(map, "shipment-driver", mapData.driver);
}

function fitShipmentBounds(
  map: import("maplibre-gl").Map,
  bounds: ReturnType<typeof buildShipmentMapData>["bounds"],
  options: { readonly duration: number },
): void {
  map.fitBounds(
    [
      [bounds[0], bounds[1]],
      [bounds[2], bounds[3]],
    ],
    { duration: options.duration, padding: 48 },
  );
}

function boundsKey(bounds: ReturnType<typeof buildShipmentMapData>["bounds"]): string {
  return bounds.join(",");
}

function setGeoJsonSourceData(
  map: import("maplibre-gl").Map,
  sourceId: string,
  data: unknown,
): void {
  const source = map.getSource(sourceId);

  if (isMutableGeoJsonSource(source)) {
    source.setData(data);
  }
}

function isMutableGeoJsonSource(
  source: ReturnType<import("maplibre-gl").Map["getSource"]>,
): source is ReturnType<import("maplibre-gl").Map["getSource"]> & {
  readonly setData: (nextData: unknown) => void;
} {
  return (
    source !== undefined && typeof (source as { readonly setData?: unknown }).setData === "function"
  );
}

function addShipmentLayers(
  map: import("maplibre-gl").Map,
  mapData: ReturnType<typeof buildShipmentMapData>,
  showLabels: boolean,
  theme: "dark" | "light",
): void {
  map.addSource("shipment-route", { data: mapData.route, type: "geojson" });
  map.addSource("shipment-checkpoints", { data: mapData.checkpoints, type: "geojson" });
  map.addSource("shipment-exceptions", { data: mapData.exceptions, type: "geojson" });
  map.addSource("shipment-driver", { data: mapData.driver, type: "geojson" });

  map.addLayer({
    id: "shipment-route-casing",
    paint: {
      "line-blur": 1,
      "line-color": theme === "dark" ? "#02070d" : "#ffffff",
      "line-opacity": 0.86,
      "line-width": 8,
    },
    source: "shipment-route",
    type: "line",
  });
  map.addLayer({
    id: "shipment-route-glow",
    paint: {
      "line-blur": 4,
      "line-color": "#0ea5e9",
      "line-opacity": theme === "dark" ? 0.36 : 0.18,
      "line-width": 10,
    },
    source: "shipment-route",
    type: "line",
  });
  map.addLayer({
    id: "shipment-route-line",
    paint: {
      "line-color": theme === "dark" ? "#38bdf8" : "#0b7cff",
      "line-opacity": 0.9,
      "line-width": 4,
    },
    source: "shipment-route",
    type: "line",
  });
  map.addLayer({
    id: "shipment-route-dashes",
    layout: {
      "line-cap": "round",
    },
    paint: {
      "line-color": theme === "dark" ? "#dbeafe" : "#075985",
      "line-dasharray": [0.2, 2],
      "line-opacity": 0.72,
      "line-width": 2,
    },
    source: "shipment-route",
    type: "line",
  });
  map.addLayer({
    id: "shipment-checkpoint-circles",
    paint: {
      "circle-color": [
        "match",
        ["get", "status"],
        "completed",
        "#22c55e",
        "arrived",
        "#0b7cff",
        "missed",
        "#ef4444",
        "#94a3b8",
      ],
      "circle-radius": 7,
      "circle-stroke-color": "#ffffff",
      "circle-stroke-width": 2,
    },
    source: "shipment-checkpoints",
    type: "circle",
  });
  map.addLayer({
    id: "shipment-exception-halos",
    paint: {
      "circle-color": "#ef4444",
      "circle-opacity": 0.18,
      "circle-radius": 17,
      "circle-stroke-color": "#ef4444",
      "circle-stroke-opacity": 0.7,
      "circle-stroke-width": 1,
    },
    source: "shipment-exceptions",
    type: "circle",
  });
  map.addLayer({
    id: "shipment-exception-circles",
    paint: {
      "circle-color": "#ef4444",
      "circle-radius": 9,
      "circle-stroke-color": "#ffffff",
      "circle-stroke-width": 2,
    },
    source: "shipment-exceptions",
    type: "circle",
  });
  map.addLayer({
    id: "shipment-exception-glyphs",
    layout: {
      "text-allow-overlap": true,
      "text-field": "!",
      "text-font": mapTextFont(),
      "text-ignore-placement": true,
      "text-size": 14,
    },
    paint: {
      "text-color": theme === "dark" ? "#02070d" : "#ffffff",
      "text-halo-color": "#ef4444",
      "text-halo-width": 0.5,
    },
    source: "shipment-exceptions",
    type: "symbol",
  });
  map.addLayer({
    id: "shipment-driver-circle",
    paint: {
      "circle-color": "#0b7cff",
      "circle-radius": 6,
      "circle-stroke-color": "#ffffff",
      "circle-stroke-width": 2,
    },
    source: "shipment-driver",
    type: "circle",
  });
  map.addLayer({
    id: "shipment-checkpoint-labels",
    layout: {
      "text-field": ["get", "label"],
      "text-font": mapTextFont(),
      "text-offset": [0, 1.3],
      "text-size": 12,
      visibility: showLabels ? "visible" : "none",
    },
    paint: {
      "text-color": theme === "dark" ? "#f8fafc" : "#0f172a",
      "text-halo-color": theme === "dark" ? "#02070d" : "#ffffff",
      "text-halo-width": 1,
    },
    source: "shipment-checkpoints",
    type: "symbol",
  });
  map.addLayer({
    id: "shipment-exception-labels",
    layout: {
      "text-field": ["get", "label"],
      "text-font": mapTextFont(),
      "text-offset": [0, 1.6],
      "text-size": 12,
      visibility: showLabels ? "visible" : "none",
    },
    paint: {
      "text-color": "#ef4444",
      "text-halo-color": theme === "dark" ? "#02070d" : "#ffffff",
      "text-halo-width": 1,
    },
    source: "shipment-exceptions",
    type: "symbol",
  });
}

function canInitializeMapLibre(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof Worker !== "undefined" &&
    typeof WebGLRenderingContext !== "undefined"
  );
}
