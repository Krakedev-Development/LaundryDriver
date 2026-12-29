import { theme } from "../../design-system/tokens";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Page } from "../../components/Page";
import {
  ProfileDetail,
  ProfileHero,
  ProfileLogout,
  ProfileSection,
  ProfileStats,
} from "../../components/ProfilePresentation";
import { Icon, contentColors } from "../../components/ui";
import { useApp } from "../../store/AppProvider";
import { useReducedMotion } from "../../design-system/MotionProvider";
import { logoutWithBubbles } from "../../design-system/motion/sessionActions";
import { visibleOrders } from "../../domain/repository";
import {
  deliveryStatuses,
  operationalLabels,
  pickupStatuses,
} from "../../domain/models";
import { fonts } from "../../design-system/fonts";
import { tactile } from "../../design-system/interaction";

export function DriverProfileScreen() {
  const { state, execute } = useApp();
  const reduced = useReducedMotion();
  const d = state.driver;

  const activeRouteCount = visibleOrders(state).filter(
    (order) =>
      pickupStatuses.includes(order.status) ||
      deliveryStatuses.includes(order.status),
  ).length;

  return (
    <Page
      hero={
        <ProfileHero title={d.name} email={d.email}>
          <View style={styles.heroBadgeRow}>
            <View style={styles.statusPill}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor:
                      d.operationalStatus === "AVAILABLE"
                        ? theme.colors.pistachio
                        : theme.colors.softBlue,
                  },
                ]}
              />
              <Text style={styles.statusText}>
                {operationalLabels[d.operationalStatus]}
              </Text>
            </View>
          </View>
        </ProfileHero>
      }
    >
      <ProfileStats
        items={[
          { label: "Entregas hoy", text: d.completedDeliveriesCount },
          { label: "En ruta", text: activeRouteCount },
          { label: "Placa", text: d.vehiclePlate || "—" },
        ]}
      />

      <ProfileSection title="Vehículo asignado">
        <ProfileDetail label="Vehículo" icon="car-outline">
          {[d.vehicleModel, d.vehicleColor].filter(Boolean).join(" · ") || "—"}
        </ProfileDetail>
        <ProfileDetail label="Placa" icon="pricetag-outline">
          <Text style={styles.plateChip}>{d.vehiclePlate || "—"}</Text>
        </ProfileDetail>
        <ProfileDetail label="Zona" icon="location-outline" last={!d.openingHours}>
          {d.zoneName || "—"}
        </ProfileDetail>
        {d.openingHours ? (
          <ProfileDetail label="Turno activo" icon="time-outline" last>
            {d.openingHours}
          </ProfileDetail>
        ) : null}
      </ProfileSection>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Central de despacho"
        onPress={() => {
          tactile("selection");
          const phone = d.facilityPhone?.trim();
          if (!phone) return;
          void Linking.openURL(`tel:${phone}`).catch(() => {});
        }}
        style={({ pressed }) => [styles.dispatch, { opacity: pressed ? 0.8 : 1 }]}
      >
        <Icon name="headset-outline" size={18} color={contentColors.primary} />
        <Text style={styles.dispatchText}>Central de despacho</Text>
        <Icon name="chevron-forward" size={18} color={contentColors.muted} />
      </Pressable>

      <ProfileLogout
        onPress={() =>
          logoutWithBubbles(() => execute((r) => r.logout()), reduced)
        }
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  heroBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: theme.colors.greenSurface,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: theme.colors.pistachioText,
  },
  dispatch: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: theme.colors.divider,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  plateChip: {
    overflow: "hidden",
    alignSelf: "flex-end",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: theme.colors.infoSoft,
    color: theme.colors.primary,
    fontFamily: fonts.mono,
    fontSize: 13,
    fontWeight: "700",
  },
  dispatchText: {
    flex: 1,
    fontFamily: fonts.bodySemi,
    fontSize: 14,
    color: theme.colors.text,
  },
});
