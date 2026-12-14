import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { COLORS, SPACING } from "../theme";
import { formatPrice } from "../utils/format";

export default function CartItem({ item, onIncrease, onDecrease, onRemove }) {
  return (
    <View style={styles.row}>
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={styles.placeholderText}>🍽️</Text>
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.detail}>
          {formatPrice(item.price)} × {item.quantity}
        </Text>

        <View style={styles.actions}>
          <Pressable style={styles.qtyButton} onPress={onDecrease}>
            <Text style={styles.qtyButtonText}>−</Text>
          </Pressable>
          <Text style={styles.qty}>{item.quantity}</Text>
          <Pressable style={styles.qtyButton} onPress={onIncrease}>
            <Text style={styles.qtyButtonText}>+</Text>
          </Pressable>
          <Pressable onPress={onRemove}>
            <Text style={styles.remove}>Supprimer</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.subtotal}>
        {formatPrice(item.price * item.quantity)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gold,
  },
  image: { width: 64, height: 64, borderRadius: 8, marginRight: SPACING.sm },
  placeholder: {
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: { fontSize: 28 },
  info: { flex: 1 },
  name: { color: COLORS.brown, fontSize: 18, fontWeight: "bold" },
  detail: { color: COLORS.lightBrown, fontSize: 14 },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SPACING.sm,
  },
  qtyButton: {
    backgroundColor: COLORS.gold,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyButtonText: { color: COLORS.brown, fontSize: 20, fontWeight: "bold" },
  qty: { color: COLORS.brown, fontSize: 16, marginHorizontal: SPACING.sm },
  remove: {
    color: COLORS.terracotta,
    marginLeft: SPACING.md,
    textDecorationLine: "underline",
  },
  subtotal: {
    color: COLORS.terracotta,
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: SPACING.sm,
  },
});