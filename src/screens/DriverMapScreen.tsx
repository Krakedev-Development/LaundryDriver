import { theme } from "../design-system/tokens";
import { StatusChip } from "../components/presentation";
import { Linking, StyleSheet, Text, View } from "react-native";
import { Page } from "../components/Page";
import {
  Body,
  Button,
  Card,
  Empty,
  Icon,
  contentColors,
  useAction,
} from "../components/ui";
import {
  GUAYAQUIL_BASE,
  normalizeGuayaquilCoords,
  type StopKind,
} from "../components/routeMapShared";
import { useApp } from "../store/AppProvider";
import { visibleOrders } from "../domain/repository";
import { orderLabel, pickupStatuses, type Order } from "../domain/models";
import { facilities } from "../domain/catalog";
import type { ScreenProps } from "../navigation/routes";
import { useLaundryNavigation } from "../navigation/useLaundryNavigation";
import {
  openGoogleMapsDirections,
  openWazeDirections,
} from "../services/navigation/externalMaps";
import { fonts } from "../design-system/fonts";

function destinationFor(order: Order): {
  latitude: number;
  longitude: number;
  addressFull: string;
  stopKind: StopKind;
  timeSlot: string;
} {
  if (["PICKED_UP", "HEADING_TO_FACILITY"].includes(order.status)) {
    const f = facilities.find(
      (f) => f.name === order.facilityName || f.id === order.facilityName,
    );
    return {
      latitude: f?.latitude ?? GUAYAQUIL_BASE.latitude,
      longitude: f?.longitude ?? GUAYAQUIL_BASE.longitude,
      addressFull:
        f?.address ?? (order.facilityName || "Planta Central Guayaquil"),
      stopKind: "FACILITY",
      timeSlot: "",
    };
  }
  const isPickup = pickupStatuses.includes(order.status);
  const leg = isPickup
    ? order.fulfillmentPlan.inbound
    : order.fulfillmentPlan.outbound;
  return {
    latitude: leg.latitude || GUAYAQUIL_BASE.latitude,
    longitude: leg.longitude || GUAYAQUIL_BASE.longitude,
    addressFull:
      leg.addressFull ||
      (isPickup ? "Punto de recogida Guayaquil" : "Punto de entrega Guayaquil"),
    stopKind: isPickup ? "PICKUP" : "DELIVERY",
    timeSlot: isPickup ? order.pickup.timeSlot : order.delivery.timeSlot,
  };
}

function distanceKm(
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number },
) {
  const toRad = (n: number) => (n * Math.PI) / 180;
  const dLat = toRad(to.latitude - from.latitude);
  const dLng = toRad(to.longitude - from.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.latitude)) *
      Math.cos(toRad(to.latitude)) *
      Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function DriverMapScreen({ route }: ScreenProps<"DriverMap">) {
  const navigation = useLaundryNavigation();
  const { state } = useApp();
  const o = visibleOrders(state).find((o) => o.id === route.params.orderId);
  const a = useAction();
  if (!o)
    return (
      <Page>
        <Empty text="Servicio no disponible." />
      </Page>
    );
  const destination = destinationFor(o),
    d = state.driver;
  const normalized = normalizeGuayaquilCoords(
    { latitude: d.currentLat, longitude: d.currentLng },
    destination,
  );
  const km = distanceKm(normalized.origin, normalized.destination);
  const isPickup = pickupStatuses.includes(o.status);

  return (
    <Page headerMeta={orderLabel(o)}>
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View style={styles.heroLabel}>
            <Icon name="navigate-outline" size={16} color={theme.colors.onHeroDark} />
            <Text style={styles.heroKicker}>Navegación GPS externa</Text>
          </View>
          {Number.isFinite(km) ? (
            <Text style={styles.heroDistance}>{km.toFixed(1)} km</Text>
          ) : null}
        </View>
        <View style={styles.leg}>
          <View style={styles.dotOrigin} />
          <View style={{ flex: 1 }}>
            <Text style={styles.legKicker}>Origen</Text>
            <Text style={styles.legValue}>Tu ubicación actual</Text>
          </View>
        </View>
        <View style={styles.rail} />
        <View style={styles.leg}>
          <View style={styles.dotDest} />
          <View style={{ flex: 1 }}>
            <Text style={styles.legKicker}>Destino</Text>
            <Text style={styles.legValue}>{destination.addressFull}</Text>
          </View>
        </View>
        <View style={styles.heroFoot}>
          <Text style={styles.coords}>
            ({normalized.destination.latitude.toFixed(4)},{" "}
            {normalized.destination.longitude.toFixed(4)})
          </Text>
          {destination.timeSlot ? (
            <Text style={styles.coords}>{destination.timeSlot}</Text>
          ) : null}
        </View>
      </View>

      <Card style={styles.actionCard}>
        <View style={styles.headerRow}>
          <View style={styles.idRow}>
            <Text style={styles.orderId}>{orderLabel(o)}</Text>
            <View
              style={[
                styles.kindPill,
                destination.stopKind === "PICKUP"
                  ? styles.kindPickup
                  : styles.kindDelivery,
              ]}
            >
              <Text
                style={[
                  styles.kindText,
                  {
                    color:
                      destination.stopKind === "PICKUP"
                        ? theme.colors.warning
                        : theme.colors.success,
                  },
                ]}
              >
                {destination.stopKind === "FACILITY"
                  ? "PLANTA"
                  : destination.stopKind === "DELIVERY"
                    ? "ENTREGA"
                    : "RECOGIDA"}
              </Text>
            </View>
          </View>
          <StatusChip status={o.status} />
        </View>
        <Body muted>
          Elige una aplicación de navegación para calcular el recorrido en tiempo
          real hasta {isPickup ? "el domicilio de" : "el destino de"}{" "}
          {o.customerName}.
        </Body>
        {a.feedback}
        <Button
          label="Navegar con Google Maps"
          busy={a.busy}
          haptic="medium"
          icon="navigate-outline"
          onPress={() => {
            void a.asyncRun(() =>
              openGoogleMapsDirections(
                normalized.destination.latitude,
                normalized.destination.longitude,
              ),
            );
          }}
        />
        <Button
          label="Navegar con Waze"
          busy={a.busy}
          secondary
          haptic="medium"
          icon="compass-outline"
          onPress={() => {
            void a.asyncRun(() =>
              openWazeDirections(
                normalized.destination.latitude,
                normalized.destination.longitude,
              ),
            );
          }}
        />
        <View style={styles.split}>
          <Button
            label="Chat cliente"
            secondary
            icon="chatbubble-outline"
            style={{ flex: 1 }}
            onPress={() => navigation.navigate("Chat", { orderId: o.id })}
          />
          {o.customerPhone ? (
            <Button
              label="Llamar"
              secondary
              icon="call-outline"
              style={{ flex: 1 }}
              onPress={() => {
                void Linking.openURL(`tel:${o.customerPhone}`).catch(() => {});
              }}
            />
          ) : null}
        </View>
        {o.status === "ARRIVED_FOR_PICKUP" ? (
          <Button
            label="Ya llegué · Confirmar recogida"
            icon="checkmark-circle-outline"
            style={styles.arrive}
            textStyle={{ color: theme.colors.pistachioText }}
            onPress={() =>
              navigation.navigate("DriverPickupConfirm", { orderId: o.id })
            }
          />
        ) : null}
        {o.status === "ARRIVED_FOR_DELIVERY" ? (
          <Button
            label="Ya llegué · Confirmar entrega"
            icon="checkmark-circle-outline"
            style={styles.arrive}
            textStyle={{ color: theme.colors.pistachioText }}
            onPress={() =>
              navigation.navigate("DriverDeliveryConfirm", { orderId: o.id })
            }
          />
        ) : null}
      </Card>
    </Page>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: theme.colors.heroDark,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroLabel: { flexDirection: "row", alignItems: "center", gap: 8 },
  heroKicker: {
    color: theme.colors.onHeroDark,
    fontFamily: fonts.bodySemi,
    fontSize: 13,
  },
  heroDistance: {
    color: theme.colors.pistachio,
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  leg: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  dotOrigin: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 5,
    backgroundColor: theme.colors.softBlue,
  },
  dotDest: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 5,
    backgroundColor: theme.colors.pistachio,
  },
  rail: {
    width: 2,
    height: 16,
    marginLeft: 4,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  legKicker: { color: "#B9DEFF", fontSize: 12 },
  legValue: {
    color: theme.colors.onHeroDark,
    fontFamily: fonts.bodySemi,
    fontSize: 14,
  },
  heroFoot: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  coords: {
    color: "#B9DEFF",
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  actionCard: { gap: 12 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    flexWrap: "wrap",
  },
  idRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  orderId: {
    fontFamily: fonts.mono,
    color: contentColors.primary,
    fontSize: 13,
  },
  kindPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  kindPickup: { backgroundColor: theme.colors.warningSoft },
  kindDelivery: { backgroundColor: theme.colors.successSoft },
  kindText: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  split: { flexDirection: "row", gap: 10 },
  arrive: {
    backgroundColor: theme.colors.greenSurface,
    borderWidth: 1,
    borderColor: theme.colors.greenSurfaceStrong,
  },
});
