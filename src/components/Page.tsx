import React, { useEffect, useRef } from "react";
import {
  BackHandler,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  type ScrollViewInstance,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useFocusEffect,
  useNavigationState,
  useRoute,
} from "@react-navigation/native";
import { useApp } from "../store/AppProvider";
import { titles, type Routes } from "../navigation/routes";
import { Button, colors, Icon, ui } from "./ui";
import { NavigationBar } from "./NavigationBar";
import {
  driverTabs,
  primaryTabTarget,
  type Tab,
} from "../navigation/primaryTabs";
import { useLaundryNavigation } from "../navigation/useLaundryNavigation";
import { theme } from "../design-system/tokens";
import { contentTheme } from "../design-system/classic";
import { fonts } from "../design-system/fonts";
import { friendlyError, tactile } from "../design-system/interaction";
import { useUnreadNotifications } from "../features/driver/model/useUnreadNotifications";

const fullScreen = [
  "Chat",
  "DriverMap",
  "DriverPickupConfirm",
  "DriverDeliveryConfirm",
  "DriverChangePassword",
  "DriverNotifications",
];

export function Logo() {
  return (
    <View>
      <Image
        source={require("../../assets/logo-laundry-white.png")}
        accessibilityLabel="Laundry Clean & Fresh"
        resizeMode="contain"
        style={{ width: theme.layout.logoWidth, height: theme.layout.logoHeight }}
      />
    </View>
  );
}

export function Page({
  children,
  scroll = true,
  footer,
  scrollResetKey,
  onBack,
  backgroundColor,
  contentContainerStyle,
  hero,
  headerMeta,
  headerTitle,
  headerSubtitle,
  headerTrailing,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  footer?: React.ReactNode;
  scrollResetKey?: string | number;
  onBack?(): void;
  backgroundColor?: string;
  contentContainerStyle?: StyleProp<ViewStyle>;
  hero?: React.ReactNode;
  headerMeta?: string;
  headerTitle?: string;
  headerSubtitle?: string;
  headerTrailing?: React.ReactNode;
}) {
  const { state, error, retry } = useApp();
  const navigation = useLaundryNavigation(),
    route = useRoute();
  const name = route.name as keyof Routes;
  const scrollRef = useRef<ScrollViewInstance>(null);

  const tabs = driverTabs,
    primary = primaryTabTarget(name);
  const activeTab = useNavigationState((s) => {
    if (s.type === "tab") return s.routes[s.index].name;
    const nested = s.routes.find((r) => r.name === "DriverTabs")?.state;
    return nested?.routes[nested.index ?? 0]?.name ?? "DriverRoute";
  });
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [scrollResetKey]);
  useFocusEffect(
    React.useCallback(() => {
      if (!onBack) return;
      const listener = BackHandler.addEventListener("hardwareBackPress", () => {
        onBack();
        return true;
      });
      return () => listener.remove();
    }, [onBack]),
  );
  const authenticated = !!state.session && !state.driver.mustChangePassword;
  const { unread } = useUnreadNotifications(authenticated);
  const navigate = (target: Tab["route"]) => navigation.navigate(target);
  const back = () =>
    onBack
      ? onBack()
      : navigation.canGoBack()
        ? navigation.goBack()
        : navigate("DriverRoute");
  const showTabs = authenticated && !primary && !fullScreen.includes(name);
  const showChrome = name !== "Login";
  const canvas = backgroundColor ?? contentTheme.colors.background;

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: showChrome ? colors.heroDark : canvas,
      }}
      edges={primary ? ["top"] : ["top", "bottom"]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: canvas }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {showChrome && (
          <View
            style={{
              backgroundColor: colors.heroDark,
              paddingHorizontal: 16,
              paddingTop: 8,
              paddingBottom: hero ? 16 : 14,
              borderBottomLeftRadius: 24,
              borderBottomRightRadius: 24,
              gap: 14,
            }}
          >
            <View
              style={[
                ui.chromeRow,
                { justifyContent: "space-between", flexWrap: "nowrap" },
              ]}
            >
              {primary ? (
                <Logo />
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Atrás"
                  onPress={() => {
                    tactile("selection");
                    back();
                  }}
                  style={{
                    width: 44,
                    height: 44,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="arrow-back" color={colors.onHeroDark} />
                </Pressable>
              )}
              {!primary && (
                <View style={{ flex: 1, marginHorizontal: 8 }}>
                  <Text
                    accessibilityRole="header"
                    numberOfLines={1}
                    style={{
                      color: colors.onHeroDark,
                      fontFamily: fonts.display,
                      fontSize: 18,
                      lineHeight: 24,
                      fontWeight: "700",
                      textAlign: "center",
                    }}
                  >
                    {headerTitle ?? titles[name]}
                  </Text>
                  {headerSubtitle ? (
                    <Text
                      numberOfLines={1}
                      style={{
                        color: "#B9DEFF",
                        fontFamily: fonts.body,
                        fontSize: 12,
                        lineHeight: 16,
                        textAlign: "center",
                      }}
                    >
                      {headerSubtitle}
                    </Text>
                  ) : null}
                </View>
              )}
              {headerTrailing ? (
                headerTrailing
              ) : headerMeta ? (
                <Text
                  style={{
                    color: colors.pistachio,
                    fontFamily: fonts.mono,
                    fontSize: 13,
                    fontWeight: "600",
                    minWidth: 44,
                    textAlign: "right",
                  }}
                >
                  {headerMeta}
                </Text>
              ) : authenticated && name !== "DriverNotifications" ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    unread > 0
                      ? `Notificaciones, ${unread} sin leer`
                      : "Notificaciones"
                  }
                  onPress={() => {
                    tactile("selection");
                    navigation.navigate("DriverNotifications");
                  }}
                  style={{
                    width: 44,
                    height: 44,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon
                    name="notifications-outline"
                    color={colors.onHeroDark}
                    size={22}
                  />
                  {unread > 0 ? (
                    <View
                      style={{
                        position: "absolute",
                        top: 4,
                        right: 2,
                        minWidth: 16,
                        height: 16,
                        paddingHorizontal: 4,
                        borderRadius: 8,
                        backgroundColor: colors.danger,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{
                          color: "#FFFFFF",
                          fontFamily: fonts.bodyBold,
                          fontSize: 10,
                          lineHeight: 12,
                        }}
                      >
                        {unread > 9 ? "9+" : String(unread)}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              ) : headerMeta ? (
                <Text
                  style={{
                    color: colors.pistachio,
                    fontFamily: fonts.mono,
                    fontSize: 13,
                    fontWeight: "600",
                    minWidth: 44,
                    textAlign: "right",
                  }}
                >
                  {headerMeta}
                </Text>
              ) : (
                <View style={{ width: 44 }} />
              )}
            </View>
            {hero}
          </View>
        )}
        {error && (
          <View style={{ padding: 12 }}>
            <Text accessibilityRole="alert" style={ui.error}>
              {friendlyError(error)}
            </Text>
            <Button label="Reintentar guardado" secondary onPress={retry} />
          </View>
        )}
        {scroll ? (
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1, backgroundColor: canvas }}
            contentContainerStyle={[
              {
                padding: contentTheme.spacing.screen,
                backgroundColor: canvas,
                gap: 16,
                paddingBottom: 28,
                width: "100%",
                maxWidth: theme.layout.maxWidth,
                alignSelf: "center",
              },
              contentContainerStyle,
            ]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            {children}
          </ScrollView>
        ) : (
          <View
            style={[
              {
                flex: 1,
                padding: contentTheme.spacing.screen,
                backgroundColor: canvas,
                gap: 16,
                width: "100%",
                maxWidth: theme.layout.maxWidth,
                alignSelf: "center",
              },
              contentContainerStyle,
            ]}
          >
            {children}
          </View>
        )}
        {footer && (
          <View
            style={{
              backgroundColor: colors.surface,
              borderTopWidth: 1,
              borderTopColor: colors.divider,
              padding: 12,
            }}
          >
            <View
              style={{
                width: "100%",
                maxWidth: theme.layout.maxWidth,
                alignSelf: "center",
                gap: 6,
              }}
            >
              {footer}
            </View>
          </View>
        )}
        {showTabs && (
          <NavigationBar
            tabs={tabs}
            activeRoute={activeTab}
            onSelect={navigate}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
