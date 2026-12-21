import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Icon, type IconName } from "./ui";
import { contentTheme as theme } from "../design-system/classic";

/** Route card surfaces from 4fa1bd3, retaining the current driver actions. */
export function RouteMetadata({
  icon,
  children,
}: {
  icon: IconName;
  children: ReactNode;
}) {
  return (
    <View style={routeStyles.metadata}>
      <Icon name={icon} size={14} color={theme.colors.muted} />
      <View style={routeStyles.info}>{children}</View>
    </View>
  );
}

export const routeStyles = StyleSheet.create({
  summary: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.text,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  summaryIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: theme.colors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  info: { flex: 1, minWidth: 0, gap: 4 },
  title: { fontSize: 15, lineHeight: 21, fontWeight: "800", color: theme.colors.text },
  section: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "800",
    color: theme.colors.text,
    marginTop: 6,
  },
  caption: { fontSize: 13, lineHeight: 19, color: theme.colors.muted },
  next: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 4,
  },
  nextHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  id: { fontSize: 14, lineHeight: 20, fontWeight: "800", color: theme.colors.primary },
  customer: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: "800",
    color: theme.colors.text,
  },
  metadata: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  address: { fontSize: 13, lineHeight: 19, color: theme.colors.text, fontWeight: "500" },
  time: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.soft,
    paddingTop: 10,
    marginTop: 2,
  },
  secondary: {
    borderWidth: 1.2,
    borderColor: theme.colors.border,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  secondaryText: { fontSize: 13, lineHeight: 19, fontWeight: "700" },
  choice: {
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
  },
  selectedChoice: { borderColor: theme.colors.focus, backgroundColor: theme.colors.infoSoft },
});
