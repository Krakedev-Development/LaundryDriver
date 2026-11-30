import { StyleSheet, View } from "react-native";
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
import { DriverAvailabilityControl } from "../../features/driver/ui/DriverAvailabilityControl";

export function DriverProfileScreen() {
  const { state, execute } = useApp();
  const d = state.driver;

  const activeRouteCount = visibleOrders(state).filter(
    (order) =>
      pickupStatuses.includes(order.status) ||
      deliveryStatuses.includes(order.status),
  ).length;

  return (
    <Page>
      <ProfileHero title={d.name} email={d.email}>
        <View style={styles.heroBadgeRow}>
          <Icon name="car-outline" size={18} />
          <Badge>{operationalLabels[d.operationalStatus]}</Badge>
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
