import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import BottomNavigation from "../components/BottomNavigation";
import { searchDishes } from "../utils/dishSearch";
import { COLORS, SPACING } from "../theme";

export default function SearchScreen() {
  const params = useLocalSearchParams();
  const queryParam = typeof params.query === "string" ? params.query : "";
  const initialQuery = queryParam.trim();
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [resultTitle, setResultTitle] = useState("");
  const [isLoading, setIsLoading] = useState(Boolean(initialQuery));
  const [hasSearched, setHasSearched] = useState(Boolean(initialQuery));
  const [errorMessage, setErrorMessage] = useState("");

  const handleSearch = async (searchTerm = query) => {
    const term = searchTerm.trim();
    setHasSearched(true);
    setResults([]);
    setResultTitle("");
    setErrorMessage("");

    if (!term) {
      setErrorMessage("Saisissez un nom de plat ou un pays.");
      return;
    }

    setIsLoading(true);
    try {
      const searchResult = await searchDishes(term);
      setResults(searchResult.results);
      setResultTitle(searchResult.title);
      setErrorMessage(searchResult.warning);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible de rechercher les plats."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!initialQuery) {
      return undefined;
    }

    let isActive = true;
    searchDishes(initialQuery)
      .then((searchResult) => {
        if (isActive) {
          setResults(searchResult.results);
          setResultTitle(searchResult.title);
          setErrorMessage(searchResult.warning);
        }
      })
      .catch((error) => {
        if (isActive) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Impossible de rechercher les plats."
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
  }, [initialQuery]);

  const renderResult = ({ item }) => {
    const imageSource =
      typeof item.image === "string" ? { uri: item.image } : item.image;

    return (
      <Pressable
        style={({ pressed }) => [
          styles.resultCard,
          pressed && styles.resultCardPressed,
        ]}
        onPress={() => router.push(`/dish/${item.id}`)}
        accessibilityRole="button"
        accessibilityLabel={`Voir ${item.name}, ${item.origin}, ${item.price} euros`}
      >
        {item.image ? (
          <Image
            source={imageSource}
            style={styles.resultImage}
            resizeMode="cover"
            accessibilityLabel={`Photo du plat ${item.name}`}
          />
        ) : (
          <View style={[styles.resultImage, styles.imagePlaceholder]}>
            <Text style={styles.placeholderText}>P</Text>
          </View>
        )}
        <View style={styles.resultInfo}>
          <Text style={styles.resultName} numberOfLines={2}>
            {item.name}
          </Text>
          {!!item.origin && (
            <Text style={styles.resultOrigin} numberOfLines={1}>
              {item.origin}
            </Text>
          )}
        </View>
        <Text style={styles.resultPrice}>{item.price} €</Text>
      </Pressable>
    );
  };

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View style={styles.emptyState}>
          <ActivityIndicator
            size="large"
            color={COLORS.terracotta}
            accessibilityLabel="Recherche des plats"
          />
          <Text style={styles.emptyText}>Recherche en cours…</Text>
        </View>
      );
    }

    if (errorMessage) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>{errorMessage}</Text>
          {query.trim() ? (
            <Pressable
              style={styles.retryButton}
              onPress={() => handleSearch()}
              accessibilityRole="button"
            >
              <Text style={styles.retryText}>Réessayer</Text>
            </Pressable>
          ) : null}
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyText}>
          {hasSearched
            ? `Aucun plat trouvé pour « ${query.trim()} ».`
            : "Recherchez un plat par son nom ou un pays, par exemple Yassa ou Sénégal."}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Rechercher un plat" }} />
      <FlatList
        data={results}
        renderItem={renderResult}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.intro}>
              Trouvez votre prochain plat préféré.
            </Text>
            <View style={styles.searchRow}>
              <View style={styles.inputContainer}>
                <Text style={styles.searchIcon}>🔍</Text>
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  onSubmitEditing={() => handleSearch(query)}
                  placeholder="Plat ou pays"
                  placeholderTextColor={COLORS.lightBrown}
                  returnKeyType="search"
                  accessibilityLabel="Nom du plat ou pays à rechercher"
                  editable={!isLoading}
                  style={styles.input}
                />
                <BottomNavigation active="search" />
              </View>
              <Pressable
                style={({ pressed }) => [
                  styles.searchButton,
                  isLoading && styles.searchButtonDisabled,
                  pressed && !isLoading && styles.searchButtonPressed,
                ]}
                onPress={() => handleSearch()}
                disabled={isLoading}
                accessibilityRole="button"
                accessibilityLabel="Lancer la recherche"
              >
                <Text style={styles.searchButtonText}>Chercher</Text>
              </Pressable>
            </View>
            {!!resultTitle && (
              <Text style={styles.resultTitle}>{resultTitle}</Text>
            )}
            {!!errorMessage && results.length > 0 && (
              <Text style={styles.warning}>{errorMessage}</Text>
            )}
          </View>
        }
        ListEmptyComponent={renderEmpty}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  list: {
    flexGrow: 1,
    gap: SPACING.sm,
    padding: SPACING.md,
    paddingBottom: 112,
  },
  header: { gap: SPACING.md, paddingBottom: SPACING.md },
  intro: { color: COLORS.brown, fontSize: 16 },
  searchRow: { flexDirection: "row", alignItems: "center", gap: SPACING.sm },
  inputContainer: {
    minHeight: 50,
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.gold,
    borderRadius: 14,
    backgroundColor: COLORS.white,
  },
  searchIcon: { fontSize: 18 },
  input: { flex: 1, minHeight: 48, color: COLORS.brown, fontSize: 15 },
  searchButton: {
    minHeight: 50,
    justifyContent: "center",
    paddingHorizontal: SPACING.md,
    borderRadius: 14,
    backgroundColor: COLORS.terracotta,
  },
  searchButtonDisabled: { opacity: 0.6 },
  searchButtonPressed: { opacity: 0.82 },
  searchButtonText: { color: COLORS.white, fontWeight: "bold" },
  resultTitle: { color: COLORS.brown, fontSize: 16, fontWeight: "bold" },
  warning: { color: COLORS.lightBrown, fontSize: 13 },
  resultCard: {
    minHeight: 80,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    padding: SPACING.sm,
    borderRadius: 14,
    backgroundColor: COLORS.white,
  },
  resultCardPressed: { opacity: 0.82 },
  resultImage: { width: 64, height: 64, borderRadius: 10 },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.gold,
  },
  placeholderText: { color: COLORS.brown, fontSize: 24, fontWeight: "bold" },
  resultInfo: { flex: 1, gap: SPACING.xs },
  resultName: { color: COLORS.brown, fontSize: 15, fontWeight: "bold" },
  resultOrigin: { color: COLORS.lightBrown, fontSize: 13 },
  resultPrice: { color: COLORS.terracotta, fontSize: 15, fontWeight: "bold" },
  emptyState: {
    alignItems: "center",
    gap: SPACING.md,
    paddingVertical: SPACING.xl,
  },
  emptyText: { color: COLORS.lightBrown, fontSize: 15, textAlign: "center" },
  retryButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: SPACING.md,
    borderRadius: 12,
    backgroundColor: COLORS.terracotta,
  },
  retryText: { color: COLORS.white, fontWeight: "bold" },
});
