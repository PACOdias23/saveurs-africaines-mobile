import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS, SPACING } from "../theme";

export default function DishCard({ dish, onPress }) {
  const name = dish.name ?? dish.strMeal;
  const image = dish.image ?? dish.strMealThumb;

  return (
    <Pressable
      style={styles.card}
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={name}
    >
      {image ? (
        <Image
          source={typeof image === "string" ? { uri: image } : image}
          style={styles.image}
        />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={styles.placeholderText}>P</Text>
        </View>
      )}
      <Text style={styles.name}>{name}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    padding: SPACING.sm,
    borderRadius: 12,
    backgroundColor: COLORS.white,
  },
  image: { width: 48, height: 48, borderRadius: 8 },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.gold,
  },
  placeholderText: { color: COLORS.brown, fontSize: 20, fontWeight: "bold" },
  name: { flex: 1, color: COLORS.brown, fontSize: 16, fontWeight: "bold" },
});
