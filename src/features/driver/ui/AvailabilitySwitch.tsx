import { theme } from "../../../design-system/tokens";
import { useEffect, useRef } from "react";
import { ActivityIndicator, Animated, Easing, Pressable, StyleSheet, View } from "react-native";
import { Icon } from "../../../components/ui";
import { useReducedMotion } from "../../../design-system/MotionProvider";

const TRACK_W = 48;
const TRACK_H = 28;
const THUMB = 22;
const INSET = (TRACK_H - THUMB) / 2;
const TRAVEL = TRACK_W - THUMB - INSET * 2;
// Con 28 dp de alto visible, 10 dp arriba y abajo completan el área táctil mínima de 48 dp.
const HIT_SLOP = { top: 10, bottom: 10, left: 4, right: 4 };

/**
 * Interruptor compacto de conexión. Solo presenta: la acción, el bloqueo y la espera los decide
 * quien lo usa. `locked` lo muestra encendido o apagado sin permitir tocarlo.
 */
export function AvailabilitySwitch({
  on,
  color,
  thumbColor = "#FFFFFF",
  locked = false,
  busy = false,
  accessibilityLabel,
  accessibilityHint,
  onToggle,
}: {
  on: boolean;
  /** Color del riel encendido (el del estado). */
  color: string;
  thumbColor?: string;
  locked?: boolean;
  busy?: boolean;
  accessibilityLabel: string;
  accessibilityHint?: string;
  onToggle(): void;
}) {
  const reduced = useReducedMotion();
  const position = useRef(new Animated.Value(on ? 1 : 0)).current;

  useEffect(() => {
    if (reduced) {
      position.setValue(on ? 1 : 0);
      return;
    }
    Animated.timing(position, {
      toValue: on ? 1 : 0,
      duration: 180,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [on, reduced, position]);

  const disabled = locked || busy;
  const track = position.interpolate({ inputRange: [0, 1], outputRange: [theme.colors.border, color] });
  const translateX = position.interpolate({ inputRange: [0, 1], outputRange: [0, TRAVEL] });

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      aria-checked={on}
      aria-disabled={disabled}
      aria-busy={busy}
      disabled={disabled}
      hitSlop={HIT_SLOP}
      onPress={onToggle}
      style={({ pressed }) => [styles.press, pressed && !disabled && { opacity: 0.85 }]}
    >
      <Animated.View style={[styles.track, { backgroundColor: track }, locked && styles.locked]}>
        <Animated.View
          style={[
            styles.thumb,
            { transform: [{ translateX }], backgroundColor: thumbColor },
          ]}
        >
          {busy ? (
            <ActivityIndicator size="small" color={color} style={styles.spinner} />
          ) : locked ? (
            <Icon name="lock-closed" size={11} color={theme.colors.muted} />
          ) : (
            <View />
          )}
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  press: { minWidth: 48, alignItems: "center", justifyContent: "center" },
  track: {
    width: TRACK_W,
    height: TRACK_H,
    borderRadius: TRACK_H / 2,
    padding: INSET,
    justifyContent: "center",
  },
  locked: { opacity: 0.55 },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: theme.colors.text,
    shadowOpacity: 0.15,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  spinner: { transform: [{ scale: 0.7 }] },
});
