import { StatusChip } from "../components/presentation";
import { StyleSheet, Text, View } from "react-native";
import { Page } from "../components/Page";
import {
  Badge,
  Body,
  Button,
  Card,
  Empty,
  Icon,
  Title,
  contentColors,
  useAction,
} from "../components/ui";
import { stopKindMeta } from "../components/routeMapShared";
import { useApp } from "../store/AppProvider";
import { visibleOrders } from "../domain/repository";
import { orderLabel } from "../domain/models";
import type { ScreenProps } from "../navigation/routes";
import { useLaundryNavigation } from "../navigation/useLaundryNavigation";
import {
  openGoogleMapsDirections,
  openWazeDirections,
  resolveOrderNavigationTarget,
} from "../services/navigation/externalMaps";

export function DriverMapScreen({ route }: ScreenProps<"DriverMap">) {
  const navigation = useLaundryNavigation();
  const { state } = useApp();
  const o = visibleOrders(state).find((o) => o.id === route.params.orderId);
  // El chofer navega con Google Maps o Waze: la app no muestra un mapa propio.
  const a = useAction();
  if (!o)
    return (
      <Page>
        <Empty text="Servicio no disponible." />
      </Page>
    );
  const destination = resolveOrderNavigationTarget(o),
    d = state.driver;
  const hasDestCoords =
    Number.isFinite(destination.latitude) &&
    Number.isFinite(destination.longitude) &&
    (destination.latitude !== 0 || destination.longitude !== 0);
  const meta = stopKindMeta(destination.stopKind);

  return (
    <Page>
      <Card style={styles.telemetryCard}>
        <View style={styles.headerRow}>
          <View style={styles.titleGroup}>
            <Title>{orderLabel(o)}</Title>
            <View
              style={[
                styles.stopTypeBadge,
                { backgroundColor: meta.ringBg, borderColor: meta.color },
              ]}
            >
              <Icon name={meta.icon} size={13} color={contentColors.primary} />
              <Text style={styles.stopTypeText}>{meta.label}</Text>
            </View>
          </View>
          <StatusChip status={o.status} />
        </View>

        <View style={styles.addressBox}>
          <Icon
            name="location-outline"
            size={18}
            color={contentColors.primary}
          />
          <View style={{ flex: 1, gap: 2 }}>
            <Body style={styles.addressText}>{destination.addressFull}</Body>
            <Text style={styles.coordsText}>
              {hasDestCoords
                ? `Coordenadas (${destination.latitude.toFixed(4)}, ${destination.longitude.toFixed(4)})`
                : "Coordenadas no disponibles en el pedido"}
            </Text>
          </View>
        </View>

        <View style={styles.badgesRow}>
          <Badge>Navegación GPS externa</Badge>
          <Badge>{d.vehiclePlate}</Badge>
        </View>

        <Body muted>
          Elige una aplicación de navegación para calcular el recorrido real.
        </Body>
        {a.feedback}

        <View style={styles.gpsGrid}>
          <Button
            label="Navegar con Google Maps"
            busy={a.busy}
            haptic="medium"
            icon="navigate-outline"
            style={styles.googleMapsBtn}
            onPress={() => {
              void a.asyncRun(() =>
                openGoogleMapsDirections(
                  destination.latitude,
                  destination.longitude,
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
            style={styles.wazeBtn}
            textStyle={styles.wazeBtnText}
            onPress={() => {
              void a.asyncRun(() =>
                openWazeDirections(
                  destination.latitude,
                  destination.longitude,
                ),
              );
            }}
          />
        </View>

        <Button
          label="Abrir chat con el cliente"
          secondary
          icon="chatbubble-outline"
          onPress={() => navigation.navigate("Chat", { orderId: o.id })}
        />
      </Card>
    </Page>
  );
}

const styles = StyleSheet.create({
  telemetryCard: {
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: contentColors.border,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stopTypeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  stopTypeText: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "800",
    color: contentColors.text,
    letterSpacing: 0.3,
  },
  addressBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: contentColors.soft,
  },
  addressText: {
    fontWeight: "700",
    color: contentColors.text,
  },
  coordsText: {
    fontSize: 12,
    lineHeight: 16,
    color: contentColors.muted,
    fontWeight: "500",
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  gpsGrid: {
    gap: 10,
  },
  googleMapsBtn: {
    backgroundColor: contentColors.primary,
    borderRadius: 12,
  },
  wazeBtn: {
    backgroundColor: "#F0F9FF",
    borderColor: "#38BDF8",
    borderWidth: 1.5,
    borderRadius: 12,
  },
  wazeBtnText: {
    color: "#0369A1",
    fontWeight: "700",
  },
});
