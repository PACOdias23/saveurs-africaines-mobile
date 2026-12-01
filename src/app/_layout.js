import { Pressable, StyleSheet, Text } from "react-native";
import { Stack, router } from "expo-router";
import { CartProvider, useCart } from "../context/CartContext";
import { COLORS, SPACING } from "../theme";

function AppStack() {
  const { count } = useCart();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.terracotta },
        headerTintColor: COLORS.white,
        headerTitleStyle: { color: COLORS.white },
        headerRight: () => (
          <Pressable
            onPress={() => router.push("/cart")}
            style={styles.cartButton}
            accessibilityRole="button"
            accessibilityLabel={`Ouvrir le panier, ${count} article(s)`}
          >
            <Text style={styles.cartText}>🛒 {count}</Text>
          </Pressable>
        ),
      }}
    >
      <Stack.Screen
        name="index"
        options={{ title: "Les Délices africains" }}
      />
      <Stack.Screen
        name="country/[name]"
        options={{ title: "Plats du pays" }}
      />
      <Stack.Screen name="dish/[id]" options={{ title: "Fiche d'un plat" }} />
      <Stack.Screen name="cart" options={{ title: "Panier" }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <CartProvider>
      <AppStack />
    </CartProvider>
  );
}

const styles = StyleSheet.create({
  cartButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.sm,
  },
  cartText: { color: COLORS.white, fontSize: 16, fontWeight: "bold" },
});
