import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Icon, Title, type IconName } from "./ui";
import { contentTheme as theme } from "../design-system/classic";

/** Driver detail/pickup surfaces adapted from the driver order view in 4fa1bd3. */
export function DriverSectionTitle({
  icon,
  children,
}: {
  icon: IconName;
  children: ReactNode;
}) {
  return (
    <View style={driverServiceStyles.titleRow}>
      <Icon name={icon} size={16} color={theme.colors.primary} />
      <Title style={driverServiceStyles.title}>{children}</Title>
    </View>
  );
}
export function DriverServiceMeta({
  icon,
  children,
}: {
  icon: IconName;
  children: ReactNode;
}) {
  return (
    <View style={driverServiceStyles.meta}>
      <Icon name={icon} size={14} color={theme.colors.disabled} />
      <View style={driverServiceStyles.info}>{children}</View>
    </View>
  );
}
export const driverServiceStyles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    gap: 12,
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  accordionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 0,
    gap: 0,
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  heroRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  id: { fontSize: 18, lineHeight: 25, fontWeight: "700", color: theme.colors.text },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  title: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "700",
    color: theme.colors.text,
    flexShrink: 1,
  },
  customer: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "600",
    color: theme.colors.text,
  },
  meta: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  info: { flex: 1, minWidth: 0 },
  text: { fontSize: 14, lineHeight: 21, color: theme.colors.muted },
  garment: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
    paddingVertical: 7,
  },
  label: { fontSize: 13, lineHeight: 19, fontWeight: "600", color: theme.colors.text },
  input: { borderRadius: 10, fontSize: 14, backgroundColor: theme.colors.soft },
  count: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    borderRadius: 10,
    backgroundColor: theme.colors.soft,
    color: theme.colors.text,
  },
  check: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 10,
    padding: 12,
    backgroundColor: "#FFFFFF",
  },
  checked: { borderColor: theme.colors.focus, backgroundColor: theme.colors.infoSoft },
  notice: {
    backgroundColor: theme.colors.soft,
    borderRadius: 8,
    padding: 10,
    fontSize: 12,
    lineHeight: 18,
    color: theme.colors.muted,
  },
  primary: {
    borderRadius: 12,
    padding: 16,
    backgroundColor: theme.colors.primary,
  },
  secondary: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
    borderRadius: 12,
    padding: 14,
  },
});
