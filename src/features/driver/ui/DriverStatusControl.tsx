import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Button, contentColors, type IconName } from "../../../components/ui";
import { useApp } from "../../../store/AppProvider";
import { visibleOrders } from "../../../domain/repository";
import { orderLabel, type OperationalStatus, type OrderStatus } from "../../../domain/models";
import { tactile } from "../../../design-system/interaction";
import type { ManualDriverStatus } from "../../../services/orders/driverOrdersService";
import { useLiveLocation } from "../model/LiveLocationContext";

// Colores e ícono de cada estado; los comparten la tarjeta de ruta y el perfil.
export const driverStatusTheme: Record<
  OperationalStatus,
  { bg: string; border: string; ink: string; dot: string; icon: IconName }
> = {
  AVAILABLE: { bg: "#ECFDF5", border: "#6EE7B7", ink: "#065F46", dot: "#10B981", icon: "checkmark-circle" },
  ON_SERVICE: { bg: "#EFF6FF", border: "#93C5FD", ink: "#1E40AF", dot: "#2563EB", icon: "navigate-circle" },
  BREAK: { bg: "#FFFBEB", border: "#FCD34D", ink: "#92400E", dot: "#F59E0B", icon: "pause-circle" },
  OFFLINE: { bg: "#F1F5F9", border: "#CBD5E1", ink: "#475569", dot: "#64748B", icon: "power" },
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

const clock = (iso?: string | null) => {
  if (!iso) return null;
  const at = new Date(iso);
  return Number.isNaN(at.getTime())
    ? null
    : at.toLocaleTimeString("es-EC", { hour: "2-digit", minute: "2-digit" });
};

/**
 * El chofer solo elige conectarse o desconectarse. En servicio empieza al iniciar un recorrido,
 * En pausa llega si se pierde la conexión y fuera del horario de la sede queda desconectado.
 */
export function DriverStatusControl() {
  const { state } = useApp();
  const { sendStatus } = useLiveLocation();
  const driver = state.driver;
  const [busy, setBusy] = useState<ManualDriverStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const theme = driverStatusTheme[driver.operationalStatus];
  const serviceOrder = visibleOrders(state).find((o) => SERVICE_STATUSES.includes(o.status));

  const choose = async (status: ManualDriverStatus) => {
    if (busy) return;
    tactile("medium");
    setBusy(status);
    setError(null);
    try {
      await sendStatus(status);
    } catch (cause) {
      setError(
        cause instanceof Error && cause.message
          ? cause.message
          : "No se pudo cambiar tu estado. Revisa tu conexión e intenta de nuevo.",
      );
    } finally {
      setBusy(null);
    }
  };

  let message: string;
  let actions: { status: ManualDriverStatus; label: string; icon: IconName; primary: boolean }[] = [];
  switch (driver.operationalStatus) {
    case "ON_SERVICE":
      message = serviceOrder
        ? `Servicio en curso: ${orderLabel(serviceOrder)}. Al terminarlo vuelves a Disponible.`
        : "Tienes un servicio en curso. Al terminarlo vuelves a Disponible.";
      break;
    case "BREAK": {
      const since = clock(driver.statusChangedAt);
      message = `${since ? `A las ${since} perdimos` : "Perdimos"} tu conexión y te pusimos en pausa. No recibirás pedidos hasta que elijas cómo seguir.`;
      actions = [
        { status: "AVAILABLE", label: "Reanudar disponibilidad", icon: "play-circle-outline", primary: true },
        { status: "OFFLINE", label: "Desconectarme", icon: "power", primary: false },
      ];
      break;
    }
    case "OFFLINE":
      message =
        driver.statusReason === "OUT_OF_HOURS"
          ? "Tu sede está fuera de su horario de atención. Podrás conectarte cuando abra."
          : "Estás desconectado y no recibes pedidos.";
      actions = [{ status: "AVAILABLE", label: "Conectarme", icon: "power", primary: true }];
      break;
    default:
      message = "Recibes pedidos. Al iniciar un recorrido pasas a En servicio automáticamente.";
      actions = [{ status: "OFFLINE", label: "Desconectarme", icon: "power", primary: false }];
  }

  return (
    <View style={styles.wrap}>
      <View
        style={[styles.notice, { backgroundColor: theme.bg, borderColor: theme.border }]}
        accessibilityLiveRegion="polite"
      >
        <Text style={[styles.noticeText, { color: theme.ink }]}>{message}</Text>
      </View>
      {actions.length > 0 && (
        <View style={styles.actions}>
          {actions.map((a) => (
            <Button
              key={a.status}
              label={a.label}
              icon={a.icon}
              variant={a.primary ? "primary" : "secondary"}
              busy={busy === a.status}
              disabled={busy !== null && busy !== a.status}
              haptic={null}
              style={styles.action}
              onPress={() => void choose(a.status)}
            />
          ))}
        </View>
      )}
      {error && (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  notice: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  noticeText: { fontSize: 13, lineHeight: 19, fontWeight: "600" },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  action: { flexGrow: 1, flexBasis: 140 },
  error: { color: contentColors.danger, fontSize: 13, lineHeight: 18, fontWeight: "600" },
});
