import { Pressable, StyleSheet, Text, View } from "react-native";
import { contentTheme as theme } from "../../design-system/classic";
import { Icon, type IconName } from "../ui";

const tones = {
  blue: { ink: theme.colors.aqua, background: theme.colors.infoSoft },
  green: { ink: theme.colors.success, background: theme.colors.successSoft },
  purple: { ink: "#7C3AED", background: "#F5F3FF" },
  amber: { ink: theme.colors.warning, background: theme.colors.warningSoft },
  red: { ink: theme.colors.danger, background: theme.colors.dangerSoft },
  gray: { ink: theme.colors.muted, background: theme.colors.divider },
};
export function ProfileRow({
  title,
  label = title,
  subtitle,
  icon,
  tone = "blue",
  last = false,
  onPress,
}: {
  title: string;
  label?: string;
  subtitle?: string;
  icon: IconName;
  tone?: keyof typeof tones;
  last?: boolean;
  onPress(): void;
}) {
  const color = tones[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        !last && styles.rowDivider,
        { opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: color.background }]}>
        <Icon name={icon} size={18} color={color.ink} />
      </View>
      <View style={styles.rowContent}>
        <Text style={[styles.rowLabel, subtitle && styles.balanceLabel]}>
          {label}
        </Text>
        {subtitle ? <Text style={styles.balanceAmount}>{subtitle}</Text> : null}
      </View>
      <Icon name="chevron-forward" size={16} color={theme.colors.disabled} />
    </Pressable>
  );
}
const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
    minHeight: 64,
  },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: theme.colors.divider },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  rowContent: { flex: 1, minWidth: 0, gap: 2 },
  rowLabel: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "500",
    color: theme.colors.text,
  },
  balanceLabel: { fontSize: 12, lineHeight: 18, color: theme.colors.muted },
  balanceAmount: {
    fontSize: 20,
    lineHeight: 27,
    fontWeight: "700",
    color: theme.colors.aqua,
  },
});
