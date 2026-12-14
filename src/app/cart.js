// Écran 4 — Panier et commande
import { useState } from "react";
import { Text, View, StyleSheet, Pressable, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS, SPACING } from "../theme";
import { useCart } from "../context/CartContext";
import CartItem from "../components/CartItem";
import { formatPrice } from "../utils/format";

export default function CartScreen() {
  const {
    items,
    count,
    total,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  } = useCart();
  const insets = useSafeAreaInsets();

  // null = pas de commande ; sinon, le montant de la commande validée
  const [orderTotal, setOrderTotal] = useState(null);

  const handleOrder = () => {
    setOrderTotal(total); // on garde le montant AVANT de vider le panier
    clearCart();
  };

  // BOUTON DE TEST : à supprimer quand le bouton de Lamine sera fusionné
  const testButton = (
    <Pressable
      style={styles.testButton}
      onPress={() => addToCart({ id: "42", name: "Riz", price: 30 }, 1)}
    >
      <Text style={styles.testButtonText}>[TEST] Ajouter un plat</Text>
    </Pressable>
  );

  // Cas 1 : commande validée
  if (orderTotal !== null) {
    return (
      <View style={styles.centered}>
        <Text style={styles.title}>Commande confirmée !</Text>
        <Text style={styles.message}>
          Merci pour votre commande de {formatPrice(orderTotal)}.
        </Text>
        <Pressable style={styles.mainButton} onPress={() => setOrderTotal(null)}>
          <Text style={styles.mainButtonText}>Nouvelle commande</Text>
        </Pressable>
        {testButton}
      </View>
    );
  }

  // Cas 2 : panier vide
  if (items.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.title}>Votre panier est vide</Text>
        <Text style={styles.message}>Ajoutez des plats depuis la carte.</Text>
        {testButton}
      </View>
    );
  }

  // Cas 3 : panier rempli
  return (
    <View style={styles.screen}>
      <Text style={styles.header}>Articles : {count}</Text>

      <FlatList
        style={styles.list}
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CartItem
            item={item}
            onIncrease={() => updateQuantity(item.id, item.quantity + 1)}
            onDecrease={() => updateQuantity(item.id, item.quantity - 1)}
            onRemove={() => removeFromCart(item.id)}
          />
        )}
      />

      {testButton}

      <View style={[styles.footer, { paddingBottom: insets.bottom + SPACING.md }]}>
        <Text style={styles.total}>Total : {formatPrice(total)}</Text>
        <Pressable style={styles.mainButton} onPress={handleOrder}>
          <Text style={styles.mainButtonText}>Commander</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.cream,
    padding: SPACING.md,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.md,
    backgroundColor: COLORS.cream,
  },
  title: { color: COLORS.brown, fontSize: 22, fontWeight: "bold" },
  message: {
    color: COLORS.lightBrown,
    fontSize: 16,
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
    textAlign: "center",
  },
  header: {
    color: COLORS.brown,
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: SPACING.sm,
  },
  list: { flex: 1 },
  footer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.lightBrown,
    paddingTop: SPACING.md,
  },
  total: {
    color: COLORS.brown,
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "right",
    marginBottom: SPACING.sm,
  },
  mainButton: {
    backgroundColor: COLORS.terracotta,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: 8,
    alignItems: "center",
  },
  mainButtonText: { color: COLORS.white, fontSize: 18, fontWeight: "bold" },
  testButton: { padding: SPACING.sm, alignItems: "center" },
  testButtonText: { color: COLORS.lightBrown, fontStyle: "italic" },
});