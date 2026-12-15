import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { getIngredients, getMeal } from "../../api/meals";
import { SPECIALITES } from "../../data/specialites";
import { useCart } from "../../context/CartContext";
import { getPrice } from "../../utils/price";
import { COLORS, SPACING } from "../../theme";

async function fetchDish(id) {
  if (!id) {
    throw new Error("Identifiant de plat invalide.");
  }

  const localDish = SPECIALITES.find((dish) => String(dish.id) === id);
  if (localDish) {
    return { ...localDish, origin: "Sénégal" };
  }

  const meal = await getMeal(id);
  if (!meal) {
    return null;
  }

  return {
    id: meal.idMeal,
    name: meal.strMeal,
    image: meal.strMealThumb,
    description: meal.strInstructions ?? "",
    origin: meal.strArea || "Origine non précisée",
    category: meal.strCategory ?? "",
    ingredients: getIngredients(meal),
    price: getPrice(meal.idMeal),
  };
}

export default function DishScreen() {
  const params = useLocalSearchParams();
  const id = typeof params.id === "string" ? params.id : "";
  const {
    addToCart,
    toggleFavorite,
    isFavorite,
    favoritesLoaded,
    favoritesError,
  } = useCart();
  const [dish, setDish] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [favoriteErrorMessage, setFavoriteErrorMessage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    let isActive = true;

    fetchDish(id)
      .then((result) => {
        if (isActive) {
          setDish(result);
          setErrorMessage(result ? "" : "Ce plat est introuvable.");
        }
      })
      .catch((error) => {
        if (isActive) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Impossible de charger la fiche du plat."
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [id]);

  const retryLoading = async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const result = await fetchDish(id);
      setDish(result);
      if (!result) {
        setErrorMessage("Ce plat est introuvable.");
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible de charger la fiche du plat."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const changeQuantity = (amount) => {
    setQuantity((current) => Math.max(1, current + amount));
    setAddedToCart(false);
  };

  const handleAddToCart = () => {
    try {
      addToCart(dish, quantity);
      setAddedToCart(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible d'ajouter ce plat au panier."
      );
    }
  };

  const handleToggleFavorite = () => {
    try {
      toggleFavorite(dish);
      setFavoriteErrorMessage("");
    } catch (error) {
      setFavoriteErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible de modifier les favoris."
      );
    }
  };

  let content;
  if (isLoading) {
    content = (
      <View style={styles.state}>
        <ActivityIndicator
          size="large"
          color={COLORS.terracotta}
          accessibilityLabel="Chargement de la fiche du plat"
        />
        <Text style={styles.stateText}>Chargement du plat…</Text>
      </View>
    );
  } else if (errorMessage || !dish) {
    content = (
      <View style={styles.state}>
        <Text style={styles.stateTitle}>Oups !</Text>
        <Text style={styles.stateText}>
          {errorMessage || "Ce plat est introuvable."}
        </Text>
        <Pressable
          style={styles.retryButton}
          onPress={retryLoading}
          accessibilityRole="button"
        >
          <Text style={styles.retryText}>Réessayer</Text>
        </Pressable>
      </View>
    );
  } else {
    const imageSource =
      typeof dish.image === "string" ? { uri: dish.image } : dish.image;

    content = (
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {dish.image ? (
          <Image
            source={imageSource}
            style={styles.image}
            resizeMode="cover"
            accessibilityLabel={`Photo du plat ${dish.name}`}
          />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]}>
            <Text style={styles.placeholderText}>P</Text>
          </View>
        )}

        <View style={styles.details}>
          <View style={styles.titleRow}>
            <Text style={styles.name}>{dish.name}</Text>
            <Text style={styles.price}>{dish.price} €</Text>
            <Pressable
              style={styles.favoriteButton}
              onPress={handleToggleFavorite}
              disabled={!favoritesLoaded}
              accessibilityRole="button"
              accessibilityLabel={
                isFavorite(dish.id)
                  ? `Retirer ${dish.name} des favoris`
                  : `Ajouter ${dish.name} aux favoris`
              }
              accessibilityState={{ selected: isFavorite(dish.id) }}
            >
              <Text
                style={[
                  styles.favoriteIcon,
                  isFavorite(dish.id) && styles.favoriteIconSelected,
                ]}
              >
                {isFavorite(dish.id) ? "♥" : "♡"}
              </Text>
            </Pressable>
          </View>
          {!!(favoriteErrorMessage || favoritesError) && (
            <Text style={styles.favoriteError}>
              {favoriteErrorMessage || favoritesError}
            </Text>
          )}

          {!!dish.description && (
            <Text style={styles.description} numberOfLines={3}>
              {dish.description}
            </Text>
          )}

          <View style={styles.tags}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>Origine : {dish.origin}</Text>
            </View>
            {!!dish.category && (
              <View style={styles.tag}>
                <Text style={styles.tagText}>{dish.category}</Text>
              </View>
            )}
          </View>

          <Text style={styles.sectionTitle}>Ingrédients</Text>
          {dish.ingredients?.length ? (
            dish.ingredients.map((ingredient, index) => (
              <View
                key={`${ingredient.name}-${index}`}
                style={styles.ingredient}
              >
                <Text style={styles.ingredientName}>{ingredient.name}</Text>
                <View style={styles.ingredientLine} />
                {!!ingredient.measure && (
                  <Text style={styles.ingredientMeasure}>
                    {ingredient.measure}
                  </Text>
                )}
              </View>
            ))
          ) : (
            <Text style={styles.emptyIngredients}>
              Les ingrédients ne sont pas renseignés.
            </Text>
          )}
        </View>

        <View style={styles.purchase}>
          <View style={styles.quantityControl}>
            <Pressable
              style={styles.quantityButton}
              onPress={() => changeQuantity(-1)}
              disabled={quantity <= 1}
              accessibilityRole="button"
              accessibilityLabel="Diminuer la quantité"
            >
              <Text
                style={[
                  styles.quantityButtonText,
                  quantity <= 1 && styles.quantityButtonDisabled,
                ]}
              >
                −
              </Text>
            </Pressable>
            <Text style={styles.quantity} accessibilityLiveRegion="polite">
              {quantity}
            </Text>
            <Pressable
              style={styles.quantityButton}
              onPress={() => changeQuantity(1)}
              accessibilityRole="button"
              accessibilityLabel="Augmenter la quantité"
            >
              <Text style={styles.quantityButtonText}>+</Text>
            </Pressable>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.addButton,
              pressed && styles.addButtonPressed,
            ]}
            onPress={handleAddToCart}
            accessibilityRole="button"
            accessibilityLabel={`Ajouter ${quantity} ${dish.name} au panier`}
          >
            <Text style={styles.addButtonText}>
              {addedToCart ? "Ajouté au panier" : "Ajouter au panier"}
            </Text>
            <Text style={styles.addButtonPrice}>
              {(dish.price * quantity).toFixed(0)} €
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Fiche d'un plat" }} />
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  content: {
    gap: SPACING.md,
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  image: {
    width: "100%",
    height: 230,
    borderRadius: 18,
    backgroundColor: COLORS.gold,
  },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: { color: COLORS.brown, fontSize: 64, fontWeight: "bold" },
  details: {
    gap: SPACING.md,
    padding: SPACING.md,
    borderRadius: 18,
    backgroundColor: COLORS.white,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  name: {
    flex: 1,
    color: COLORS.brown,
    fontSize: 23,
    fontWeight: "bold",
  },
  price: { color: COLORS.terracotta, fontSize: 20, fontWeight: "bold" },
  favoriteButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 21,
    backgroundColor: COLORS.cream,
  },
  favoriteIcon: { color: COLORS.terracotta, fontSize: 24 },
  favoriteIconSelected: { color: COLORS.terracotta, fontWeight: "bold" },
  favoriteError: { color: COLORS.terracotta, fontSize: 13 },
  description: { color: COLORS.lightBrown, fontSize: 14, lineHeight: 20 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.sm },
  tag: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.gold,
    borderRadius: 12,
    backgroundColor: COLORS.cream,
  },
  tagText: { color: COLORS.brown, fontSize: 13, fontWeight: "600" },
  sectionTitle: {
    color: COLORS.brown,
    fontSize: 18,
    fontWeight: "bold",
  },
  ingredient: { flexDirection: "row", alignItems: "center", gap: SPACING.sm },
  ingredientName: { color: COLORS.lightBrown, fontSize: 15 },
  ingredientLine: {
    flex: 1,
    height: 1,
    borderBottomWidth: 1,
    borderStyle: "dotted",
    borderColor: COLORS.gold,
  },
  ingredientMeasure: { color: COLORS.lightBrown, fontSize: 14 },
  emptyIngredients: { color: COLORS.lightBrown, fontSize: 14 },
  purchase: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  quantityControl: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.xs,
    borderRadius: 14,
    backgroundColor: COLORS.white,
  },
  quantityButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: COLORS.cream,
  },
  quantityButtonText: {
    color: COLORS.terracotta,
    fontSize: 22,
    fontWeight: "bold",
  },
  quantityButtonDisabled: { color: COLORS.lightBrown, opacity: 0.45 },
  quantity: {
    minWidth: 20,
    color: COLORS.brown,
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
  addButton: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: 14,
    backgroundColor: COLORS.gold,
  },
  addButtonPressed: { opacity: 0.82 },
  addButtonText: {
    flexShrink: 1,
    color: COLORS.brown,
    fontSize: 14,
    fontWeight: "bold",
  },
  addButtonPrice: { color: COLORS.brown, fontWeight: "bold" },
  state: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.md,
    padding: SPACING.lg,
  },
  stateTitle: { color: COLORS.brown, fontSize: 20, fontWeight: "bold" },
  stateText: { color: COLORS.lightBrown, fontSize: 15, textAlign: "center" },
  retryButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
    borderRadius: 14,
    backgroundColor: COLORS.terracotta,
  },
  retryText: { color: COLORS.white, fontWeight: "bold" },
});
