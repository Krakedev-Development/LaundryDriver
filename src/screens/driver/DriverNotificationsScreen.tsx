import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Page } from "../../components/Page";
import { SegmentedControl } from "../../components/presentation";
import { Body, Button, Card, Empty, Icon, contentColors } from "../../components/ui";
import { fonts } from "../../design-system/fonts";
import { theme } from "../../design-system/tokens";
import { useLaundryNavigation } from "../../navigation/useLaundryNavigation";
import { useApp } from "../../store/AppProvider";
import { orderLabel, type Order } from "../../domain/models";
import type { ServerNotification } from "../../services/notifications/notificationsService";
import { notificationsService } from "../../services/notifications/notificationsService";
import { tactile } from "../../design-system/interaction";

function relativeTime(iso: string, fallback?: string) {
  const stamp = new Date(iso).getTime();
  if (!Number.isFinite(stamp)) return fallback || iso;
  const delta = Date.now() - stamp;
  const minutes = Math.max(0, Math.round(delta / 60000));
  if (minutes < 1) return fallback || "Ahora";
  if (minutes < 60) return `Hace ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `Hace ${hours} h`;
  return new Date(iso).toLocaleString("es-EC", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function orderLabelFor(item: ServerNotification, orders: Order[]) {
  const match = orders.find((order) => order.id === item.orderId);
  if (match) return orderLabel(match);
  const data = item.data as { orderNumber?: number } | null | undefined;
  if (typeof data?.orderNumber === "number")
    return `SOL-${String(data.orderNumber).padStart(4, "0")}`;
  return "Solicitud";
}

function actionFor(item: ServerNotification) {
  const category = item.category.toUpperCase();
  if (category.includes("CHAT") || category.includes("MESSAGE"))
    return { label: "Abrir chat", route: "chat" as const };
  if (category.includes("ASSIGN"))
    return { label: "Ver parada", route: "detail" as const };
  if (item.orderId) return { label: "Ver servicio", route: "detail" as const };
  return null;
}

export function DriverNotificationsScreen() {
  const navigation = useLaundryNavigation();
  const { state } = useApp();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [items, setItems] = useState<ServerNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const page = await notificationsService.listNotifications({
        page: 1,
        pageSize: 50,
        unread: filter === "unread" ? true : undefined,
      });
      setItems(page.data);
      setUnread(page.unread);
    } catch (cause) {
      const local = state.notifications
        .filter((item) => item.category.toUpperCase() !== "RECOMPENSA")
        .map((item) => ({
          id: item.id,
          orderId: item.relatedOrderId ?? null,
          category: item.category,
          title: item.title,
          body: item.body,
          readAt: item.isRead ? item.timeAgo : null,
          createdAt: item.timeAgo,
        }));
      if (local.length) {
        setItems(
          filter === "unread" ? local.filter((item) => !item.readAt) : local,
        );
        setUnread(local.filter((item) => !item.readAt).length);
        setError(null);
      } else {
        setError(
          cause instanceof Error
            ? cause.message
            : "No se pudieron cargar las notificaciones.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, [filter, state.notifications]);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => items, [items]);

  const openItem = async (item: ServerNotification) => {
    tactile("selection");
    if (!item.readAt) {
      try {
        await notificationsService.markNotificationRead(item.id);
        setItems((prev) =>
          prev.map((row) =>
            row.id === item.id ? { ...row, readAt: new Date().toISOString() } : row,
          ),
        );
        setUnread((count) => Math.max(0, count - 1));
      } catch {
        // Abrir el destino sigue siendo útil aunque no se marque leída.
      }
    }
    const action = actionFor(item);
    if (!item.orderId || !action) return;
    if (action.route === "chat") {
      navigation.navigate("Chat", { orderId: item.orderId });
      return;
    }
    navigation.navigate("DriverServiceDetail", { orderId: item.orderId });
  };

  return (
    <Page
      headerMeta={unread > 0 ? `${unread} nuevas` : undefined}
      scroll
    >
      <SegmentedControl
        appearance="request"
        value={filter}
        onChange={(value) => setFilter(value)}
        options={[
          { value: "all", label: `Todas (${items.length})` },
          { value: "unread", label: `Sin leer (${unread})` },
        ]}
      />
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Actualizar notificaciones"
          onPress={() => void load()}
          style={styles.link}
        >
          <Icon name="refresh-outline" size={16} color={contentColors.primary} />
          <Text style={styles.linkText}>Actualizar</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Marcar todas leídas"
          onPress={() => {
            void notificationsService.markAllNotificationsRead().then(() => load());
          }}
          style={styles.link}
        >
          <Icon name="checkmark-done-outline" size={16} color={contentColors.primary} />
          <Text style={styles.linkText}>Marcar todas leídas</Text>
        </Pressable>
      </View>
      {error ? (
        <Empty
          title="No se pudieron cargar"
          text={error}
          action={<Button label="Reintentar" onPress={() => void load()} />}
        />
      ) : visible.length === 0 && !loading ? (
        <Empty
          title="No hay notificaciones"
          text="Cuando te asignen una parada o llegue un mensaje, aparecerá aquí."
        />
      ) : (
        visible.map((item) => {
          const unreadItem = !item.readAt;
          const action = actionFor(item);
          return (
            <Pressable key={item.id} onPress={() => void openItem(item)}>
              <Card
                style={[
                  styles.card,
                  unreadItem && { backgroundColor: contentColors.coolSurface },
                ]}
              >
                <View style={styles.cardTop}>
                  <View style={styles.iconWrap}>
                    <Icon
                      name={
                        item.category.toUpperCase().includes("CHAT")
                          ? "chatbubble-outline"
                          : "cube-outline"
                      }
                      size={18}
                      color={contentColors.primary}
                    />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.title}>{item.title}</Text>
                    {item.orderId ? (
                      <Text style={styles.meta}>
                        {orderLabelFor(item, state.orders)}
                      </Text>
                    ) : null}
                  </View>
                  {unreadItem ? (
                    <Text style={styles.unread}>Sin leer</Text>
                  ) : null}
                </View>
                <Body>{item.body}</Body>
                <View style={styles.cardFoot}>
                  <Text style={styles.time}>{relativeTime(item.createdAt, item.createdAt)}</Text>
                  {action ? (
                    <Text style={styles.action}>{action.label} ›</Text>
                  ) : null}
                </View>
              </Card>
            </Pressable>
          );
        })
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  link: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
  },
  linkText: {
    fontFamily: fonts.bodySemi,
    fontSize: 14,
    color: contentColors.primary,
  },
  card: { gap: 10 },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 16,
    lineHeight: 22,
    color: contentColors.text,
  },
  meta: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: contentColors.muted,
  },
  unread: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: contentColors.primary,
  },
  cardFoot: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  time: { fontSize: 12, color: contentColors.muted },
  action: {
    fontFamily: fonts.bodySemi,
    fontSize: 13,
    color: contentColors.primary,
  },
});
