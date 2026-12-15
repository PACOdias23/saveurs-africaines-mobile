import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Stack, router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { AFRICAN_COUNTRIES, getRandomMeal } from "../api/meals";
import BottomNavigation from "../components/BottomNavigation";
import { useCart } from "../context/CartContext";
import { SPECIALITES } from "../data/specialites";
import { COLORS, SPACING } from "../theme";

const COUNTRY_FLAGS = {
  Algerian: "🇩🇿",
  Egyptian: "🇪🇬",
  Kenyan: "🇰🇪",
  Moroccan: "🇲🇦",
  Nigerian: "🇳🇬",
  Senegalese: "🇸🇳",
  Tunisian: "🇹🇳",
};

const COUNTRY_EXPLORATION_ORDER = [
  "Moroccan",
  "Algerian",
  "Senegalese",
  "Egyptian",
  "Nigerian",
  "Kenyan",
  "Tunisian",
];
const COUNTRIES_TO_EXPLORE = [...AFRICAN_COUNTRIES].sort(
  (first, second) =>
    COUNTRY_EXPLORATION_ORDER.indexOf(first.name) -
    COUNTRY_EXPLORATION_ORDER.indexOf(second.name)
);

export default function HomeScreen() {
  const { count } = useCart();
  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const openSearch = () => {
    const query = searchText.trim();
    router.push(query ? { pathname: "/search", params: { query } } : "/search");
  };

  const surpriseMe = async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const meal = await getRandomMeal();
      router.push(`/dish/${meal.idMeal}`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible de trouver une suggestion pour le moment."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brandRow}>
          <Image
            source={require("../../assets/images/th.jpg")}
            style={styles.logo}
            accessibilityLabel="Thiéboudiène, spécialité sénégalaise"
          />
          <View style={styles.brandCopy}>
            <Text style={styles.brandTitle}>Les Délices Africains</Text>
            <Text style={styles.brandSubtitle}>
              Voyagez en Afrique depuis votre table
            </Text>
          </View>
          <Pressable
            style={styles.cartButton}
            onPress={() => router.push("/cart")}
            accessibilityRole="button"
            accessibilityLabel={`Ouvrir le panier, ${count} article(s)`}
          >
            <Text style={styles.cartIcon}>🛍️</Text>
            {count > 0 && (
              <View style={styles.cartCount}>
                <Text style={styles.cartCountText}>{count}</Text>
              </View>
            )}
          </Pressable>
        </View>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={openSearch}
            placeholder="Un pays ou un plat (Maroc, Yassa...)"
            placeholderTextColor={COLORS.lightBrown}
            returnKeyType="search"
            accessibilityLabel="Rechercher un plat ou un pays"
            style={styles.searchInput}
          />
          <Pressable
            onPress={openSearch}
            accessibilityRole="button"
            accessibilityLabel="Lancer la recherche"
            style={styles.searchSubmit}
          >
            <Text style={styles.searchSubmitText}>→</Text>
          </Pressable>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.surpriseButton,
            pressed && styles.surprisePressed,
            isLoading && styles.surpriseDisabled,
          ]}
          onPress={surpriseMe}
          disabled={isLoading}
          accessibilityRole="button"
          accessibilityLabel="Découvrir un plat au hasard"
        >
          {isLoading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.surpriseIcon}>⤨</Text>
          )}
          <Text style={styles.surpriseText}>
            {isLoading ? "Recherche d’un plat…" : "Laissez-vous tenter"}
          </Text>
        </Pressable>
        {!!errorMessage && (
          <Text style={styles.errorMessage}>{errorMessage}</Text>
        )}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Recommandations</Text>
            <Text style={styles.sectionSubtitle}>
              Nos spécialités à découvrir
            </Text>
          </View>
          <Text style={styles.sectionCount}>{SPECIALITES.length} plats</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {SPECIALITES.map((dish) => (
            <Pressable
              key={dish.id}
              style={({ pressed }) => [
                styles.recommendationCard,
                pressed && styles.cardPressed,
              ]}
              onPress={() => router.push(`/dish/${dish.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`Découvrir ${dish.name}, ${dish.price} euros`}
            >
              <View>
                <Image
                  source={dish.image}
                  style={styles.recommendationImage}
                  resizeMode="cover"
                  accessibilityLabel={`Photo de ${dish.name}`}
                />
                <View style={styles.priceBadge}>
                  <Text style={styles.priceBadgeText}>Dès {dish.price} €</Text>
                </View>
                <View style={styles.originBadge}>
                  <Text style={styles.originBadgeText}>Sénégal</Text>
                </View>
              </View>
              <View style={styles.recommendationCopy}>
                <Text style={styles.recommendationName} numberOfLines={1}>
                  {dish.name}
                </Text>
                <Text style={styles.recommendationDescription} numberOfLines={1}>
                  {dish.description}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        <View style={[styles.sectionHeader, styles.countryHeader]}>
          <View>
            <Text style={styles.sectionTitle}>Explorer par pays</Text>
            <Text style={styles.sectionSubtitle}>
              Choisissez une destination gourmande
            </Text>
          </View>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {COUNTRIES_TO_EXPLORE.map((country) => (
            <Pressable
              key={country.name}
              style={({ pressed }) => [
                styles.countryCard,
                pressed && styles.cardPressed,
              ]}
              onPress={() => router.push(`/country/${country.name}`)}
              accessibilityRole="button"
              accessibilityLabel={`Explorer les plats : ${country.label}`}
            >
              {country.name === "Senegalese" ? (
                <Image
                  source={SPECIALITES[0].image}
                  style={styles.countryArtwork}
                  resizeMode="cover"
                  accessibilityLabel="Thiéboudiène sénégalais"
                />
              ) : (
                <View style={styles.countryArtworkPlaceholder}>
                  <Text style={styles.countryFlag}>
                    {COUNTRY_FLAGS[country.name]}
                  </Text>
                  <Text style={styles.countryArtworkCaption}>
                    Cuisine africaine
                  </Text>
                </View>
              )}
              <View style={styles.countryCopy}>
                <Text style={styles.countryName}>{country.label}</Text>
                <Text style={styles.countryHint}>Découvrir les plats</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </ScrollView>
      <BottomNavigation active="home" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  content: {
    gap: SPACING.md,
    padding: SPACING.md,
    paddingBottom: 120,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  logo: {
    width: 54,
    height: 54,
    borderWidth: 2,
    borderColor: COLORS.gold,
    borderRadius: 27,
  },
  brandCopy: { flex: 1, gap: 2 },
  brandTitle: { color: COLORS.brown, fontSize: 18, fontWeight: "bold" },
  brandSubtitle: { color: COLORS.lightBrown, fontSize: 12 },
  cartButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    backgroundColor: COLORS.white,
  },
  cartIcon: { fontSize: 20 },
  cartCount: {
    position: "absolute",
    top: 0,
    right: 0,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    borderRadius: 9,
    backgroundColor: COLORS.terracotta,
  },
  cartCountText: { color: COLORS.white, fontSize: 10, fontWeight: "bold" },
  searchBox: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    paddingLeft: SPACING.md,
    paddingRight: SPACING.xs,
    borderRadius: 25,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gold,
  },
  searchIcon: { color: COLORS.lightBrown, fontSize: 24, lineHeight: 28 },
  searchInput: { flex: 1, minHeight: 48, color: COLORS.brown, fontSize: 14 },
  searchSubmit: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19,
    backgroundColor: COLORS.cream,
  },
  searchSubmitText: { color: COLORS.terracotta, fontSize: 21, fontWeight: "bold" },
  surpriseButton: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
    borderRadius: 24,
    backgroundColor: COLORS.brown,
  },
  surprisePressed: { opacity: 0.85 },
  surpriseDisabled: { opacity: 0.72 },
  surpriseIcon: { color: COLORS.gold, fontSize: 19 },
  surpriseText: { color: COLORS.white, fontSize: 15, fontWeight: "bold" },
  errorMessage: { color: COLORS.terracotta, fontSize: 13 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: SPACING.xs,
  },
  sectionTitle: { color: COLORS.brown, fontSize: 20, fontWeight: "bold" },
  sectionSubtitle: { marginTop: 2, color: COLORS.lightBrown, fontSize: 12 },
  sectionCount: { color: COLORS.terracotta, fontSize: 12, fontWeight: "bold" },
  horizontalList: { gap: SPACING.sm, paddingRight: SPACING.md },
  recommendationCard: {
    width: 218,
    overflow: "hidden",
    borderRadius: 18,
    backgroundColor: COLORS.white,
  },
  cardPressed: { opacity: 0.84 },
  recommendationImage: {
    width: "100%",
    height: 138,
    backgroundColor: COLORS.gold,
  },
  priceBadge: {
    position: "absolute",
    left: SPACING.sm,
    bottom: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    backgroundColor: COLORS.cream,
  },
  priceBadgeText: { color: COLORS.brown, fontSize: 11, fontWeight: "bold" },
  originBadge: {
    position: "absolute",
    right: SPACING.sm,
    bottom: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    backgroundColor: COLORS.terracotta,
  },
  originBadgeText: { color: COLORS.white, fontSize: 11, fontWeight: "bold" },
  recommendationCopy: { gap: SPACING.xs, padding: SPACING.sm },
  recommendationName: { color: COLORS.brown, fontSize: 15, fontWeight: "bold" },
  recommendationDescription: { color: COLORS.lightBrown, fontSize: 12 },
  countryHeader: { marginTop: SPACING.xs },
  countryCard: {
    width: 158,
    overflow: "hidden",
    borderRadius: 18,
    backgroundColor: COLORS.white,
  },
  countryArtwork: {
    width: "100%",
    height: 104,
    backgroundColor: COLORS.gold,
  },
  countryArtworkPlaceholder: {
    height: 104,
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.xs,
    backgroundColor: COLORS.gold,
  },
  countryFlag: { fontSize: 38 },
  countryArtworkCaption: {
    color: COLORS.brown,
    fontSize: 11,
    fontWeight: "600",
  },
  countryCopy: { gap: 2, padding: SPACING.sm },
  countryName: { color: COLORS.brown, fontSize: 15, fontWeight: "bold" },
  countryHint: { color: COLORS.lightBrown, fontSize: 11 },
});
