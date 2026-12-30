import React from "react";
import { StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Body, Title } from "../ui";
import { theme } from "../../design-system/tokens";

export function ProfileHero({
  title,
  email,
  children,
}: {
  title: string;
  email: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.hero}>
      <View style={styles.logoCircle}>
        <MaterialCommunityIcons
          name="truck-outline"
          size={28}
          color={theme.colors.primary}
          accessibilityElementsHidden
        />
      </View>
      <View style={styles.copy}>
        <Title style={styles.heroTitle}>{title}</Title>
        <Body style={styles.heroEmail}>{email}</Body>
        {children}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FFFFFF",
    borderWidth: 3,
    borderColor: theme.colors.pistachio,
    alignItems: "center",
    justifyContent: "center",
  },
  copy: { flex: 1, gap: 4 },
  heroTitle: {
    fontSize: 22,
    lineHeight: 28,
    color: theme.colors.onHeroDark,
  },
  heroEmail: {
    fontSize: 13,
    lineHeight: 18,
    color: "#B9DEFF",
  },
});
