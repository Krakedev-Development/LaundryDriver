import type { Driver, OperationalStatus } from "../../../domain/models";
import type { ManualDriverStatus } from "../../../services/orders/driverOrdersService";

// Cómo se presenta la disponibilidad del chofer. El estado lo confirma el servidor; aquí solo se
// decide qué se muestra y qué acción manual está permitida (conectarse, desconectarse, reanudar).

export type AvailabilityTone = "available" | "service" | "paused" | "offline";

export interface AvailabilityView {
  tone: AvailabilityTone;
  /** Estado operativo confirmado. */
  label: string;
  /** Texto breve y contextual bajo el estado. */
  detail: string;
  /** Línea secundaria opcional (pausa y cierre de la sede). */
  note: string | null;
  /** Posición del interruptor: la intención de conexión, no el estado operativo. */
  switchOn: boolean;
  /** Bloqueado: no hay acción manual posible (servicio en curso). */
  switchLocked: boolean;
  /** Lo que pide el interruptor al tocarlo; null si está bloqueado. */
  toggleTo: ManualDriverStatus | null;
  /** Solo en pausa: acción secundaria para volver a recibir pedidos. */
  canResume: boolean;
  /** Pista breve de la siguiente acción para lectores de pantalla. */
  accessibilityHint: string;
}

export const formatClock = (iso?: string | null): string | null => {
  if (!iso) return null;
  const at = new Date(iso);
  return Number.isNaN(at.getTime())
    ? null
    : at.toLocaleTimeString("es-EC", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
};

export function availabilityView(input: {
  status: OperationalStatus;
  reason?: Driver["statusReason"];
  statusChangedAt?: string | null;
  /** Código SOL del servicio en curso, si la app lo tiene. */
  serviceLabel?: string | null;
  clock?: (iso?: string | null) => string | null;
}): AvailabilityView {
  const clock = input.clock ?? formatClock;
  switch (input.status) {
    case "AVAILABLE":
      return {
        tone: "available",
        label: "Disponible",
        detail: "Recibiendo nuevas asignaciones",
        note: null,
        switchOn: true,
        switchLocked: false,
        toggleTo: "OFFLINE",
        canResume: false,
        accessibilityHint: "Desactiva para desconectarte",
      };
    case "ON_SERVICE":
      return {
        tone: "service",
        label: "En servicio",
        detail: input.serviceLabel
          ? `${input.serviceLabel} · Recorrido en curso`
          : "Recorrido en curso",
        note: null,
        switchOn: true,
        switchLocked: true,
        toggleTo: null,
        canResume: false,
        accessibilityHint: "No puedes desconectarte con un servicio en curso",
      };
    case "BREAK": {
      const since = clock(input.statusChangedAt);
      return {
        tone: "paused",
        label: "En pausa",
        detail: since ? `Sin señal GPS desde las ${since}` : "Sin señal GPS",
        note: null,
        // En el modelo, la pausa deja el interruptor apagado. Tocarlo reanuda.
        switchOn: false,
        switchLocked: false,
        toggleTo: "AVAILABLE",
        canResume: false,
        accessibilityHint: "Activa para reanudar y volver a recibir asignaciones",
      };
    }
    default:
      // Desconectado por cierre de la sede es una variante visual, no otro estado. El interruptor
      // sigue disponible: la app no conoce la hora de apertura y el servidor rechaza la conexión
      // mientras la sede siga cerrada.
      return {
        tone: "offline",
        label: "Desconectado",
        detail:
          input.reason === "OUT_OF_HOURS"
            ? "Sede fuera de horario de atención"
            : "No recibes nuevas asignaciones",
        note: input.reason === "OUT_OF_HOURS" ? "Podrás conectarte cuando la sede abra." : null,
        switchOn: false,
        switchLocked: false,
        toggleTo: "AVAILABLE",
        canResume: false,
        accessibilityHint: "Activa para conectarte",
      };
  }
}

/** Mensaje breve tras un cambio confirmado por el servidor. */
export function availabilitySuccessMessage(
  previous: OperationalStatus,
  requested: ManualDriverStatus,
): string {
  if (requested === "OFFLINE") return "Te has desconectado";
  return previous === "BREAK" ? "Disponibilidad reanudada" : "Ahora estás disponible";
}

/** Texto bajo el estado mientras se espera la respuesta del servidor. */
export function availabilityPendingDetail(
  previous: OperationalStatus,
  requested: ManualDriverStatus,
): string {
  if (requested === "OFFLINE") return "Desconectando…";
  return previous === "BREAK" ? "Reanudando…" : "Conectando…";
}
