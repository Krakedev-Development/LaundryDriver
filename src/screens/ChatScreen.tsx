import { theme } from "../design-system/tokens";
import { useIsFocused } from "@react-navigation/native";
import { useReducedMotion } from "../design-system/MotionProvider";
import { friendlyError } from "../design-system/interaction";
import { contentColors as colors } from "../components/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { FlatList, Linking, Pressable, ScrollView, Text, View } from "react-native";
import { Page } from "../components/Page";
import { Body, Button, Empty, Field, Icon, contentColors } from "../components/ui";
import { useApp } from "../store/AppProvider";
import { orderLabel } from "../domain/models";
import type { ScreenProps } from "../navigation/routes";
import {
  chatRoleLabel,
  chatService,
  chatThreadClosed,
  parseChatMessage,
  resolveDriverChatOrderId,
  type ServerChatMessage,
} from "../services/chat/chatService";
import { driverSocketService } from "../services/realtime/driverSocketService";

const CHAT_POLL_MS = 4000;

export function ChatScreen({ route }: ScreenProps<"Chat">) {
  const { state, execute } = useApp();
  const focused = useIsFocused();
  const routeOrderId = route.params.orderId;
  const routeNumber = Number(routeOrderId.trim().replace(/^SOL-?/i, ""));
  const o = state.orders.find(
    (item) =>
      item.id === routeOrderId ||
      (item.number != null &&
        Number.isFinite(routeNumber) &&
        item.number === routeNumber),
  );
  const apiOrderId = resolveDriverChatOrderId(routeOrderId, state.orders);
  const localThread = state.chatMessages[o?.id ?? routeOrderId] ?? [];

  const [messages, setMessages] = useState<ServerChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [text, setText] = useState("");
  const list = useRef<FlatList>(null);
  const reduced = useReducedMotion();

  const isClosed = chatThreadClosed(o?.status);

  const loadHistory = useCallback(async (silent = false) => {
    if (!apiOrderId) {
      setMessages(
        localThread.map((msg) => ({
          id: msg.id,
          orderId: msg.orderId,
          senderId: msg.senderId,
          senderName: msg.senderName,
          senderRole: msg.senderRole,
          text: msg.text,
          createdAt: msg.timestamp,
        })),
      );
      setLoading(false);
      return;
    }
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const rows = await chatService.listOrderMessages(apiOrderId);
      setMessages((prev) => chatService.mergeChatMessages(prev, rows));
    } catch (err) {
      if (!silent) {
        setError(
          friendlyError(err) || "No se pudieron cargar los mensajes.",
        );
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [apiOrderId, localThread]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    if (!apiOrderId) return;
    void driverSocketService.connect();
    driverSocketService.subscribeOrder(apiOrderId);

    const onAuthenticated = () => {
      driverSocketService.subscribeOrder(apiOrderId);
      void loadHistory();
    };
    const onNewMessage = (raw: unknown) => {
      const incoming = parseChatMessage(raw);
      if (!incoming || incoming.orderId !== apiOrderId) return;
      setMessages((prev) => chatService.mergeChatMessages(prev, [incoming]));
    };

    driverSocketService.on("authenticated", onAuthenticated);
    driverSocketService.on("chat:message:new", onNewMessage);
    return () => {
      driverSocketService.off("authenticated", onAuthenticated);
      driverSocketService.off("chat:message:new", onNewMessage);
      driverSocketService.unsubscribeOrder(apiOrderId);
    };
  }, [apiOrderId, loadHistory]);

  useEffect(() => {
    if (!apiOrderId || !focused || isClosed) return;
    const timer = setInterval(() => {
      void loadHistory(true);
    }, CHAT_POLL_MS);
    return () => clearInterval(timer);
  }, [apiOrderId, focused, isClosed, loadHistory]);

  if (!apiOrderId && !o) {
    return (
      <Page>
        <Empty text="Chat no disponible para esta solicitud." />
      </Page>
    );
  }

  // Mismo código que en la web (SOL-0042); el id interno no se muestra.
  const displayCode = orderLabel(o ?? { id: apiOrderId ?? routeOrderId });

  const handleSend = async () => {
    const clean = text.trim();
    if (!clean || sending || isClosed) return;
    setSending(true);
    setError(null);
    try {
      if (!apiOrderId) {
        if (!o) throw Error("Chat no disponible para esta solicitud.");
        execute((repo) => repo.sendChatMessage(o.id, clean));
        setText("");
        return;
      }
      const created = await chatService.sendOrderMessage(apiOrderId, clean);
      setMessages((prev) => chatService.mergeChatMessages(prev, [created]));
      setText("");
    } catch (err) {
      setError(friendlyError(err) || "No se pudo enviar el mensaje.");
    } finally {
      setSending(false);
    }
  };

  const sendQuick = (message: string) => {
    setText(message);
  };

  return (
    <Page
      scroll={false}
      headerTitle={o?.customerName ?? "Chat del pedido"}
      headerSubtitle={
        o ? `${orderLabel(o)} · Cliente y Soporte` : "Cliente y Soporte"
      }
      headerTrailing={
        o?.customerPhone ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Llamar al cliente"
            onPress={() => {
              void Linking.openURL(`tel:${o.customerPhone}`).catch(() => {});
            }}
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: theme.colors.pistachio,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="call" size={20} color={theme.colors.heroDark} />
          </Pressable>
        ) : undefined
      }
    >
      <View
        style={{
          alignSelf: "center",
          backgroundColor: contentColors.coolSurface,
          borderRadius: 999,
          paddingHorizontal: 12,
          paddingVertical: 6,
        }}
      >
        <Body muted>Hoy · En tiempo real · {displayCode}</Body>
      </View>
      {error ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <Body style={{ color: theme.colors.danger, flex: 1, fontSize: 12 }}>{error}</Body>
          <Button
            label="Reintentar"
            secondary
            variant="ghost"
            onPress={() => void loadHistory()}
          />
        </View>
      ) : null}
      <FlatList
        ref={list}
        style={{ flex: 1 }}
        data={messages}
        keyExtractor={(msg) => msg.id}
        contentContainerStyle={{ gap: 10, paddingVertical: 10 }}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() =>
          list.current?.scrollToEnd({ animated: !reduced })
        }
        renderItem={({ item: msg }) => {
          const mine = msg.senderId === state.session?.id;
          const parsedTime = new Date(msg.createdAt);
          const timeLabel = Number.isNaN(parsedTime.getTime())
            ? msg.createdAt
            : parsedTime.toLocaleTimeString("es-EC", {
                hour: "2-digit",
                minute: "2-digit",
              });
          return (
            <View
              key={msg.id}
              style={{
                alignSelf: mine ? "flex-end" : "flex-start",
                maxWidth: "88%",
                padding: 13,
                borderRadius: 12,
                backgroundColor: mine ? colors.primary : colors.surface,
                borderWidth: mine ? 0 : 1,
                borderColor: colors.divider,
                gap: 5,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  color: mine ? colors.soft : colors.muted,
                }}
              >
                {mine
                  ? "Tú"
                  : `${msg.senderName} (${chatRoleLabel(msg.senderRole)})`}
              </Text>
              <Text
                style={{
                  fontSize: 15,
                  lineHeight: 22,
                  color: mine ? colors.onPrimary : colors.text,
                }}
              >
                {msg.text}
              </Text>
              <Text
                style={{
                  fontSize: 10,
                  color: mine ? colors.soft : colors.muted,
                }}
              >
                {timeLabel}
              </Text>
            </View>
          );
        }}
        ListEmptyComponent={
          <Body muted>
            {loading
              ? "Cargando mensajes del servidor..."
              : "Inicia una conversación sobre este pedido."}
          </Body>
        }
      />
      {isClosed ? (
        <Body muted>
          Este pedido está cerrado; ya no admite nuevos mensajes.
        </Body>
      ) : (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0, flexShrink: 0 }}
            contentContainerStyle={{ gap: 8, alignItems: "center", paddingVertical: 2 }}
          >
            {["Estoy afuera", "Llego en 5 min", "Ya recogí las prendas"].map(
              (quick) => (
                <Pressable
                  key={quick}
                  accessibilityRole="button"
                  accessibilityLabel={quick}
                  onPress={() => sendQuick(quick)}
                  style={{
                    minHeight: 36,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 999,
                    backgroundColor: contentColors.coolSurface,
                    borderWidth: 1,
                    borderColor: contentColors.vividBlue,
                    justifyContent: "center",
                    alignSelf: "center",
                  }}
                >
                  <Text style={{ color: contentColors.primary, fontSize: 13 }}>
                    {quick}
                  </Text>
                </Pressable>
              ),
            )}
          </ScrollView>
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Field
                label="Escribe un mensaje"
                value={text}
                onChangeText={setText}
                multiline
                maxLength={1000}
              />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={sending ? "Enviando mensaje" : "Enviar mensaje"}
              disabled={sending || !text.trim()}
              onPress={() => void handleSend()}
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                backgroundColor: contentColors.primary,
                alignItems: "center",
                justifyContent: "center",
                opacity: sending || !text.trim() ? 0.5 : 1,
                marginBottom: 4,
              }}
            >
              <Icon name="send" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        </>
      )}
    </Page>
  );
}
