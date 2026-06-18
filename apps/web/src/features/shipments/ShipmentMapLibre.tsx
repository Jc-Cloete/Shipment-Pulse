import { useEffect, useMemo, useRef, type ReactNode } from "react";
import type { WebMapProviderConfig } from "../../config/env.js";
import { buildShipmentMapData } from "./shipment-map-data.js";
import styles from "./shipment-components.module.css";
import type {
  ShipmentCoordinate,
  ShipmentMapCheckpoint,
  ShipmentMapExceptionMarker,
} from "./shipment-types.js";

export type ShipmentMapLibreProps = {
  readonly activeDriver?: ShipmentCoordinate | undefined;
  readonly checkpoints: readonly ShipmentMapCheckpoint[];
  readonly exceptionMarkers: readonly ShipmentMapExceptionMarker[];
  readonly label: string;
  readonly mapProvider: Extract<WebMapProviderConfig, { readonly kind: "maplibre" }>;
  readonly onUnavailable: () => void;
  readonly routeGeometry?: readonly ShipmentCoordinate[] | undefined;
  readonly showLabels: boolean;
};

export function ShipmentMapLibre({
  activeDriver,
  checkpoints,
  exceptionMarkers,
  label,
  mapProvider,
  onUnavailable,
  routeGeometry,
  showLabels,
}: ShipmentMapLibreProps): ReactNode {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapData = useMemo(
    () => buildShipmentMapData({ activeDriver, checkpoints, exceptionMarkers, routeGeometry }),
    [activeDriver, checkpoints, exceptionMarkers, routeGeometry],
  );

  useEffect(() => {
    if (!canInitializeMapLibre() || mapContainerRef.current === null) {
      return undefined;
    }

    let disposed = false;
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
          style: mapProvider.styleUrl,
        });
        map = nextMap;
        nextMap.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");
        void nextMap.once("load", () => {
          if (disposed) {
            return;
          }

          addShipmentLayers(nextMap, mapData, showLabels);
        });
        void nextMap.once("error", () => {
          if (!disposed) {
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
      map?.remove();
    };
  }, [mapData, mapProvider.styleUrl, onUnavailable, showLabels]);

  return (
    <div
      aria-label="Real shipment basemap"
      className={styles["realMapCanvas"]}
      data-map-provider="maplibre"
      data-map-style-url={mapProvider.styleUrl}
      ref={mapContainerRef}
      role="img"
    >
      <span className={styles["realMapFallbackLabel"]}>{label}</span>
    </div>
  );
}

function addShipmentLayers(
  map: import("maplibre-gl").Map,
  mapData: ReturnType<typeof buildShipmentMapData>,
  showLabels: boolean,
): void {
  map.addSource("shipment-route", { data: mapData.route, type: "geojson" });
  map.addSource("shipment-checkpoints", { data: mapData.checkpoints, type: "geojson" });
  map.addSource("shipment-exceptions", { data: mapData.exceptions, type: "geojson" });
  map.addSource("shipment-driver", { data: mapData.driver, type: "geojson" });

  map.addLayer({
    id: "shipment-route-line",
    paint: {
      "line-color": "#0ea5e9",
      "line-opacity": 0.9,
      "line-width": 4,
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
    id: "shipment-exception-circles",
    paint: {
      "circle-color": "#ef4444",
      "circle-radius": 8,
      "circle-stroke-color": "#ffffff",
      "circle-stroke-width": 2,
    },
    source: "shipment-exceptions",
    type: "circle",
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
      "text-offset": [0, 1.3],
      "text-size": 12,
      visibility: showLabels ? "visible" : "none",
    },
    paint: {
      "text-color": "#f8fafc",
      "text-halo-color": "#02070d",
      "text-halo-width": 1,
    },
    source: "shipment-checkpoints",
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
