import { useEffect, useRef } from "react";
import { Animated, Platform, Text, View } from "react-native";
import { DriverAccessNotice } from "../../features/auth/ui/DriverAccessNotice";
import { LoginForm } from "../../features/auth/ui/LoginForm";
import { ApiError } from "../../services/api/apiClient";
import { authService } from "../../services/auth/authService";
import { useApp } from "../../store/AppProvider";
import { contentColors } from "../../components/ui";
import { useReducedMotion } from "../../design-system/MotionProvider";
import {
  runDriverLogin,
  useTransitionPhase,
} from "../../design-system/motion/transitionStore";

export function LoginScreen() {
  const { execute, sessionNotice, clearSessionNotice } = useApp();
  const reduced = useReducedMotion();
  const phase = useTransitionPhase();
  const sink = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const hidden =
      phase === "login-enter" || phase === "login-wash" || phase === "login-exit";
    Animated.timing(sink, {
      toValue: hidden ? 1 : 0,
      duration: reduced ? 0 : 180,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [phase, reduced, sink]);

  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: sink.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 0],
        }),
        transform: [
          {
            scale: sink.interpolate({
              inputRange: [0, 1],
              outputRange: [1, 0.18],
            }),
          },
          {
            translateY: sink.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 24],
            }),
          },
        ],
      }}
    >
      <LoginForm
        notice={
          <View style={{ gap: 8 }}>
            {sessionNotice ? (
              <Text
                accessibilityRole="alert"
                testID="session_notice"
                style={{ color: contentColors.warning, fontWeight: "600" }}
              >
                {sessionNotice}
              </Text>
            ) : null}
            <DriverAccessNotice />
          </View>
        }
        onLogin={async (email, hash, password) => {
          await runDriverLogin(
            async () => {
              try {
                const response = await authService.login({ email, password });
                return { kind: "online" as const, response };
              } catch (error) {
                // Sin conexión se permite entrar con la sesión ya guardada en el dispositivo.
                if (error instanceof ApiError && error.statusCode === 0) {
                  return { kind: "offline" as const };
                }
                throw error;
              }
            },
            (result) => {
              if (result.kind === "offline") {
                execute((repo) => repo.login(email, hash));
                return;
              }
              execute((repo) => repo.login(email, hash, result.response.user));
              clearSessionNotice();
            },
            !reduced,
          );
        }}
      />
    </Animated.View>
  );
}
