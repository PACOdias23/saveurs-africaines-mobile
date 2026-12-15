import { View, Text, Pressable, StyleSheet, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { COLORS, SHADOW } from "../theme";

// une petite vibration au toucher (le téléphone seulement, pas le navigateur)
export function vibrer() {
  if (Platform.OS !== "web") {
    Haptics.selectionAsync();
  }
}

// les onglets de la barre flottante en bas de l'accueil
const ONGLETS = [
  { nom: "accueil", titre: "Accueil", icone: "home-outline" },
  { nom: "chercher", titre: "Chercher", icone: "search-outline" },
  { nom: "favoris", titre: "Favoris", icone: "heart-outline" },
  { nom: "panier", titre: "Panier", icone: "bag-handle-outline" },
];

// actif : l'onglet mis en avant ; onPress : la fonction appelée avec le nom de l'onglet touché
export default function BarreFlottante({ actif, onPress }) {
  // la hauteur de la barre du bas du téléphone (iPhone sans bouton, Android)
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.barre, { bottom: insets.bottom + 12 }]}>
      {ONGLETS.map((onglet) => (
        <Pressable
          key={onglet.nom}
          style={[styles.onglet, actif === onglet.nom && styles.ongletActif]}
          onPress={() => {
            vibrer();
            onPress(onglet.nom);
          }}
          accessibilityRole="button"
          accessibilityLabel={onglet.titre}
        >
          <Ionicons name={onglet.icone} size={22} color={COLORS.brown} />
          <Text style={styles.titre}>{onglet.titre}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // capsule blanche presque opaque (plus léger qu'un flou, fluide sur tous les Android)
  barre: { position: "absolute", left: 16, right: 16, flexDirection: "row", backgroundColor: "rgba(255, 255, 255, 0.96)", borderRadius: 999, padding: 6, ...SHADOW, shadowOpacity: 0.12, elevation: 8 },
  onglet: { flex: 1, alignItems: "center", paddingVertical: 8, borderRadius: 999 },
  ongletActif: { backgroundColor: COLORS.gold },
  titre: { fontSize: 12, color: COLORS.brown, marginTop: 2 },
});
