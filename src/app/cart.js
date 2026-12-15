import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, router } from "expo-router";
import BottomNavigation from "../components/BottomNavigation";
import { useCart } from "../context/CartContext";
import { COLORS, SPACING } from "../theme";

export default function CartScreen() {
  const { items, removeFromCart, updateQuantity, total } = useCart();

  const renderItem = ({ item }) => {
    const imageSource =
      typeof item.image === "string" ? { uri: item.image } : item.image;

    return (
      <View style={styles.card}>
        {item.image ? (
          <Image
            source={imageSource}
            style={styles.image}
            resizeMode="cover"
            accessibilityLabel={`Photo du plat ${item.name}`}
          />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]}>
            <Text style={styles.placeholderText}>P</Text>
          </View>
        )}
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.unitPrice}>{item.price} € / plat</Text>
          <View style={styles.quantityRow}>
            <Pressable
              style={styles.quantityButton}
              onPress={() => updateQuantity(item.id, item.quantity - 1)}
              accessibilityRole="button"
              accessibilityLabel={`Diminuer la quantité de ${item.name}`}
            >
              <Text style={styles.quantityButtonText}>−</Text>
            </Pressable>
            <Text style={styles.quantity}>{item.quantity}</Text>
            <Pressable
              style={styles.quantityButton}
              onPress={() => updateQuantity(item.id, item.quantity + 1)}
              accessibilityRole="button"
              accessibilityLabel={`Augmenter la quantité de ${item.name}`}
            >
              <Text style={styles.quantityButtonText}>+</Text>
            </Pressable>
            <Text style={styles.lineTotal}>
              {item.price * item.quantity} €
            </Text>
          </View>
        </View>
        <Pressable
          style={styles.removeButton}
          onPress={() => removeFromCart(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Supprimer ${item.name} du panier`}
        >
          <Text style={styles.removeText}>×</Text>
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Mon panier" }} />
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Mon panier</Text>
            <Text style={styles.subtitle}>
              {items.length
                ? `${items.length} ${
                    items.length === 1 ? "plat sélectionné" : "plats sélectionnés"
                  }`
                : "Votre panier est encore vide."}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🛒</Text>
            <Text style={styles.emptyText}>
              Découvrez nos plats et ajoutez vos préférés au panier.
            </Text>
            <Pressable
              style={styles.exploreButton}
              onPress={() => router.replace("/")}
              accessibilityRole="button"
            >
              <Text style={styles.exploreButtonText}>Explorer les plats</Text>
            </Pressable>
          </View>
        }
        ListFooterComponent={
          items.length > 0 ? (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{total} €</Text>
            </View>
          ) : null
        }
      />
      <BottomNavigation active="cart" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  list: { flexGrow: 1, gap: SPACING.sm, padding: SPACING.md, paddingBottom: 112 },
  header: { gap: SPACING.xs, paddingBottom: SPACING.sm },
  title: { color: COLORS.brown, fontSize: 22, fontWeight: "bold" },
  subtitle: { color: COLORS.lightBrown, fontSize: 14 },
  card: {
    minHeight: 104,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    padding: SPACING.sm,
    borderRadius: 16,
    backgroundColor: COLORS.white,
  },
  image: { width: 76, height: 76, borderRadius: 12 },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.gold,
  },
  placeholderText: { color: COLORS.brown, fontSize: 25, fontWeight: "bold" },
  info: { flex: 1, gap: SPACING.xs },
  name: { color: COLORS.brown, fontSize: 16, fontWeight: "bold" },
  unitPrice: { color: COLORS.lightBrown, fontSize: 12 },
  quantityRow: { flexDirection: "row", alignItems: "center", gap: SPACING.xs },
  quantityButton: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
    backgroundColor: COLORS.cream,
  },
  quantityButtonText: { color: COLORS.terracotta, fontSize: 18, fontWeight: "bold" },
  quantity: { minWidth: 18, color: COLORS.brown, textAlign: "center" },
  lineTotal: {
    marginLeft: "auto",
    color: COLORS.terracotta,
    fontSize: 14,
    fontWeight: "bold",
  },
  removeButton: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 17,
    backgroundColor: COLORS.cream,
  },
  removeText: { color: COLORS.lightBrown, fontSize: 22 },
  emptyState: {
    alignItems: "center",
    gap: SPACING.md,
    padding: SPACING.lg,
  },
  emptyIcon: { fontSize: 34 },
  emptyText: { color: COLORS.lightBrown, fontSize: 14, textAlign: "center" },
  exploreButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
    borderRadius: 22,
    backgroundColor: COLORS.terracotta,
  },
  exploreButtonText: { color: COLORS.white, fontWeight: "bold" },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: SPACING.md,
    padding: SPACING.md,
    borderRadius: 14,
    backgroundColor: COLORS.white,
  },
  totalLabel: { color: COLORS.brown, fontSize: 16, fontWeight: "bold" },
  totalValue: { color: COLORS.terracotta, fontSize: 16, fontWeight: "bold" },
});
