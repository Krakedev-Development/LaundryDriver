import { StyleSheet, Text, View } from "react-native";
import { Body, Card, Icon, Title } from "../../../components/ui";
import { useApp } from "../../../store/AppProvider";
import { operationalLabels, type Order } from "../../../domain/models";
import { routeStyles } from "../../../components/DriverRoutePresentation";
import { DriverStatusControl, driverStatusTheme } from "./DriverStatusControl";

const statusTheme = driverStatusTheme;

export function RouteAvailability({ orders }: { orders: Order[] }) {
  const { state } = useApp();
  const driver = state.driver;
  const currentMeta = statusTheme[driver.operationalStatus];

  return (
    <Card
      style={[
        routeStyles.summary,
        { borderColor: currentMeta.border, backgroundColor: "#FFFFFF" },
      ]}
    >
      <View style={routeStyles.summaryHeader}>
        <View
          style={[
            routeStyles.summaryIcon,
            {
              backgroundColor: currentMeta.bg,
              borderColor: currentMeta.border,
              borderWidth: 1,
            },
          ]}
        >
          <Icon name={currentMeta.icon} size={24} color={currentMeta.ink} />
        </View>
        <View style={routeStyles.info}>
          <View style={styles.titleRow}>
            <Title style={routeStyles.title}>Ruta del día</Title>
            <View
              style={[
                styles.liveBadge,
                {
                  backgroundColor: currentMeta.bg,
                  borderColor: currentMeta.border,
                },
              ]}
            >
              <View
                style={[styles.liveDot, { backgroundColor: currentMeta.dot }]}
              />
              <Text style={[styles.liveBadgeText, { color: currentMeta.ink }]}>
                {operationalLabels[driver.operationalStatus]}
              </Text>
            </View>
          </View>
          <Body style={routeStyles.caption}>
            {driver.zoneName} · {orders.length} paradas activas
          </Body>
        </View>
      </View>

      {/* El chofer solo se conecta o desconecta; el resto lo calcula el servidor. */}
      <DriverStatusControl />
    </Card>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  liveBadgeText: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "800",
  },
});
