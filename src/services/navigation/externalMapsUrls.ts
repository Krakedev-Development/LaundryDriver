import { facilities } from "../../domain/catalog";
import { pickupStatuses, type Order } from "../../domain/models";

export const GUAYAQUIL_FALLBACK = {
  latitude: -2.1894,
  longitude: -79.8891,
} as const;

export interface NavigationTarget {
  latitude: number;
  longitude: number;
  addressFull: string;
  isPickup: boolean;
  stopKind: "PICKUP" | "DELIVERY" | "FACILITY";
}

function isValidCoordinate(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value !== 0;
}

export function buildGoogleMapsDirectionsUrl(
  latitude: number,
  longitude: number,
): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`;
}

export function buildWazeDirectionsUrl(
  latitude: number,
  longitude: number,
): string {
  return `https://waze.com/ul?ll=${latitude},${longitude}&navigate=yes`;
}

export function resolveOrderNavigationTarget(order: Order): NavigationTarget {
  if (["PICKED_UP", "HEADING_TO_FACILITY"].includes(order.status)) {
    const facility = facilities.find(
      (f) => f.name === order.facilityName || f.id === order.facilityName,
    );
    const lat = isValidCoordinate(order.facilityLatitude)
      ? order.facilityLatitude
      : isValidCoordinate(facility?.latitude)
        ? facility.latitude
        : 0;
    const lng = isValidCoordinate(order.facilityLongitude)
      ? order.facilityLongitude
      : isValidCoordinate(facility?.longitude)
        ? facility.longitude
        : 0;
    return {
      latitude: lat,
      longitude: lng,
      addressFull:
        order.facilityAddress ??
        facility?.address ??
        (order.facilityName || "Sede asignada"),
      isPickup: false,
      stopKind: "FACILITY",
    };
  }

  const isPickup = pickupStatuses.includes(order.status);
  const leg = isPickup
    ? order.fulfillmentPlan.inbound
    : order.fulfillmentPlan.outbound;
  const addressFull =
    (isPickup ? order.pickup.addressFull : order.delivery.addressFull) ||
    leg?.addressFull ||
    (isPickup ? "Punto de recogida" : "Punto de entrega");

  const latitude = isValidCoordinate(leg?.latitude) ? leg.latitude : 0;
  const longitude = isValidCoordinate(leg?.longitude) ? leg.longitude : 0;

  return {
    latitude,
    longitude,
    addressFull,
    isPickup,
    stopKind: isPickup ? "PICKUP" : "DELIVERY",
  };
}
