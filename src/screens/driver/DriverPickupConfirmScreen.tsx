import { theme } from "../../design-system/tokens";
import { StyleSheet, Text, View } from "react-native";
import { Page } from "../../components/Page";
import {
  Badge,
  Body,
  Button,
  Card,
  Empty,
  Icon,
  Title,
  contentColors,
} from "../../components/ui";
import { useApp } from "../../store/AppProvider";
import { visibleOrders } from "../../domain/repository";
import { orderLabel } from "../../domain/models";
import type { ScreenProps } from "../../navigation/routes";
import { driverServiceStyles } from "../../components/DriverServicePresentation";
import { PickupGarmentFields } from "../../features/driver/ui/PickupGarmentFields";
import { PickupEvidenceFields } from "../../features/driver/ui/PickupEvidenceFields";
import { usePickupConfirmation } from "../../features/driver/model/usePickupConfirmation";
import { useLaundryNavigation } from "../../navigation/useLaundryNavigation";

export function DriverPickupConfirmScreen({
  route,
}: ScreenProps<"DriverPickupConfirm">) {
  const navigation = useLaundryNavigation();
  const { state } = useApp();
  const order = visibleOrders(state).find(
    (order) => order.id === route.params.orderId,
  );
  const form = usePickupConfirmation(order);

  if (!order)
    return (
      <Page>
        <Empty text="Servicio no disponible." />
      </Page>
    );

  const isCustodyHeld =
    form.pickedUpConfirmed ||
    ["PICKED_UP", "HEADING_TO_FACILITY"].includes(order.status);

  const targetFacility =
    (order.facilityName &&
      order.facilityName !== "Sede asignada" &&
      order.facilityName.trim()) ||
    (state.driver.facilityName &&
      state.driver.facilityName !== "Sede asignada" &&
      state.driver.facilityName.trim()) ||
    "Sede Central Guayaquil";

  return (
    <Page
      headerMeta={isCustodyHeld ? "LISTO" : "CUSTODIA"}
      footer={
        <>
          {isCustodyHeld ? (
            <View style={{ gap: 10 }}>
              <Button
                label="Ir a planta central"
                icon="business-outline"
                haptic="medium"
                busy={form.busy}
                style={driverServiceStyles.primary}
                onPress={() => void form.startFacilityTrip()}
              />
              <Button
                label="Volver a mi ruta"
                secondary
                icon="arrow-back-outline"
                onPress={() => navigation.popTo("DriverRoute")}
              />
            </View>
          ) : (
            <Button
              label="Confirmar recogida"
              icon="checkmark-circle-outline"
              haptic="medium"
              busy={form.busy}
              style={driverServiceStyles.primary}
              disabled={
                !form.checked ||
                !Number.isInteger(Number(form.count)) ||
                Number(form.count) < 1
              }
              onPress={() => void form.confirm()}
            />
          )}
        </>
      }
    >
      <View style={styles.topHeader}>
        <Badge>{orderLabel(order)}</Badge>
        <View
          style={[
            styles.stepPill,
            isCustodyHeld && {
              backgroundColor: theme.colors.successSoft,
              borderColor: theme.colors.successSoft,
            },
          ]}
        >
          <Icon
            name={isCustodyHeld ? "checkmark-done-outline" : "cube-outline"}
            size={14}
            color={isCustodyHeld ? theme.colors.success : theme.colors.warning}
          />
          <Text
            style={[
              styles.stepPillText,
              isCustodyHeld && { color: theme.colors.success },
            ]}
          >
            {isCustodyHeld
              ? "CUSTODIA TRANSFERIDA"
              : "CUSTODIA DE RECOGIDA"}
          </Text>
        </View>
      </View>

      {isCustodyHeld ? (
        <Card style={styles.custodySuccessCard}>
          <View style={styles.custodyIconWrap}>
            <Icon
              name="checkmark-done-circle"
              size={34}
              color="#FFFFFF"
            />
          </View>
          <Title style={styles.custodySuccessTitle}>
            Prendas recibidas con éxito
          </Title>
          <Body muted style={styles.custodySuccessText}>
            La recolección fue registrada y verificada exitosamente. Continúa tu
            traslado hacia la planta central asignada para confirmar la llegada.
          </Body>
          <View style={styles.facilityInfoBox}>
            <Icon name="business-outline" size={16} color={contentColors.primary} />
            <Text style={styles.facilityInfoText}>
              Destino: {targetFacility}
            </Text>
          </View>
          {form.feedback}
        </Card>
      ) : (
        <Card style={driverServiceStyles.card}>
          <PickupGarmentFields
            order={order}
            count={form.count}
            setCount={form.setCount}
            checked={form.checked}
            setChecked={form.setChecked}
          />
          <PickupEvidenceFields
            notes={form.notes}
            setNotes={form.setNotes}
            photo={form.photo}
            setPhoto={form.setPhoto}
            code={form.code}
            setCode={form.setCode}
          />
          {form.feedback}
        </Card>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  stepPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: contentColors.warningSoft,
    borderWidth: 1,
    borderColor: theme.colors.warningSoft,
  },
  stepPillText: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "800",
    color: theme.colors.warning,
    letterSpacing: 0.4,
  },
  custodySuccessCard: {
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    gap: 12,
    backgroundColor: theme.colors.greenSurface,
    borderWidth: 1,
    borderColor: theme.colors.greenSurfaceStrong,
  },
  custodyIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.success,
    alignItems: "center",
    justifyContent: "center",
  },
  custodySuccessTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "800",
    color: theme.colors.pistachioText,
    textAlign: "center",
  },
  custodySuccessText: {
    textAlign: "center",
    lineHeight: 20,
  },
  facilityInfoBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: theme.colors.border,
  },
  facilityInfoText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700",
    color: theme.colors.text,
  },
});
