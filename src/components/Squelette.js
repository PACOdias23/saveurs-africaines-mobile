import { useEffect, useState } from "react";
import { View, Animated, StyleSheet, Platform } from "react-native";
import { SPACING } from "../theme";

// l'écran de chargement « Skeleton » : des blocs à la place des cartes,
// qui pulsent doucement pendant que l'API répond
export default function Squelette() {
  // l'opacité des blocs, de 0.4 à 1 puis retour, en boucle
  // (useState avec une fonction : la valeur n'est créée qu'une seule fois)
  const [opacite] = useState(() => new Animated.Value(0.4));

  useEffect(() => {
    const pulsation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacite, { toValue: 1, duration: 700, useNativeDriver: Platform.OS !== "web" }),
        Animated.timing(opacite, { toValue: 0.4, duration: 700, useNativeDriver: Platform.OS !== "web" }),
      ])
    );
    pulsation.start();
    // on arrête l'animation quand le squelette disparaît
    return () => pulsation.stop();
  }, [opacite]);

  return (
    <Animated.View style={[styles.page, { opacity: opacite }]}>
      <View style={[styles.bloc, { height: 48 }]} />
      <View style={[styles.bloc, { width: 180, height: 22 }]} />
      <View style={[styles.bloc, { height: 180 }]} />
      <View style={[styles.bloc, { width: 160, height: 22 }]} />
      <View style={styles.ligne}>
        <View style={[styles.bloc, styles.carte]} />
        <View style={[styles.bloc, styles.carte]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { padding: SPACING.md, gap: 14 },
  bloc: { backgroundColor: "#EFE3CC", borderRadius: 20 },
  ligne: { flexDirection: "row", gap: 12 },
  carte: { flex: 1, height: 150 },
});
