import { theme } from "../design-system/tokens";
export const GUAYAQUIL_BASE = {
  latitude: -2.1894,
  longitude: -79.8891,
} as const;

export type StopKind = "PICKUP" | "DELIVERY" | "FACILITY";

/** Normalizes legacy placeholder coordinates around Guayaquil base (-2.1894, -79.8891). */
export function normalizeGuayaquilCoords(
  origin: { latitude: number; longitude: number },
  destination: { latitude: number; longitude: number },
) {
  const isLegacyOrigin = origin.latitude < -8 || origin.latitude === 0;
  const isLegacyDest = destination.latitude < -8 || destination.latitude === 0;

  if (!isLegacyOrigin && !isLegacyDest) {
    return { origin, destination };
  }

  const dLat =
    isLegacyOrigin && isLegacyDest
      ? Math.max(-0.025, Math.min(0.025, origin.latitude - destination.latitude))
      : 0.008;
  const dLng =
    isLegacyOrigin && isLegacyDest
      ? Math.max(
          -0.025,
          Math.min(0.025, origin.longitude - destination.longitude),
        )
      : -0.009;

  const normDest = isLegacyDest
    ? {
        latitude: GUAYAQUIL_BASE.latitude - 0.0032,
        longitude: GUAYAQUIL_BASE.longitude + 0.0038,
      }
    : destination;

  const normOrigin = isLegacyOrigin
    ? {
        latitude: normDest.latitude + (dLat || 0.0064),
        longitude: normDest.longitude + (dLng || -0.0076),
      }
    : origin;

  return { origin: normOrigin, destination: normDest };
}

export function stopKindMeta(kind: StopKind) {
  if (kind === "PICKUP") {
    return {
      label: "RECOGIDA",
      shortLabel: "Pickup",
      color: theme.colors.warning,
      ringBg: "rgba(245, 158, 11, 0.26)",
      icon: "cube" as const,
    };
  }
  if (kind === "FACILITY") {
    return {
      label: "PLANTA CENTRAL",
      shortLabel: "Planta",
      color: theme.colors.aqua,
      ringBg: "rgba(19, 111, 216, 0.26)",
      icon: "business" as const,
    };
  }
  return {
    label: "ENTREGA",
    shortLabel: "Delivery",
    color: theme.colors.lime,
    ringBg: "rgba(143, 207, 106, 0.28)",
    icon: "checkmark-done-circle" as const,
  };
}
