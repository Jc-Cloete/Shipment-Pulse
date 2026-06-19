import {
  Camera,
  GeoJSONSource,
  Layer,
  Map as MapLibreMap,
  type CameraRef,
  type LngLatBounds,
  type MapRef,
} from "@maplibre/maplibre-react-native";
import { Badge, useMobileTheme } from "@starter/ui-mobile";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { MobileMapProviderConfig } from "../../config/mobile-env";
import { buildDriverShipmentMapData } from "./driver-shipment-map-data";
import type { DriverCheckpoint } from "./driver-types";

type MapViewCommand = {
  readonly id: number;
  readonly kind: "centerRoute" | "zoomIn";
};

export type DriverShipmentMapProps = {
  readonly checkpoints: readonly DriverCheckpoint[];
  readonly currentCheckpointId?: string | undefined;
  readonly label: string;
  readonly mapProvider: MobileMapProviderConfig;
  readonly mapViewCommand?: MapViewCommand | undefined;
  readonly onTouchActiveChange?: ((active: boolean) => void) | undefined;
  readonly resolvedTheme: "dark" | "light";
  readonly routeGeometry?: readonly DriverCheckpoint["coordinates"][] | undefined;
  readonly routeSummary: string;
  readonly routeUnavailable: boolean;
  readonly routeUnavailableReason: string;
  readonly showLabels: boolean;
};

const cameraPadding = { bottom: 42, left: 42, right: 42, top: 72 } as const;

export function DriverShipmentMap({
  checkpoints,
  currentCheckpointId,
  label,
  mapProvider,
  mapViewCommand,
  onTouchActiveChange,
  resolvedTheme,
  routeGeometry,
  routeSummary,
  routeUnavailable,
  routeUnavailableReason,
  showLabels,
}: DriverShipmentMapProps): ReactNode {
  const theme = useMobileTheme();
  const mapRef = useRef<MapRef>(null);
  const cameraRef = useRef<CameraRef>(null);
  const [styleFailed, setStyleFailed] = useState(false);
  const mapData = useMemo(
    () =>
      buildDriverShipmentMapData({
        checkpoints,
        currentCheckpointId,
        routeGeometry: routeUnavailable ? undefined : routeGeometry,
      }),
    [checkpoints, currentCheckpointId, routeGeometry, routeUnavailable],
  );
  const bounds = useMemo(() => expandedBounds(mapData.bounds), [mapData.bounds]);
  const styleUrl =
    mapProvider.kind === "maplibre" ? mapProvider.styleUrls[resolvedTheme] : undefined;
  const canRenderNativeMap = styleUrl !== undefined && !styleFailed;
  const routeStatusTitle = routeUnavailable ? "Route unavailable" : "Road route";
  const routeStatusMeta = routeUnavailable ? routeUnavailableReason : routeSummary;

  useEffect(() => {
    setStyleFailed(false);
  }, [styleUrl]);

  useEffect(() => {
    if (!canRenderNativeMap || mapViewCommand === undefined) {
      return;
    }

    if (mapViewCommand.kind === "zoomIn") {
      void mapRef.current?.getZoom().then((zoom) => {
        cameraRef.current?.zoomTo(Math.min(zoom + 1.4, 18), {
          duration: 240,
          easing: "ease",
        });
      });
      return;
    }

    cameraRef.current?.fitBounds(bounds, {
      duration: 240,
      easing: "ease",
      padding: cameraPadding,
    });
  }, [bounds, canRenderNativeMap, mapViewCommand]);

  const handleTouchStart = useCallback(() => {
    onTouchActiveChange?.(true);
  }, [onTouchActiveChange]);

  const handleTouchEnd = useCallback(() => {
    onTouchActiveChange?.(false);
  }, [onTouchActiveChange]);

  if (!canRenderNativeMap) {
    return (
      <View
        accessibilityLabel={label}
        accessibilityRole="image"
        style={[
          styles.fallbackSurface,
          {
            backgroundColor: theme.color.surfacePanelRaised,
            borderColor: theme.color.border,
          },
        ]}
      >
        <Badge tone="warning">Map unavailable</Badge>
        <Text style={[styles.fallbackTitle, { color: theme.color.text }]}>
          {styleUrl === undefined ? "Map style is not configured" : "Map style failed to load"}
        </Text>
        <Text style={[styles.fallbackMeta, { color: theme.color.textMuted }]}>
          Configure the same public MapLibre style URLs used by web to render the native basemap.
        </Text>
      </View>
    );
  }

  return (
    <View
      onTouchCancel={handleTouchEnd}
      onTouchEnd={handleTouchEnd}
      onTouchStart={handleTouchStart}
      style={styles.mapSurface}
      testID="driver-shipment-map-surface"
    >
      <MapLibreMap
        accessibilityLabel={label}
        androidView="texture"
        attribution
        attributionPosition={{ bottom: 8, right: 8 }}
        compass
        compassPosition={{ top: 10, right: 10 }}
        dragPan
        logo={false}
        mapStyle={styleUrl}
        onDidFailLoadingMap={() => {
          setStyleFailed(true);
        }}
        ref={mapRef}
        scaleBar={false}
        style={styles.map}
        testID="driver-shipment-native-map"
        touchPitch={false}
        touchRotate={false}
        touchZoom
        tintColor={theme.color.primary}
      >
        <Camera
          initialViewState={{
            bounds,
            padding: cameraPadding,
          }}
          maxZoom={18}
          minZoom={4}
          ref={cameraRef}
        />
        <GeoJSONSource data={mapData.route} id="shipment-route">
          <Layer
            id="shipment-route-casing"
            paint={{
              "line-blur": 1,
              "line-color": resolvedTheme === "dark" ? "#02070d" : "#ffffff",
              "line-opacity": 0.86,
              "line-width": 8,
            }}
            type="line"
          />
          <Layer
            id="shipment-route-glow"
            paint={{
              "line-blur": 4,
              "line-color": "#0ea5e9",
              "line-opacity": resolvedTheme === "dark" ? 0.36 : 0.18,
              "line-width": 10,
            }}
            type="line"
          />
          <Layer
            id="shipment-route-line"
            paint={{
              "line-color": resolvedTheme === "dark" ? "#38bdf8" : "#0b7cff",
              "line-opacity": 0.9,
              "line-width": 4,
            }}
            type="line"
          />
          <Layer
            id="shipment-route-dashes"
            layout={{ "line-cap": "round" }}
            paint={{
              "line-color": resolvedTheme === "dark" ? "#dbeafe" : "#075985",
              "line-dasharray": [0.2, 2],
              "line-opacity": 0.72,
              "line-width": 2,
            }}
            type="line"
          />
        </GeoJSONSource>
        <GeoJSONSource data={mapData.checkpoints} id="shipment-checkpoints">
          <Layer
            id="shipment-checkpoint-circles"
            paint={{
              "circle-color": [
                "match",
                ["get", "status"],
                "completed",
                "#22c55e",
                "arrived",
                "#0b7cff",
                "current",
                "#0b7cff",
                "missed",
                "#ef4444",
                "#94a3b8",
              ],
              "circle-radius": 7,
              "circle-stroke-color": "#ffffff",
              "circle-stroke-width": 2,
            }}
            type="circle"
          />
          <Layer
            id="shipment-checkpoint-labels"
            layout={{
              "text-field": ["get", "label"],
              "text-font": ["Noto Sans Regular"],
              "text-offset": [0, 1.3],
              "text-size": 12,
              visibility: showLabels ? "visible" : "none",
            }}
            paint={{
              "text-color": resolvedTheme === "dark" ? "#f8fafc" : "#0f172a",
              "text-halo-color": resolvedTheme === "dark" ? "#02070d" : "#ffffff",
              "text-halo-width": 1,
            }}
            type="symbol"
          />
        </GeoJSONSource>
      </MapLibreMap>
      <View
        pointerEvents="none"
        style={[
          styles.routeStatusBadge,
          {
            backgroundColor: theme.color.surfacePanelGlass,
            borderColor: routeUnavailable ? theme.color.warning : theme.color.border,
          },
        ]}
      >
        <Text style={[styles.routeStatusTitle, { color: theme.color.text }]}>
          {routeStatusTitle}
        </Text>
        {routeStatusMeta.length === 0 ? null : (
          <Text style={[styles.routeStatusMeta, { color: theme.color.textMuted }]}>
            {routeStatusMeta}
          </Text>
        )}
      </View>
      <View pointerEvents="none" style={styles.accessibilityMarkers}>
        {checkpoints.map((checkpoint) => {
          const selected = checkpoint.id === currentCheckpointId || checkpoint.status === "arrived";

          return (
            <View
              accessible
              accessibilityLabel={`${checkpoint.label}, ${checkpointAccessibilityMeta(
                checkpoint,
                selected,
              )}`}
              accessibilityRole="image"
              accessibilityState={{ selected }}
              key={checkpoint.id}
              style={styles.accessibilityMarker}
            />
          );
        })}
      </View>
    </View>
  );
}

function checkpointAccessibilityMeta(checkpoint: DriverCheckpoint, selected: boolean): string {
  if (checkpoint.status === "completed") {
    return "Completed";
  }
  if (checkpoint.status === "missed") {
    return "Exception";
  }
  if (selected || checkpoint.status === "arrived") {
    return "Current";
  }
  return "Pending";
}

function expandedBounds(bounds: readonly [number, number, number, number]): LngLatBounds {
  const [west, south, east, north] = bounds;
  const longitudePadding = Math.max((east - west) * 0.08, 0.01);
  const latitudePadding = Math.max((north - south) * 0.08, 0.01);

  return [
    west - longitudePadding,
    south - latitudePadding,
    east + longitudePadding,
    north + latitudePadding,
  ];
}

const styles = StyleSheet.create({
  accessibilityMarker: {
    height: 1,
    opacity: 0,
    width: 1,
  },
  accessibilityMarkers: {
    bottom: 0,
    height: 1,
    left: 0,
    overflow: "hidden",
    position: "absolute",
    width: 1,
  },
  fallbackMeta: {
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 18,
    textAlign: "center",
  },
  fallbackSurface: {
    alignItems: "center",
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
    height: 240,
    justifyContent: "center",
    padding: 20,
    width: "100%",
  },
  fallbackTitle: {
    fontSize: 18,
    fontWeight: "900",
    lineHeight: 24,
    textAlign: "center",
  },
  map: {
    flex: 1,
  },
  mapSurface: {
    alignSelf: "stretch",
    height: 240,
    overflow: "hidden",
    position: "relative",
    width: "100%",
  },
  routeStatusBadge: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 2,
    left: 12,
    maxWidth: "54%",
    paddingHorizontal: 10,
    paddingVertical: 8,
    position: "absolute",
    top: 12,
  },
  routeStatusMeta: {
    fontSize: 11,
    fontWeight: "700",
    lineHeight: 15,
  },
  routeStatusTitle: {
    fontSize: 12,
    fontWeight: "900",
    lineHeight: 16,
  },
});
