import {
  createNavigationContainerRef,
  NavigationContainer,
  DefaultTheme,
} from "@react-navigation/native";
import { useEffect, useMemo } from "react";
import { AppState } from "react-native";
import { useApp } from "../store/AppProvider";
import { colors } from "../components/ui";
import { useReducedMotion } from "../design-system/MotionProvider";
import { OverlayProvider } from "../components/overlay/OverlayProvider";
import { Stack } from "./RootStack";
import { BootstrapState } from "../components/BootstrapState";
import { driverScreens } from "./DriverScreens";
import { LoginScreen } from "../screens/auth/LoginScreen";
import { PasswordScreen } from "../screens/auth/PasswordScreen";
import { LiveLocationProvider } from "../features/driver/model/LiveLocation";
import { driverSocketService } from "../services/realtime/driverSocketService";
import {
  registerForPushNotificationsAsync,
  presentRealtimeNotification,
  subscribeNotificationResponses,
} from "../services/notifications/pushRegistration";
import { createNotificationOpenQueue, type PushNotificationData } from "../services/notifications/nativeNotificationPolicy";
import type { RootRoutes } from "./routes";

export const navigationRef = createNavigationContainerRef<RootRoutes>();

function ForcedPasswordScreen() {
  return <PasswordScreen forced />;
}
export function AppNavigation() {
  const { state, ready, error, reset, retry } = useApp();
  const reduced = useReducedMotion();
  const session = state.session;
  const flow = !session
    ? "auth"
    : state.driver.mustChangePassword
      ? "password"
      : "driver";

  const notificationQueue = useMemo(() => createNotificationOpenQueue<PushNotificationData>(
    () => navigationRef.isReady(),
    data => {
      if (!data.orderId) { navigationRef.navigate("DriverNotifications"); return; }
      if (data.type === "CHAT") navigationRef.navigate("Chat", { orderId: data.orderId });
      else navigationRef.navigate("DriverServiceDetail", { orderId: data.orderId });
    },
  ), []);

  useEffect(() => {
    if (!ready || flow !== "driver") {
      if (!session) driverSocketService.disconnect();
      return;
    }

    void driverSocketService.connect();
    void registerForPushNotificationsAsync();

    const unsubscribe = subscribeNotificationResponses(notificationQueue.receive);
    const realtime = (payload: unknown) => { void presentRealtimeNotification(payload); };
    driverSocketService.on("notification:new", realtime);
    const lifecycle = AppState.addEventListener("change", status => {
      if (status === "active") void registerForPushNotificationsAsync();
    });
    return () => {
      unsubscribe(); lifecycle.remove(); notificationQueue.clear();
      driverSocketService.off("notification:new", realtime);
    };
  }, [ready, flow, session?.id, notificationQueue]);

  if (!ready)
    return <BootstrapState error={error} reset={reset} retry={retry} />;

  const initial =
    flow === "auth"
      ? "Login"
      : flow === "password"
        ? "DriverChangePassword"
        : "DriverTabs";
  return (
    <NavigationContainer
      theme={DefaultTheme}
      ref={navigationRef}
      onReady={() => notificationQueue.flush()}
      key={session?.id + "-" + flow}
    >
      {/* Con sesión de chofer se sigue y envía su ubicación real, en cualquier pantalla. */}
      <LiveLocationProvider enabled={flow === "driver"}>
        <OverlayProvider>
          <Stack.Navigator
            initialRouteName={initial}
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
              animation: reduced ? "none" : "fade",
            }}
          >
            {flow === "auth" ? (
              <Stack.Screen name="Login" component={LoginScreen} />
            ) : flow === "password" ? (
              <Stack.Screen
                name="DriverChangePassword"
                component={ForcedPasswordScreen}
              />
            ) : (
              driverScreens()
            )}
          </Stack.Navigator>
        </OverlayProvider>
      </LiveLocationProvider>
    </NavigationContainer>
  );
}
