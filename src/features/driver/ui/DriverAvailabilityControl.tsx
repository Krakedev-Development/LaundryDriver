import { fonts } from "../../../design-system/fonts";
import { theme } from "../../../design-system/tokens";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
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
  available: theme.colors.success,
  service: theme.colors.aqua,
  paused: "#F5C16C",
  offline: theme.colors.disabled,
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
 * Disponibilidad del chofer: estado confirmado por el servidor e interruptor de conexión. Solo
 * aparece en la pantalla de ruta (el perfil muestra únicamente la etiqueta). No calcula estados:
 * solo pide conectarse, desconectarse o reanudar con la acción existente y muestra lo que el
 * servidor confirma.
 */
export function DriverAvailabilityControl({
  variant = "card",
}: {
  variant?: "card" | "hero";
}) {
  const hero = variant === "hero";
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
  const staleNote =
    !online && driver.operationalStatus !== "BREAK"
      ? "Sin conexión en vivo · puede estar desactualizado"
      : null;
  const showFooter = Boolean(view.note);
  const paused = view.tone === "paused";

  return (
    <View
      style={[styles.card, hero && styles.heroCard]}
      testID="driver-availability"
    >
      <View style={styles.row}>
        <View style={styles.texts} accessibilityLiveRegion="polite">
          <View style={styles.labelRow}>
            <View
              style={[
                styles.dot,
                { backgroundColor: hero && view.tone === "available" ? theme.colors.pistachio : color },
              ]}
            />
            <Text style={[styles.label, hero && styles.heroLabel]} numberOfLines={1}>
              {view.label}
            </Text>
          </View>
          <Text
            style={[styles.detail, hero && styles.heroDetail, hero && paused && styles.heroPausedDetail]}
            numberOfLines={2}
          >
            {detail}
          </Text>
        </View>
        <AvailabilitySwitch
          on={switchOn}
          color={hero ? (paused ? "#F5C16C" : theme.colors.pistachio) : color}
          thumbColor={hero ? theme.colors.heroDark : "#FFFFFF"}
          locked={view.switchLocked}
          busy={pending !== null}
          accessibilityLabel={`Conexión. Estado: ${view.label}`}
          accessibilityHint={view.accessibilityHint}
          onToggle={() => view.toggleTo && void request(view.toggleTo)}
        />
      </View>

      {showFooter && (
        <View style={styles.footer}>
          <Text style={[styles.note, hero && styles.heroDetail]}>{view.note}</Text>
        </View>
      )}

      {staleNote && !error && (
        <Text style={[styles.stale, hero && { color: theme.colors.softBlue }]}>
          {staleNote}
        </Text>
      )}
      {error && (
        <Text
          style={[styles.error, hero && { color: "#FECACA" }]}
          accessibilityRole="alert"
        >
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
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  heroCard: {
    backgroundColor: "rgba(255,255,255,0.10)",
    borderColor: "rgba(255,255,255,0.15)",
  },
  heroLabel: { color: theme.colors.onHeroDark, fontFamily: fonts.display, fontSize: 16, lineHeight: 22, fontWeight: "700" },
  heroDetail: { color: "#B9DEFF", fontFamily: fonts.body, fontSize: 12, lineHeight: 16 },
  heroPausedDetail: { color: "#F5C16C" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 44 },
  texts: { flex: 1, gap: 2 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20, color: contentColors.text },
  detail: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: contentColors.muted, paddingLeft: 16 },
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
  stale: { fontSize: 12, lineHeight: 18, color: contentColors.warning },
  error: { fontSize: 12, lineHeight: 18, fontWeight: "600", color: contentColors.danger },
});
