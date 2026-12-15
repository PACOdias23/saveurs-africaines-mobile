// Écran 4 — Panier et commande (paiement par carte avec Stripe, MODE TEST)
import { useState } from "react";
import {
  Text,
  View,
  StyleSheet,
  Pressable,
  FlatList,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StripeProvider, useStripe } from "@stripe/stripe-react-native";
import { COLORS, SPACING } from "../theme";
import { useCart } from "../context/CartContext";
import CartItem from "../components/CartItem";
import { formatPrice } from "../utils/format";

// Clé PUBLIQUE de test (commence par pk_test_) : elle peut être dans l'application.
// La clé SECRÈTE (sk_test_) ne doit JAMAIS être ici : elle reste sur le serveur.
const STRIPE_PUBLISHABLE_KEY = "pk_test_51UmWLRLsJkqM2zj9Xnm7b4WjgAlYTFiCtmbl2uOmDdBSWdlbMQ75bnv8k7xqtQ013dYaaffFzmd76qUe3dwHT90K00IfHXS8mm";

// Adresse du serveur de paiement = l'adresse IP de ton ordinateur sur le Wi-Fi
// (commande ipconfig, ligne "Adresse IPv4"). Elle peut changer d'un réseau à l'autre.
const API_URL = "http://192.168.1.98:3000";

// Le StripeProvider entoure seulement cet écran : je ne touche pas à _layout.js,
// qui appartient au reste du groupe.
export default function CartScreen() {
  return (
    <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
      <CartContent />
    </StripeProvider>
  );
}

function CartContent() {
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
  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  // null = pas de commande ; sinon, le montant de la commande validée
  const [orderTotal, setOrderTotal] = useState(null);
  // true pendant que le paiement est en cours (évite le double clic)
  const [loading, setLoading] = useState(false);

  const handlePay = async () => {
    setLoading(true);
    try {
      // 1. Le serveur crée le paiement chez Stripe et renvoie un "clientSecret"
      const response = await fetch(`${API_URL}/create-payment-intent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total }), // en euros
      });
      const data = await response.json();
      if (!response.ok || !data.clientSecret) {
        throw new Error(data.error || "Le serveur de paiement est indisponible.");
      }

      // 2. On prépare la fenêtre de paiement de Stripe (saisie de la carte)
      const init = await initPaymentSheet({
        merchantDisplayName: "Les Délices Africains",
        paymentIntentClientSecret: data.clientSecret,
      });
      if (init.error) {
        throw new Error(init.error.message);
      }

      // 3. On l'affiche. L'utilisateur saisit sa carte dans l'interface de Stripe.
      const { error } = await presentPaymentSheet();
      if (error) {
        if (error.code !== "Canceled") {
          Alert.alert("Paiement échoué", error.message);
        }
        return; // annulé ou refusé : le panier reste intact
      }

      // 4. Paiement réussi : on garde le montant AVANT de vider le panier
      setOrderTotal(total);
      clearCart();
    } catch (e) {
      Alert.alert("Erreur", e.message);
    } finally {
      setLoading(false);
    }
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
          Paiement de {formatPrice(orderTotal)} accepté. Merci pour votre commande !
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
        <Pressable
          style={[styles.mainButton, loading && styles.disabledButton]}
          onPress={handlePay}
          disabled={loading}
        >
          <Text style={styles.mainButtonText}>
            {loading ? "Paiement en cours..." : "Commander et payer par carte"}
          </Text>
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
  disabledButton: { opacity: 0.5 },
  testButton: { padding: SPACING.sm, alignItems: "center" },
  testButtonText: { color: COLORS.lightBrown, fontStyle: "italic" },
});