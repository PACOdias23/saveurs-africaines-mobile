// Version de départ
// TODO : retester Gambie, Bénin, Cameroun et Mali si TheMealDB ajoute des plats.
import { useEffect, useState } from "react";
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
import { AFRICAN_COUNTRIES, getRandomMeal } from "../api/meals";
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

export default function HomeScreen() {
  const [featuredMeal, setFeaturedMeal] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    getRandomMeal()
      .then((meal) => {
        if (isActive) {
          setFeaturedMeal(meal);
        }
      })
      .catch((error) => {
        if (isActive) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Impossible de récupérer la suggestion du jour."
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
  }, []);

  const retryFeaturedMeal = async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      setFeaturedMeal(await getRandomMeal());
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible de récupérer la suggestion du jour."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const featuredMealOrigin =
    featuredMeal?.strArea || featuredMeal?.strCountry || "Origine non précisée";

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Les Délices de Mère Soukeye" }} />
      <FlatList
        data={AFRICAN_COUNTRIES}
        numColumns={2}
        keyExtractor={(country) => country.name}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        ListHeaderComponent={
          <View>
            <View style={styles.banner}>
              <Image
                source={require("../../assets/images/th.jpg")}
                style={styles.bannerImage}
                resizeMode="cover"
                accessibilityLabel="Thiéboudiène sénégalais, riz au poisson et légumes"
              />
              <View style={styles.bannerCaption}>
                <View style={styles.bannerTag}>
                  <Text style={styles.bannerTagText}>CUISINE AFRICAINE</Text>
                </View>
                <Text style={styles.bannerTitle}>Saveurs d’Afrique</Text>
                <Text style={styles.bannerText}>
                  Voyager en Afrique depuis votre table
                </Text>
              </View>
            </View>

            <View style={styles.featuredCard}>
              <View style={styles.featuredHeader}>
                <View>
                  <Text style={styles.sectionEyebrow}>À DÉCOUVRIR</Text>
                  <Text style={styles.sectionTitle}>Suggestion aléatoire</Text>
                </View>
                <View style={styles.sourceBadge}>
                  <Text style={styles.sourceBadgeText}>THEMEALDB</Text>
                </View>
              </View>
              {isLoading ? (
                <View style={styles.loadingContent}>
                  <ActivityIndicator
                    color={COLORS.terracotta}
                    accessibilityLabel="Chargement de la suggestion"
                  />
                  <Text style={styles.loadingText}>Recherche d’un plat…</Text>
                </View>
              ) : errorMessage ? (
                <View style={styles.errorContent}>
                  <Text style={styles.errorText}>{errorMessage}</Text>
                  <Pressable
                    style={styles.retryButton}
                    onPress={retryFeaturedMeal}
                    accessibilityRole="button"
                  >
                    <Text style={styles.retryText}>Réessayer</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.featuredMeal}>
                  <Image
                    source={{ uri: featuredMeal.strMealThumb }}
                    style={styles.featuredImage}
                    resizeMode="cover"
                    accessibilityLabel={`Photo du plat ${featuredMeal.strMeal}`}
                  />
                  <View style={styles.featuredInfo}>
                    <Text style={styles.featuredName}>
                      {featuredMeal.strMeal}
                    </Text>
                    <Text style={styles.featuredOrigin}>
                      Pays d’origine : {featuredMealOrigin}
                    </Text>
                  </View>
                </View>
              )}
            </View>

            <View style={styles.destinationHeader}>
              <Text style={styles.sectionEyebrow}>VOTRE PROCHAINE ÉTAPE</Text>
              <Text style={styles.destinationTitle}>Choisissez un pays</Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [
              styles.country,
              pressed && styles.countryPressed,
            ]}
            onPress={() => router.push(`/country/${item.name}`)}
            accessibilityRole="button"
            accessibilityLabel={`Découvrir les plats : ${item.label}`}
          >
            <Text style={styles.flag}>{COUNTRY_FLAGS[item.name]}</Text>
            <Text style={styles.countryName}>{item.label}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.md,
    backgroundColor: COLORS.cream,
  },
  banner: {
    overflow: "hidden",
    borderRadius: 20,
    backgroundColor: COLORS.terracotta,
  },
  bannerImage: {
    width: "100%",
    height: 145,
  },
  bannerCaption: {
    padding: SPACING.md,
  },
  bannerTag: {
    alignSelf: "flex-start",
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    backgroundColor: COLORS.gold,
  },
  bannerTagText: {
    color: COLORS.brown,
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 0.8,
  },
  bannerTitle: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: "bold",
  },
  bannerText: {
    marginTop: SPACING.xs,
    color: COLORS.white,
    fontSize: 14,
  },
  featuredCard: {
    marginTop: SPACING.md,
    padding: SPACING.md,
    borderRadius: 18,
    backgroundColor: COLORS.white,
  },
  featuredHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  sectionEyebrow: {
    color: COLORS.terracotta,
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  sectionTitle: {
    marginTop: SPACING.xs,
    color: COLORS.brown,
    fontSize: 18,
    fontWeight: "bold",
  },
  sourceBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 10,
    backgroundColor: COLORS.cream,
  },
  sourceBadgeText: {
    color: COLORS.lightBrown,
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  loadingContent: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  loadingText: {
    color: COLORS.lightBrown,
    fontSize: 14,
  },
  featuredMeal: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  featuredImage: {
    width: 92,
    height: 92,
    borderRadius: 14,
    backgroundColor: COLORS.cream,
  },
  featuredInfo: {
    flex: 1,
    gap: SPACING.xs,
  },
  featuredName: {
    color: COLORS.brown,
    fontSize: 17,
    fontWeight: "bold",
  },
  featuredOrigin: {
    color: COLORS.lightBrown,
    fontSize: 13,
    lineHeight: 18,
  },
  errorContent: {
    alignItems: "flex-start",
    gap: SPACING.sm,
  },
  errorText: {
    color: COLORS.brown,
    fontSize: 14,
  },
  retryButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.md,
    borderRadius: 12,
    backgroundColor: COLORS.terracotta,
  },
  retryText: {
    color: COLORS.white,
    fontWeight: "bold",
  },
  destinationHeader: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.xs,
  },
  destinationTitle: {
    marginTop: SPACING.xs,
    color: COLORS.brown,
    fontSize: 21,
    fontWeight: "bold",
  },
  list: {
    rowGap: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  row: { justifyContent: "space-between" },
  country: {
    width: "48%",
    maxWidth: "48%",
    minHeight: 88,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.md,
    gap: SPACING.xs,
    borderRadius: 18,
    backgroundColor: COLORS.gold,
  },
  countryPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  flag: {
    fontSize: 26,
  },
  countryName: {
    color: COLORS.brown,
    fontSize: 17,
    fontWeight: "bold",
    textAlign: "center",
  },
});
