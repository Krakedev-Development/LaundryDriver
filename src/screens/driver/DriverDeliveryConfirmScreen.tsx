import { theme } from "../../design-system/tokens";
import { StyleSheet, Text, View } from "react-native";
import { Page } from "../../components/Page";
import {
  Badge,
  Button,
  Card,
  Check,
  Empty,
  Icon,
} from "../../components/ui";
import { useApp } from "../../store/AppProvider";
import { visibleOrders } from "../../domain/repository";
import { orderLabel } from "../../domain/models";
import type { ScreenProps } from "../../navigation/routes";
import { driverServiceStyles } from "../../components/DriverServicePresentation";
import { DeliveryRecipientFields } from "../../features/driver/ui/DeliveryRecipientFields";
import { DeliveryEvidenceFields } from "../../features/driver/ui/DeliveryEvidenceFields";
import { useDeliveryConfirmation } from "../../features/driver/model/useDeliveryConfirmation";

export function DriverDeliveryConfirmScreen({
  route,
}: ScreenProps<"DriverDeliveryConfirm">) {
  const { state } = useApp();
  const order = visibleOrders(state).find(
    (order) => order.id === route.params.orderId,
  );
  const form = useDeliveryConfirmation(order);
  if (!order)
    return (
      <Page>
        <Empty text="Servicio no disponible." />
      </Page>
    );
  return (
    <Page
      headerMeta={orderLabel(order)}
      footer={
        <>
          <Button
            label="Confirmar entrega"
            icon="checkmark-done-circle-outline"
            haptic="medium"
            style={driverServiceStyles.primary}
            disabled={!form.checked || !form.name.trim()}
            busy={form.busy}
            onPress={() => void form.confirm()}
          />
        </>
      }
    >
      <View style={styles.topHeader}>
        <Badge>{orderLabel(order)}</Badge>
        <View style={styles.stepPill}>
          <Icon name="checkmark-done-outline" size={14} color={theme.colors.success} />
          <Text style={styles.stepPillText}>ENTREGA VERIFICADA</Text>
        </View>
      </View>
      <Card style={driverServiceStyles.card}>
        <DeliveryRecipientFields
          name={form.name}
          setName={form.setName}
          relationship={form.relationship}
          setRelationship={form.setRelationship}
        />
        <DeliveryEvidenceFields
          notes={form.notes}
          setNotes={form.setNotes}
          photo={form.photo}
          setPhoto={form.setPhoto}
          code={form.code}
          setCode={form.setCode}
        />
        <Check
          label="Confirmo la entrega completa a la persona indicada"
          style={[
            driverServiceStyles.check,
            form.checked && driverServiceStyles.checked,
          ]}
          checked={form.checked}
          onChange={form.setChecked}
        />
        {form.feedback}
      </Card>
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
    backgroundColor: theme.colors.successSoft,
    borderWidth: 1,
    borderColor: theme.colors.successSoft,
  },
  stepPillText: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "800",
    color: theme.colors.success,
    letterSpacing: 0.4,
  },
});
