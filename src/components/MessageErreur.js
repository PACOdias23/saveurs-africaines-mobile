import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SPACING } from "../theme";

// le message quand l'API ne répond pas (pas d'Internet...), avec un bouton pour réessayer
// utilisation : if (erreur) return <MessageErreur onReessayer={charger} />;
export default function MessageErreur({ texte = "Impossible de charger les données.", onReessayer }) {
  return (
    <View style={styles.page}>
      <Ionicons name="cloud-offline-outline" size={48} color={COLORS.terracotta} />
      <Text style={styles.texte}>{texte}</Text>
      <Text style={styles.petit}>Vérifie ta connexion Internet.</Text>
      {/* le bouton n'apparaît que si on a donné une fonction onReessayer */}
      {onReessayer && (
        <Pressable style={styles.bouton} onPress={onReessayer} accessibilityRole="button">
          <Text style={styles.boutonTexte}>Réessayer</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: COLORS.cream, padding: SPACING.lg },
  texte: { marginTop: 12, fontSize: 17, fontWeight: "bold", color: COLORS.brown, textAlign: "center" },
  petit: { marginTop: 4, fontSize: 14, color: COLORS.lightBrown },
  bouton: { marginTop: SPACING.md, backgroundColor: COLORS.terracotta, paddingVertical: 10, paddingHorizontal: SPACING.lg, borderRadius: 999 },
  boutonTexte: { color: COLORS.white, fontWeight: "bold", fontSize: 16 },
});
