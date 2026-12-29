import { View } from "react-native";
import { Body, Card, Icon, Title, contentColors } from "../../../components/ui";
import { routeStyles } from "../../../components/DriverRoutePresentation";
import type { Order } from "../../../domain/models";
import { useApp } from "../../../store/AppProvider";
import { theme } from "../../../design-system/tokens";
import { fonts } from "../../../design-system/fonts";
import { Text } from "react-native";

/** Resumen de la ruta del día. La disponibilidad vive en el hero. */
export function RouteDayCard({ orders }: { orders: Order[] }) {
  const { state } = useApp();
  const stops = `${orders.length} ${orders.length === 1 ? "parada activa" : "paradas activas"}`;
  const completed = state.driver.completedDeliveriesCount;
  const onShift = ["AVAILABLE", "ON_SERVICE"].includes(
    state.driver.operationalStatus,
  );

  return (
    <Card style={routeStyles.summary}>
      <View style={routeStyles.summaryHeader}>
        <View style={routeStyles.summaryIcon}>
          <Icon name="map-outline" size={22} color={contentColors.primary} />
        </View>
        <View style={routeStyles.info}>
          <Title style={routeStyles.title}>Ruta del día</Title>
          <Body style={routeStyles.caption}>
            {stops} · {completed} {completed === 1 ? "completada" : "completadas"}
          </Body>
        </View>
        {onShift ? (
          <View
            style={{
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 999,
              backgroundColor: theme.colors.greenSurface,
              borderWidth: 1,
              borderColor: theme.colors.greenSurfaceStrong,
            }}
          >
            <Text
              style={{
                fontFamily: fonts.bodyBold,
                fontSize: 12,
                color: theme.colors.pistachioText,
              }}
            >
              En turno
            </Text>
          </View>
        ) : null}
      </View>
    </Card>
  );
}
