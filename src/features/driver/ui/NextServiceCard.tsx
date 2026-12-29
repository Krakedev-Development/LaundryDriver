import { theme } from "../../../design-system/tokens";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { StatusChip } from "../../../components/presentation";
import {
  Body,
  Button,
  Card,
  Icon,
  Title,
  contentColors,
} from "../../../components/ui";
import {
  garmentCount,
  orderLabel,
  pickupStatuses,
  type Order,
} from "../../../domain/models";
import { useLaundryNavigation } from "../../../navigation/useLaundryNavigation";
import {
  RouteMetadata,
  routeStyles,
} from "../../../components/DriverRoutePresentation";
import { tactile } from "../../../design-system/interaction";
import { DriverAction } from "./DriverAction";

export function NextServiceCard({ order: next }: { order: Order }) {
  const navigation = useLaundryNavigation();
  const isPickup = pickupStatuses.includes(next.status);
  const address = isPickup ? next.pickup.addressFull : next.delivery.addressFull;
  const timeSlot = isPickup ? next.pickup.timeSlot : next.delivery.timeSlot;
  const count = garmentCount(next);

  return (
    <>
      <Card style={routeStyles.next}>
        <View style={styles.priorityBar}>
          <View
            style={[
              styles.stopKindBadge,
              isPickup ? styles.pickupBadge : styles.deliveryBadge,
            ]}
          >
            <Icon
              name={isPickup ? "cube-outline" : "checkmark-done-circle-outline"}
              size={14}
              color={isPickup ? theme.colors.warning : theme.colors.success}
            />
            <Text
              style={[
                styles.stopKindText,
                { color: isPickup ? theme.colors.warning : theme.colors.success },
              ]}
            >
              {isPickup
                ? next.priority
                  ? "RECOGIDA PRIORITARIA"
                  : "RECOGIDA"
                : "ENTREGA"}
            </Text>
          </View>
          <View style={styles.priorityPill}>
            <Icon name="flash" size={12} color={theme.colors.aqua} />
            <Text style={styles.priorityPillText}>PARADA #1</Text>
          </View>
        </View>

        <View style={routeStyles.nextHeader}>
          <Title style={routeStyles.id}>{orderLabel(next)}</Title>
          <StatusChip status={next.status} />
        </View>

        <View style={styles.customerRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <Title style={routeStyles.customer}>{next.customerName}</Title>
            <Text style={styles.garmentSummary}>
              {next.pricingModel === "PER_WEIGHT"
                ? "Servicio por peso · Bolsa sellada"
                : `${count} prendas registradas${
                    next.items[0]?.serviceType
                      ? ` · ${next.items[0].serviceType}`
                      : ""
                  }`}
            </Text>
          </View>
          {next.customerPhone ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Llamar al cliente"
              onPress={() => {
                tactile("light");
                void Linking.openURL(`tel:${next.customerPhone}`).catch(() => {});
              }}
              style={({ pressed }) => [
                styles.quickIconBtn,
                { transform: [{ scale: pressed ? 0.94 : 1 }] },
              ]}
            >
              <Icon name="call-outline" size={18} color={contentColors.primary} />
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Abrir chat con el cliente"
            onPress={() => {
              tactile("light");
              navigation.navigate("Chat", { orderId: next.id });
            }}
            style={({ pressed }) => [
              styles.quickIconBtn,
              styles.quickNavBtn,
              { transform: [{ scale: pressed ? 0.94 : 1 }] },
            ]}
          >
            <Icon name="chatbubble-outline" size={18} color="#FFFFFF" />
          </Pressable>
        </View>

        <View style={styles.metaBox}>
          <RouteMetadata icon="location-outline">
            <Body style={routeStyles.address}>{address}</Body>
          </RouteMetadata>
          <RouteMetadata icon="time-outline">
            <Body muted style={routeStyles.address}>
              Ventana: {timeSlot}
            </Body>
          </RouteMetadata>
        </View>

        <DriverAction order={next} />
        {isPickup && next.status !== "ARRIVED_FOR_PICKUP" ? (
          <Button
            label="Confirmar recogida"
            secondary
            icon="cube-outline"
            onPress={() =>
              navigation.navigate(
                next.status === "ARRIVED_FOR_PICKUP"
                  ? "DriverPickupConfirm"
                  : "DriverMap",
                { orderId: next.id },
              )
            }
          />
        ) : null}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  priorityBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  stopKindBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  pickupBadge: {
    backgroundColor: theme.colors.warningSoft,
    borderColor: theme.colors.warningSoft,
  },
  deliveryBadge: {
    backgroundColor: theme.colors.successSoft,
    borderColor: theme.colors.successSoft,
  },
  stopKindText: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  priorityPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: theme.colors.infoSoft,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  priorityPillText: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "800",
    color: theme.colors.aqua,
    letterSpacing: 0.3,
  },
  customerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaBox: {
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: theme.colors.infoSoft,
  },
  garmentSummary: {
    fontSize: 12,
    lineHeight: 17,
    color: theme.colors.muted,
    fontWeight: "600",
  },
  quickIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.infoSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  quickNavBtn: {
    backgroundColor: contentColors.primary,
    borderColor: contentColors.primary,
  },
  sheetContent: {
    gap: 12,
    paddingBottom: 8,
  },
  sheetAddress: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.muted,
  },
  googleMapsBtn: {
    backgroundColor: contentColors.primary,
    borderRadius: 12,
  },
  wazeBtn: {
    backgroundColor: theme.colors.infoSoft,
    borderColor: theme.colors.aqua,
    borderWidth: 1.5,
    borderRadius: 12,
  },
  wazeBtnText: {
    color: theme.colors.primary,
    fontWeight: "700",
  },
});
