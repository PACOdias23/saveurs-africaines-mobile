import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS, SPACING } from "../theme";

const TABS = [
  { key: "home", label: "Accueil", icon: "⌂", route: "/" },
  { key: "search", label: "Chercher", icon: "⌕", route: "/search" },
  { key: "favorites", label: "Favoris", icon: "♡", route: "/favorites" },
  { key: "cart", label: "Panier", icon: "🛒", route: "/cart" },
];

export default function BottomNavigation({ active }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.position,
        { bottom: Math.max(insets.bottom, SPACING.sm) },
      ]}
    >
      <View style={styles.bar}>
        {TABS.map((tab) => {
          const isActive = tab.key === active;

          return (
            <Pressable
              key={tab.key}
              style={[styles.tab, isActive && styles.activeTab]}
              onPress={() => router.replace(tab.route)}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
            >
              <Text style={[styles.icon, isActive && styles.activeText]}>
                {tab.icon}
              </Text>
              <Text style={[styles.label, isActive && styles.activeText]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  position: {
    position: "absolute",
    left: SPACING.md,
    right: SPACING.md,
    zIndex: 10,
  },
  bar: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    padding: SPACING.xs,
    borderRadius: 28,
    backgroundColor: COLORS.white,
    shadowColor: COLORS.brown,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  tab: {
    flex: 1,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    borderRadius: 24,
  },
  activeTab: { backgroundColor: COLORS.cream },
  icon: { color: COLORS.lightBrown, fontSize: 20, lineHeight: 23 },
  label: { color: COLORS.lightBrown, fontSize: 10, fontWeight: "600" },
  activeText: { color: COLORS.terracotta, fontWeight: "bold" },
});
