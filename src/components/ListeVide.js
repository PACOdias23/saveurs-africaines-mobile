import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../theme";

// le message quand une liste n'a rien à afficher
// utilisation dans une FlatList : ListEmptyComponent={<ListeVide texte="Aucun plat pour ce pays." />}
export default function ListeVide({ texte = "Rien à afficher pour le moment." }) {
  return (
    <View style={styles.bloc}>
      <Ionicons name="restaurant-outline" size={42} color={COLORS.lightBrown} />
      <Text style={styles.texte}>{texte}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { alignItems: "center", paddingVertical: 40 },
  texte: { marginTop: 10, fontSize: 15, color: COLORS.lightBrown, textAlign: "center" },
});
