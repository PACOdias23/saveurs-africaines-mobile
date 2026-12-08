import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { AFRICAN_COUNTRIES, getMealsByCountry } from "../../api/meals";
import { SPECIALITES } from "../../data/specialites";
import { getPrice } from "../../utils/price";
import { COLORS, SPACING } from "../../theme";

export default function CountryScreen() {
  const params = useLocalSearchParams();
  const name = typeof params.name === "string" ? params.name : "";
  const country = AFRICAN_COUNTRIES.find((item) => item.name === name);
  const label = country?.label ?? "Pays inconnu";

  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDishes = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      if (!country) {
        throw new Error("Pays non pris en charge.");
      }

      if (name === "Senegalese") {
        setDishes(SPECIALITES);
      } else {
        const meals = await getMealsByCountry(name);
        setDishes(
          meals.map((meal) => ({
            id: meal.idMeal,
            name: meal.strMeal,
            image: meal.strMealThumb,
            price: getPrice(meal.idMeal),
            description: label,
          }))
        );
      }
    } catch {
      setError("Impossible de charger les plats.");
    } finally {
      setLoading(false);
    }
  }, [country, label, name]);

  useEffect(() => {
    loadDishes();
  }, [loadDishes]);

  const openDish = (id) => router.push(`/dish/${id}`);
  const countLabel = `${dishes.length} ${
    dishes.length === 1 ? "plat" : "plats"
  } à la carte`;

  let content;
  if (loading) {
    content = (
      <ActivityIndicator
        size="large"
        color={COLORS.terracotta}
        style={styles.center}
        accessibilityLabel="Chargement des plats"
      />
    );
  } else if (error) {
    content = (
      <View style={styles.center}>
        <Text style={styles.message}>{error}</Text>
        <Pressable
          style={styles.retry}
          onPress={loadDishes}
          accessibilityRole="button"
        >
          <Text style={styles.retryText}>Réessayer</Text>
        </Pressable>
      </View>
    );
  } else if (dishes.length === 0) {
    content = (
      <View style={styles.center}>
        <Text style={styles.count}>{countLabel}</Text>
        <Text style={styles.message}>Aucun plat trouvé pour ce pays.</Text>
      </View>
    );
  } else {
    content = (
      <FlatList
        data={dishes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        ListHeaderComponent={<Text style={styles.count}>{countLabel}</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Pressable
              style={styles.dish}
              onPress={() => openDish(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`Voir ${item.name}`}
            >
              {item.image ? (
                <Image
                  source={
                    typeof item.image === "string"
                      ? { uri: item.image }
                      : item.image
                  }
                  style={styles.photo}
                />
              ) : (
                <View style={[styles.photo, styles.noPhoto]}>
                  <Text style={styles.noPhotoText}>P</Text>
                </View>
              )}
              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                {!!item.description && (
                  <Text style={styles.description}>{item.description}</Text>
                )}
                <Text style={styles.price}>{item.price} €</Text>
              </View>
            </Pressable>
            <Pressable
              style={styles.plus}
              onPress={() => openDish(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`Ouvrir la fiche de ${item.name}`}
            >
              <Text style={styles.plusText}>+</Text>
            </Pressable>
          </View>
        )}
      />
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: label }} />
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.lg,
  },
  message: {
    color: COLORS.brown,
    fontSize: 16,
    textAlign: "center",
  },
  retry: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: 22,
    backgroundColor: COLORS.terracotta,
  },
  retryText: { color: COLORS.white, fontWeight: "bold" },
  count: { color: COLORS.lightBrown, fontSize: 14, paddingBottom: SPACING.xs },
  list: { gap: SPACING.sm, padding: SPACING.md },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    padding: SPACING.sm,
    borderRadius: 14,
    backgroundColor: COLORS.white,
  },
  dish: {
    flex: 1,
    minHeight: 90,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  photo: { width: 84, height: 84, borderRadius: 10 },
  noPhoto: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.gold,
  },
  noPhotoText: { color: COLORS.brown, fontSize: 28, fontWeight: "bold" },
  info: { flex: 1, gap: SPACING.xs },
  name: { color: COLORS.brown, fontSize: 17, fontWeight: "bold" },
  description: { color: COLORS.lightBrown, fontSize: 13 },
  price: { color: COLORS.terracotta, fontSize: 16, fontWeight: "bold" },
  plus: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: COLORS.terracotta,
  },
  plusText: { color: COLORS.white, fontSize: 24 },
});
