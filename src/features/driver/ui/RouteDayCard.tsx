import { View } from "react-native";
import { Body, Card, Icon, Title, contentColors } from "../../../components/ui";
import { routeStyles } from "../../../components/DriverRoutePresentation";
import type { Order } from "../../../domain/models";
import { useApp } from "../../../store/AppProvider";

/** Resumen de la ruta del día. La disponibilidad vive aparte (DriverAvailabilityControl). */
export function RouteDayCard({ orders }: { orders: Order[] }) {
  const { state } = useApp();
  const stops = `${orders.length} ${orders.length === 1 ? "parada activa" : "paradas activas"}`;
  // Sin zona asignada no se muestra un separador suelto ("· 0 paradas").
  const caption = [state.driver.zoneName?.trim(), stops].filter(Boolean).join(" · ");

  return (
    <Card style={routeStyles.summary}>
      <View style={routeStyles.summaryHeader}>
        <View style={routeStyles.summaryIcon}>
          <Icon name="map-outline" size={22} color={contentColors.primary} />
        </View>
        <View style={routeStyles.info}>
          <Title style={routeStyles.title}>Ruta del día</Title>
          <Body style={routeStyles.caption}>{caption}</Body>
        </View>
      </View>
    </Card>
  );
}
