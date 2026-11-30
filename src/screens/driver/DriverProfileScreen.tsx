import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Page } from "../../components/Page";
import {
  ProfileDetail,
  ProfileHero,
  ProfileLogout,
  ProfileSection,
  ProfileStats,
} from "../../components/ProfilePresentation";
import {
  Badge,
  Body,
  Button,
  Icon,
  Title,
  contentColors,
} from "../../components/ui";
import { useApp } from "../../store/AppProvider";
import { visibleOrders } from "../../domain/repository";
import {
  deliveryStatuses,
  operationalLabels,
  pickupStatuses,
} from "../../domain/models";
import {
  DEMO_LOCATION_ENABLED,
  GUAYAQUIL_DEMO_COORDS,
  isOutsideEcuador,
  useLiveLocation,
} from "../../features/driver/model/LiveLocationContext";
import { tactile } from "../../design-system/interaction";
import { DriverAvailabilityControl } from "../../features/driver/ui/DriverAvailabilityControl";

export function DriverProfileScreen() {
  const { state, execute } = useApp();
  const { reportGuayaquilDemo } = useLiveLocation();
  const d = state.driver;
  const [updating, setUpdating] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const outsideEcuador = isOutsideEcuador(d.currentLat, d.currentLng);

  const activeRouteCount = visibleOrders(state).filter(
    (order) =>
      pickupStatuses.includes(order.status) ||
      deliveryStatuses.includes(order.status),
  ).length;

  const handleReportGuayaquilDemo = async () => {
    if (updating) return;
    tactile("medium");
    setUpdating(true);
    setFeedback(null);
    try {
      await reportGuayaquilDemo();
      setFeedback(
        `Ubicación de prueba reportada en Guayaquil (${GUAYAQUIL_DEMO_COORDS.latitude}, ${GUAYAQUIL_DEMO_COORDS.longitude})`,
      );
    } catch (error) {
      // Si el servidor no la registró no se fija nada en el teléfono: no habría ubicación real.
      setFeedback(
        error instanceof Error
          ? `No se pudo reportar la ubicación de prueba: ${error.message}`
          : "No se pudo reportar la ubicación de prueba.",
      );
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Page>
      <ProfileHero title={d.name} email={d.email}>
        <View style={styles.heroBadgeRow}>
          <Icon name="car-outline" size={18} />
          <Badge>{operationalLabels[d.operationalStatus]}</Badge>
          <View style={styles.plateChip}>
            <Text style={styles.plateChipText}>{d.vehiclePlate}</Text>
          </View>
        </View>
      </ProfileHero>

      <ProfileStats
        items={[
          { label: "Entregas hoy", text: d.completedDeliveriesCount },
          { label: "En ruta", text: activeRouteCount },
          { label: "Unidad", text: d.vehiclePlate },
        ]}
      />

      <ProfileSection title="Estado operativo en campo">
        <DriverAvailabilityControl embedded />
        {feedback && (
          <View style={styles.feedbackContainer}>
            <Icon
              name="information-circle-outline"
              size={14}
              color={contentColors.primary}
            />
            <Text style={styles.feedbackText}>{feedback}</Text>
          </View>
        )}
        {/* Herramienta de prueba para emuladores: no existe en la app de los choferes. */}
        {DEMO_LOCATION_ENABLED ? (
          <View style={styles.demoLocationBox}>
            <Text style={styles.demoLocationMeta}>
              {outsideEcuador
                ? `GPS actual fuera de Ecuador (${d.currentLat.toFixed(4)}, ${d.currentLng.toFixed(4)}). Usa coordenadas de Guayaquil para pruebas en emulador.`
                : `Última ubicación en el teléfono: (${d.currentLat.toFixed(4)}, ${d.currentLng.toFixed(4)})`}
            </Text>
            <Button
              label="Reportar ubicación en Guayaquil (Demo)"
              icon="locate-outline"
              secondary
              busy={updating}
              haptic="medium"
              onPress={() => void handleReportGuayaquilDemo()}
            />
          </View>
        ) : null}
      </ProfileSection>

      <ProfileSection title="Vehículo asignado">
        <ProfileDetail label="Vehículo" icon="car-outline">
          {d.vehicleModel} · {d.vehicleColor}
        </ProfileDetail>
        <ProfileDetail label="Placa" icon="pricetag-outline">
          {d.vehiclePlate}
        </ProfileDetail>
        <ProfileDetail label="Sede" icon="business-outline">
          {d.facilityName}
        </ProfileDetail>
        <ProfileDetail label="Zona" icon="location-outline" last>
          {d.zoneName}
        </ProfileDetail>
      </ProfileSection>

      <ProfileSection title="Historial de ruta">
        <View style={styles.summaryBox}>
          <View style={styles.summaryIconWrap}>
            <Icon
              name="trophy-outline"
              size={22}
              color={contentColors.primary}
            />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Title>{d.completedDeliveriesCount} entregas completadas</Title>
            <Body muted>
              Consulta los servicios finalizados en el historial de tu ruta.
            </Body>
          </View>
        </View>
      </ProfileSection>

      <ProfileLogout onPress={() => execute((r) => r.logout())} />
    </Page>
  );
}

const styles = StyleSheet.create({
  heroBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 2,
  },
  plateChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "#0F172A",
    borderWidth: 1,
    borderColor: "#334155",
  },
  plateChipText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "800",
    color: "#F8FAFC",
    letterSpacing: 0.8,
  },
  statusGrid: {
    gap: 8,
  },
  statusCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
    gap: 4,
  },
  statusHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusTitle: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  statusDesc: {
    fontSize: 12,
    lineHeight: 16,
    color: "#64748B",
    paddingLeft: 16,
  },
  activePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  activePillText: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  feedbackContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 8,
  },
  feedbackText: {
    fontSize: 12,
    lineHeight: 16,
    color: contentColors.primary,
    fontWeight: "600",
  },
  demoLocationBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    gap: 8,
  },
  demoLocationMeta: {
    fontSize: 12,
    lineHeight: 17,
    color: "#64748B",
    fontWeight: "500",
  },
  summaryBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  summaryIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: contentColors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
});
