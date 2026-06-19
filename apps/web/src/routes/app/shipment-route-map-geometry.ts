import type { ShipmentCoordinate, ShipmentRouteGeometryDoc } from "../../convex/api.js";

export function shipmentRouteGeometryForMap(
  routeGeometry: ShipmentRouteGeometryDoc | null,
): readonly ShipmentCoordinate[] | undefined {
  if (routeGeometry === null || routeGeometry.provider === "seed") {
    return undefined;
  }

  return routeGeometry.coordinates;
}
