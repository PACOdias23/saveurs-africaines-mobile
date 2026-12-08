import { Pressable, View, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SHADOW } from "../theme";

// le bouton du panier, avec le nombre d'articles dans une petite pastille.
// nombre : le nombre d'articles (0 = pas de pastille)
// couleur : la couleur de l'icône ; rond : version ronde pour le bandeau de l'accueil
export default function BoutonPanier({ nombre = 0, couleur = COLORS.white, rond = false }) {
  return (
    <Pressable
      style={rond ? styles.rond : styles.simple}
      onPress={() => router.push("/cart")}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={`Ouvrir le panier, ${nombre} article(s)`}
    >
      <Ionicons name="bag-handle-outline" size={22} color={rond ? COLORS.brown : couleur} />
      {nombre > 0 && (
        <View style={styles.pastille}>
          <Text style={styles.pastilleTexte}>{nombre}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  simple: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  rond: { width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.white, justifyContent: "center", alignItems: "center", ...SHADOW },
  pastille: { position: "absolute", top: 2, right: 0, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: COLORS.brown, justifyContent: "center", alignItems: "center", paddingHorizontal: 4 },
  pastilleTexte: { color: COLORS.white, fontSize: 11, fontWeight: "bold" },
});
