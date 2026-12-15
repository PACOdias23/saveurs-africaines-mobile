import {
  ActivityIndicator,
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

export default function FavoritesScreen() {
  const {
    favorites,
    favoritesLoaded,
    favoritesError,
    toggleFavorite,
  } = useCart();

  const renderFavorite = ({ item }) => {
    const imageSource =
      typeof item.image === "string" ? { uri: item.image } : item.image;

    return (
      <View style={styles.card}>
        <Pressable
          style={styles.favorite}
          onPress={() => router.push(`/dish/${item.id}`)}
          accessibilityRole="button"
          accessibilityLabel={`Ouvrir ${item.name}`}
        >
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
            <Text style={styles.origin} numberOfLines={1}>
              {item.origin}
            </Text>
            <Text style={styles.price}>{item.price} €</Text>
          </View>
        </Pressable>
        <Pressable
          style={styles.removeButton}
          onPress={() => toggleFavorite(item)}
          accessibilityRole="button"
          accessibilityLabel={`Retirer ${item.name} des favoris`}
        >
          <Text style={styles.removeText}>♥</Text>
        </Pressable>
      </View>
    );
  };

  let emptyContent;
  if (!favoritesLoaded) {
    emptyContent = (
      <View style={styles.emptyState}>
        <ActivityIndicator
          size="large"
          color={COLORS.terracotta}
          accessibilityLabel="Chargement des favoris"
        />
      </View>
    );
  } else {
    emptyContent = (
      <View style={styles.emptyState}>
        <Text style={styles.emptyIcon}>♡</Text>
        <Text style={styles.emptyTitle}>Pas encore de favoris</Text>
        <Text style={styles.emptyText}>
          Ajoutez un plat à vos favoris depuis sa fiche pour le retrouver ici.
        </Text>
        {favoritesError ? (
          <Text style={styles.errorText}>{favoritesError}</Text>
        ) : null}
        <Pressable
          style={styles.exploreButton}
          onPress={() => router.replace("/")}
          accessibilityRole="button"
        >
          <Text style={styles.exploreButtonText}>Explorer les plats</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Mes favoris" }} />
      <FlatList
        data={favorites}
        renderItem={renderFavorite}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Mes favoris</Text>
            <Text style={styles.subtitle}>
              Vos plats préférés, toujours à portée de main.
            </Text>
            {!!favoritesError && favorites.length > 0 && (
              <Text style={styles.errorText}>{favoritesError}</Text>
            )}
          </View>
        }
        ListEmptyComponent={emptyContent}
      />
      <BottomNavigation active="favorites" />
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
    minHeight: 92,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    padding: SPACING.sm,
    borderRadius: 16,
    backgroundColor: COLORS.white,
  },
  favorite: {
    flex: 1,
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  image: { width: 72, height: 72, borderRadius: 12 },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.gold,
  },
  placeholderText: { color: COLORS.brown, fontSize: 25, fontWeight: "bold" },
  info: { flex: 1, gap: SPACING.xs },
  name: { color: COLORS.brown, fontSize: 16, fontWeight: "bold" },
  origin: { color: COLORS.lightBrown, fontSize: 13 },
  price: { color: COLORS.terracotta, fontSize: 15, fontWeight: "bold" },
  removeButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: COLORS.cream,
  },
  removeText: { color: COLORS.terracotta, fontSize: 20 },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.md,
    padding: SPACING.lg,
  },
  emptyIcon: { color: COLORS.gold, fontSize: 44 },
  emptyTitle: { color: COLORS.brown, fontSize: 19, fontWeight: "bold" },
  emptyText: { color: COLORS.lightBrown, fontSize: 14, textAlign: "center" },
  errorText: { color: COLORS.terracotta, fontSize: 13, textAlign: "center" },
  exploreButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
    borderRadius: 22,
    backgroundColor: COLORS.terracotta,
  },
  exploreButtonText: { color: COLORS.white, fontWeight: "bold" },
});
