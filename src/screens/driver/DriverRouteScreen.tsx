import { theme } from "../../design-system/tokens";
import { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Page } from "../../components/Page";
import { Button, Empty, Icon, Title, contentColors } from "../../components/ui";
import { OrderCard } from "../../components/OrderCard";
import { useApp } from "../../store/AppProvider";
import { visibleOrders } from "../../domain/repository";
import { deliveryStatuses, pickupStatuses } from "../../domain/models";
import { useLaundryNavigation } from "../../navigation/useLaundryNavigation";
import { routeStyles } from "../../components/DriverRoutePresentation";
import { RouteDayCard } from "../../features/driver/ui/RouteDayCard";
import { DriverAvailabilityControl } from "../../features/driver/ui/DriverAvailabilityControl";
import { LocationNotice } from "../../features/driver/ui/LocationNotice";
import { NextServiceCard } from "../../features/driver/ui/NextServiceCard";
import { driverOrdersService } from "../../services/orders/driverOrdersService";
import { tactile } from "../../design-system/interaction";

export function DriverRouteScreen() {
  const navigation = useLaundryNavigation();
  const { state, execute } = useApp();
  const [syncing, setSyncing] = useState(false);

  const fetchAssignedRoute = useCallback(async () => {
    try {
      setSyncing(true);
      const fetchedAt = Date.now();
      const assigned = await driverOrdersService.getAssignedOrders();
      // También quita los que ya no le pertenecen (liberados o reprogramados).
      execute((repo) => {
        repo.syncAssignedOrders(assigned);
        repo.pruneUnassignedOrders(assigned.map((o) => o.id), fetchedAt);
      });
    } catch {
      // Fallback for offline sessions
    } finally {
      setSyncing(false);
    }
  }, [execute]);

  useEffect(() => {
    void fetchAssignedRoute();
  }, [fetchAssignedRoute]);

  // La ubicación real la envía LiveLocationProvider mientras haya sesión de chofer.

  const orders = visibleOrders(state)
    .filter(
      (order) =>
        pickupStatuses.includes(order.status) ||
        deliveryStatuses.includes(order.status),
    )
    .sort((a, b) => {
      if (a.priority !== b.priority) return a.priority ? -1 : 1;
      const aPickup = pickupStatuses.includes(a.status);
      const bPickup = pickupStatuses.includes(b.status);
      const aKey = `${aPickup ? a.pickup.date : a.delivery.date} ${aPickup ? a.pickup.timeSlot : a.delivery.timeSlot}`;
      const bKey = `${bPickup ? b.pickup.date : b.delivery.date} ${bPickup ? b.pickup.timeSlot : b.delivery.timeSlot}`;
      return aKey.localeCompare(bKey);
    });
  const next = orders[0];
  const remaining = orders.slice(1);

  return (
    <Page hero={<DriverAvailabilityControl variant="hero" />}>
      <LocationNotice />
      <RouteDayCard orders={orders} />
      <View style={styles.sectionHeaderRow}>
        <Title style={routeStyles.section}>Siguiente servicio</Title>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sincronizar ruta con el servidor"
          disabled={syncing}
          onPress={() => {
            tactile("light");
            void fetchAssignedRoute();
          }}
          style={({ pressed }) => [
            styles.syncBadge,
            { opacity: pressed || syncing ? 0.6 : 1 },
          ]}
        >
          <Icon name="sync-outline" size={12} color={contentColors.primary} />
          <Text style={styles.syncText}>
            {syncing ? "Sincronizando..." : "Sincronizado"}
          </Text>
        </Pressable>
      </View>
      {next ? (
        <View style={styles.nextContainer}>
          <NextServiceCard order={next} />
        </View>
      ) : (
        <Empty text="No hay paradas activas asignadas. Consulta los próximos servicios." />
      )}
      <View style={styles.timelineHeader}>
        <Title style={routeStyles.section}>Paradas de tu ruta</Title>
        <View style={styles.stopCountPill}>
          <Icon
            name="git-branch-outline"
            size={13}
            color={contentColors.primary}
          />
          <Text style={styles.stopCountText}>
            {orders.length} {orders.length === 1 ? "parada" : "paradas"}
          </Text>
        </View>
      </View>

      {remaining.length > 0 ? (
        <View style={styles.timelineList}>
          {remaining.map((order, idx) => {
            const isPickup = pickupStatuses.includes(order.status);
            const isLast = idx === remaining.length - 1;
            return (
              <View key={order.id} style={styles.timelineRow}>
                <View style={styles.timelineRail}>
                  <View
                    style={[
                      styles.timelineNode,
                      isPickup ? styles.nodePickup : styles.nodeDelivery,
                    ]}
                  >
                    <Text style={styles.nodeIndex}>{idx + 2}</Text>
                  </View>
                  {!isLast && <View style={styles.timelineConnector} />}
                </View>
                <View style={styles.timelineContent}>
                  <OrderCard
                    order={order}
                    appearance="orders"
                    onDetail={() =>
                      navigation.navigate("DriverServiceDetail", {
                        orderId: order.id,
                      })
                    }
                  />
                </View>
              </View>
            );
          })}
        </View>
      ) : null}

      <Button
        label="Ver todos mis servicios"
        secondary
        icon="list-outline"
        style={routeStyles.secondary}
        textStyle={routeStyles.secondaryText}
        onPress={() => navigation.navigate("DriverServices")}
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  syncBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: contentColors.soft,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  syncText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "700",
    color: contentColors.primary,
  },
  nextContainer: {
    gap: 12,
  },
  timelineHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  stopCountPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: contentColors.soft,
  },
  stopCountText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700",
    color: contentColors.primary,
  },
  timelineList: {
    gap: 0,
    paddingVertical: 4,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 12,
  },
  timelineRail: {
    width: 28,
    alignItems: "center",
  },
  timelineNode: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    zIndex: 2,
  },
  nodePickup: {
    backgroundColor: theme.colors.warningSoft,
    borderColor: theme.colors.warning,
  },
  nodeDelivery: {
    backgroundColor: theme.colors.successSoft,
    borderColor: theme.colors.success,
  },
  nodeIndex: {
    fontSize: 12,
    lineHeight: 14,
    fontWeight: "800",
    color: theme.colors.text,
  },
  timelineConnector: {
    flex: 1,
    width: 2,
    backgroundColor: theme.colors.border,
    marginVertical: 4,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 16,
  },
});
