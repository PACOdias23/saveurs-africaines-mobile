// Écran 1 — Accueil : point de départ pour l'équipe.
import { Text, View, StyleSheet } from "react-native";
import { COLORS, SPACING } from "../theme";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Accueil — Les Délices africains</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.md,
    backgroundColor: COLORS.cream,
  },
  title: { color: COLORS.brown, fontSize: 20, fontWeight: "bold" },
});
