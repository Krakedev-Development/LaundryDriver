import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { contentColors } from "../../../components/ui";
import { useFeedback } from "../../../components/overlay/OverlayContext";
import { friendlyError, tactile } from "../../../design-system/interaction";
import { orderLabel, type OrderStatus } from "../../../domain/models";
import { visibleOrders } from "../../../domain/repository";
import type { ManualDriverStatus } from "../../../services/orders/driverOrdersService";
import { driverSocketService } from "../../../services/realtime/driverSocketService";
import { useApp } from "../../../store/AppProvider";
import { useLiveLocation } from "../model/LiveLocationContext";
import {
  availabilityPendingDetail,
  availabilitySuccessMessage,
  availabilityView,
  type AvailabilityTone,
} from "../model/driverAvailability";
import { AvailabilitySwitch } from "./AvailabilitySwitch";

const TONE_COLOR: Record<AvailabilityTone, string> = {
  available: "#10B981",
  service: "#3578CB",
  paused: "#D99B26",
  offline: "#94A3B8",
};

// Etapas en las que el chofer está haciendo el servicio (desde "Iniciar recorrido").
const SERVICE_STATUSES: OrderStatus[] = [
  "HEADING_TO_PICKUP",
  "ARRIVED_FOR_PICKUP",
  "PICKED_UP",
  "HEADING_TO_FACILITY",
  "OUT_FOR_DELIVERY",
  "ARRIVED_FOR_DELIVERY",
];

const ONLINE_CHECK_MS = 10_000;

// Conexión en vivo con el servidor: sin ella el estado mostrado puede estar desactualizado. Se
// asume conectada al abrir y se revisa cada 10 s, para no mostrar el aviso mientras la conexión
// todavía se está autenticando.
function useLiveConnection(): boolean {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const check = () => setOnline(driverSocketService.connected);
    driverSocketService.on("authenticated", check);
    const timer = setInterval(check, ONLINE_CHECK_MS);
    return () => {
      driverSocketService.off("authenticated", check);
      clearInterval(timer);
    };
  }, []);
  return online;
}

/**
 * Disponibilidad del chofer: estado confirmado por el servidor e interruptor de conexión. Lo usan
 * la pantalla de ruta y el perfil. No calcula estados: solo pide conectarse, desconectarse o
 * reanudar con la acción existente y muestra lo que el servidor confirma. `embedded` lo muestra
 * sin borde propio, para usarlo dentro de una sección que ya tiene uno (perfil).
 */
export function DriverAvailabilityControl({ embedded = false }: { embedded?: boolean }) {
  const { state } = useApp();
  const { sendStatus } = useLiveLocation();
  const notify = useFeedback();
  const online = useLiveConnection();
  const [pending, setPending] = useState<ManualDriverStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const locked = useRef(false);

  const driver = state.driver;
  const serviceOrder = visibleOrders(state).find((o) => SERVICE_STATUSES.includes(o.status));
  const view = availabilityView({
    status: driver.operationalStatus,
    reason: driver.statusReason,
    statusChangedAt: driver.statusChangedAt,
    serviceLabel: serviceOrder ? orderLabel(serviceOrder) : null,
  });
  const color = TONE_COLOR[view.tone];

  const request = async (status: ManualDriverStatus) => {
    // Un solo pedido a la vez: pulsaciones seguidas no generan solicitudes duplicadas.
    if (locked.current) return;
    locked.current = true;
    const previous = driver.operationalStatus;
    tactile("medium");
    setPending(status);
    setError(null);
    try {
      await sendStatus(status);
      const message = availabilitySuccessMessage(previous, status);
      if (notify) notify(message, "success");
      tactile("success");
    } catch (cause) {
      // El estado global no cambia: se sigue mostrando el último confirmado.
      setError(`No se pudo actualizar tu disponibilidad. ${friendlyError(cause)}`);
      tactile("error");
    } finally {
      locked.current = false;
      setPending(null);
    }
  };

  const switchOn = pending ? pending !== "OFFLINE" : view.switchOn;
  const detail = pending ? availabilityPendingDetail(driver.operationalStatus, pending) : view.detail;
  const staleNote = !online && !view.canResume ? "Sin conexión en vivo · puede estar desactualizado" : null;
  const showFooter = Boolean(view.note);

  return (
    <View style={[styles.card, embedded && styles.embedded]} testID="driver-availability">
      <View style={styles.row}>
        <View style={styles.texts} accessibilityLiveRegion="polite">
          <View style={styles.labelRow}>
            <View style={[styles.dot, { backgroundColor: color }]} />
            <Text style={styles.label} numberOfLines={1}>
              {view.label}
            </Text>
          </View>
          <Text style={styles.detail} numberOfLines={2}>
            {detail}
          </Text>
        </View>
        <AvailabilitySwitch
          on={switchOn}
          color={color}
          locked={view.switchLocked}
          busy={pending !== null}
          accessibilityLabel={`Conexión. Estado: ${view.label}`}
          accessibilityHint={view.accessibilityHint}
          onToggle={() => view.toggleTo && void request(view.toggleTo)}
        />
      </View>

      {showFooter && (
        <View style={styles.footer}>
          <Text style={styles.note}>{view.note}</Text>
          {view.canResume && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Reanudar disponibilidad"
              aria-disabled={pending !== null}
              aria-busy={pending === "AVAILABLE"}
              disabled={pending !== null}
              hitSlop={{ top: 8, bottom: 8 }}
              onPress={() => void request("AVAILABLE")}
              style={({ pressed }) => [
                styles.resume,
                (pressed || pending !== null) && { opacity: 0.6 },
              ]}
            >
              <Text style={styles.resumeText}>Reanudar</Text>
            </Pressable>
          )}
        </View>
      )}

      {staleNote && !error && <Text style={styles.stale}>{staleNote}</Text>}
      {error && (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: contentColors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  embedded: { borderWidth: 0, borderRadius: 0, backgroundColor: "transparent" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 44 },
  texts: { flex: 1, gap: 2 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: "600", color: contentColors.text },
  detail: { fontSize: 13, lineHeight: 18, color: contentColors.muted, paddingLeft: 16 },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: contentColors.divider,
    paddingTop: 8,
  },
  note: { flex: 1, fontSize: 12, lineHeight: 18, color: contentColors.muted },
  resume: {
    minHeight: 32,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: contentColors.border,
    justifyContent: "center",
  },
  resumeText: { fontSize: 13, fontWeight: "700", color: contentColors.info },
  stale: { fontSize: 12, lineHeight: 18, color: contentColors.warning },
  error: { fontSize: 12, lineHeight: 18, fontWeight: "600", color: contentColors.danger },
});
