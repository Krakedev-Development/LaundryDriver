import { createContext, useContext } from "react";
import {
  driverOrdersService,
  type ManualDriverStatus,
} from "../../../services/orders/driverOrdersService";

// El contexto vive en su propio archivo: así, al recargar en caliente el proveedor durante el
// desarrollo, no se crea un contexto nuevo que deje a las pantallas sin proveedor.

export type LocationStatus =
  | "idle" // sesión cerrada
  | "requesting" // pidiendo permiso u obteniendo la primera posición
  | "granted" // enviando la ubicación real
  | "denied" // permiso negado, se puede volver a pedir
  | "blocked" // permiso negado de forma permanente: se cambia en los ajustes del teléfono
  | "disabled" // la ubicación del teléfono está apagada
  | "error";

/** Ubicación con la pantalla bloqueada o con otra app encima (Google Maps, Waze). */
export type BackgroundLocationStatus =
  | "idle" // sin ubicación en primer plano todavía
  | "unsupported" // web o Expo Go: solo hay seguimiento con la app abierta
  | "needs_permission" // falta el permiso "Permitir siempre"
  | "ready";

export interface LiveLocationValue {
  status: LocationStatus;
  background: BackgroundLocationStatus;
  /** Pide "Permitir siempre" (o abre los ajustes) y arranca el seguimiento en segundo plano. */
  enableBackground(): Promise<void>;
  /** Pide el permiso otra vez o abre los ajustes si quedó bloqueado. */
  activate(): Promise<void>;
  /** Conectarse (Disponible) o desconectarse; el servidor confirma el estado resultante. */
  sendStatus(status: ManualDriverStatus): Promise<void>;
}

export const LiveLocationContext = createContext<LiveLocationValue | null>(null);

// Sin proveedor la pantalla no se rompe: el estado se sigue enviando, sin ubicación.
const fallback: LiveLocationValue = {
  status: "idle",
  background: "idle",
  enableBackground: async () => {},
  activate: async () => {},
  sendStatus: async (status) => {
    await driverOrdersService.setMyStatus(status);
  },
};

export function useLiveLocation(): LiveLocationValue {
  const context = useContext(LiveLocationContext);
  if (!context) {
    if (__DEV__)
      console.warn(
        "LiveLocationProvider no está montado: la ubicación no se está enviando.",
      );
    return fallback;
  }
  return context;
}
