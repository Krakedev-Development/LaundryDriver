import { theme } from "../design-system/tokens";
import { fonts } from "../design-system/fonts";
import { tactile } from "../design-system/interaction";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { driverTabs, type Tab } from "../navigation/primaryTabs";
import { colors, Icon, type IconName } from "./ui";

const selectedIcons: Partial<Record<Tab["route"], IconName>> = {
  DriverRoute: "navigate",
  DriverServices: "list",
  DriverHistory: "time",
  DriverProfile: "person",
};

export function NavigationBar({
  tabs,
  activeRoute,
  onSelect,
}: {
  tabs: Tab[];
  activeRoute: string;
  onSelect(route: Tab["route"]): void;
}) {
  return (
    <View accessibilityRole="tablist" style={styles.bar}>
      {tabs.map((tab) => {
        const selected = activeRoute === tab.route;
        const ink = selected ? colors.primary : colors.muted;
        return (
          <Pressable
            key={tab.route}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected }}
            aria-selected={selected}
            onPress={() => {
              tactile("selection");
              onSelect(tab.route);
            }}
            style={({ pressed }) => [
              styles.tab,
              { opacity: pressed ? theme.opacity.pressed : 1 },
            ]}
          >
            <View style={styles.iconSlot}>
              <Icon
                name={
                  selected ? (selectedIcons[tab.route] ?? tab.icon) : tab.icon
                }
                size={22}
                color={ink}
              />
            </View>
            <Text
              style={[
                styles.label,
                {
                  fontFamily: selected ? fonts.bodyBold : fonts.bodyMedium,
                  color: ink,
                },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    minHeight: theme.layout.tabBar,
  },
  tab: {
    flex: 1,
    minWidth: 0,
    minHeight: theme.layout.tabBar,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  iconSlot: { height: 24, alignItems: "center", justifyContent: "center" },
  label: {
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
    letterSpacing: 0.1,
  },
});

export function MainTabBar({ state, navigation }: BottomTabBarProps) {
  return (
    <SafeAreaView edges={["bottom"]} style={{ backgroundColor: colors.surface }}>
      <NavigationBar
        tabs={driverTabs}
        activeRoute={state.routes[state.index].name}
        onSelect={(name) => {
          const target = state.routes.find((route) => route.name === name);
          if (!target) return;
          const event = navigation.emit({
            type: "tabPress",
            target: target.key,
            canPreventDefault: true,
          });
          if (!event.defaultPrevented) navigation.navigate(name);
        }}
      />
    </SafeAreaView>
  );
}
