// Écran 1 — Accueil (Vanessa) : recommandations, grille des pays, recherche pays + plats
import { useState, useEffect, useRef } from "react";
import { FlatList, View, Text, TextInput, Pressable, RefreshControl, Alert, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { getAfricanCountries, getCachedDishes, viderCache, sourcePhoto } from "../api/accueil";
import { useCart } from "../context/CartContext";
import { COLORS, SPACING, SHADOW } from "../theme";
import MessageErreur from "../components/MessageErreur";
import ListeVide from "../components/ListeVide";
import Squelette from "../components/Squelette";
import BoutonPanier from "../components/BoutonPanier";
import BarreFlottante, { vibrer } from "../components/BarreFlottante";

export default function HomeScreen() {
  // les pays et leur résumé (photo, nombre de plats, prix minimum) ; null = pas encore chargé
  const [pays, setPays] = useState(null);
  // true si l'API n'a pas répondu
  const [erreur, setErreur] = useState(false);
  // le texte tapé dans la barre de recherche
  const [search, setSearch] = useState("");
  // true pendant le « tirer pour rafraîchir »
  const [rafraichit, setRafraichit] = useState(false);

  // le nombre d'articles du panier (CartContext)
  const { count } = useCart();
  // la hauteur de l'encoche, pour que le bandeau ne passe pas dessous
  const insets = useSafeAreaInsets();
  // pour faire défiler la liste et mettre le curseur dans la recherche depuis la barre du bas
  const liste = useRef(null);
  const champ = useRef(null);

  // on demande les plats de tous les pays (en même temps, avec Promise.all dans accueil.js)
  // .then : quand la réponse arrive ; .catch : si pas d'Internet ou si l'API est en panne
  function charger() {
    return getAfricanCountries()
      .then((resultat) => {
        setPays(resultat);
        setErreur(false);
      })
      .catch(() => setErreur(true));
  }

  // le bouton « Réessayer » de l'écran d'erreur : on réaffiche le squelette et on recharge
  function reessayer() {
    setErreur(false);
    setPays(null);
    charger();
  }

  // [] : une seule fois, à l'ouverture de l'application
  useEffect(() => {
    charger();
  }, []);

  // le « tirer pour rafraîchir » : on vide le cache et on recharge tout
  async function rafraichir() {
    setRafraichit(true);
    viderCache();
    await charger();
    setRafraichit(false);
  }

  // « Laissez-vous tenter » : un plat au hasard parmi tous les plats chargés
  function tenter() {
    const tous = getCachedDishes();
    if (tous.length === 0) {
      return;
    }
    // Math.random() donne un nombre entre 0 et 1 → on le transforme en position dans la liste
    const plat = tous[Math.floor(Math.random() * tous.length)];
    vibrer();
    router.push(`/dish/${plat.id}`);
  }

  // ouvrir la page des plats d'un pays (écran de Lamine), ex. /country/Moroccan
  function ouvrirPays(name) {
    vibrer();
    router.push(`/country/${name}`);
  }

  // la barre flottante du bas
  function onglet(nom) {
    if (nom === "accueil") {
      setSearch("");
      liste.current?.scrollToOffset({ offset: 0, animated: true });
    } else if (nom === "chercher") {
      liste.current?.scrollToOffset({ offset: 0, animated: true });
      champ.current?.focus();
    } else if (nom === "favoris") {
      // pas dans le cahier des charges : à décider avec l'équipe
      Alert.alert("Favoris", "Bientôt disponible.");
    } else if (nom === "panier") {
      router.push("/cart");
    }
  }

  if (erreur) {
    return <MessageErreur texte="Impossible de charger les pays." onReessayer={reessayer} />;
  }

  // ---------- la recherche intelligente : pays ET plats ----------
  const texte = search.trim().toLowerCase();
  const recherche = texte.length > 0;
  // les pays dont le nom contient le texte tapé
  const paysVisibles = pays === null ? [] : pays.filter((p) => p.nom.toLowerCase().includes(texte));
  // les plats dont le nom contient le texte (à partir de 2 lettres), au plus 8
  const platsTrouves = texte.length >= 2 ? getCachedDishes().filter((p) => p.nom.toLowerCase().includes(texte)).slice(0, 8) : [];

  // le bandeau arrondi du haut (toujours visible)
  const bandeau = (
    <View style={[styles.bandeau, { paddingTop: insets.top + 14 }]}>
      <View style={styles.bandeauTextes}>
        <Text style={styles.titreApp}>Les Délices Africains</Text>
        <Text style={styles.slogan}>Voyagez en Afrique depuis votre table</Text>
      </View>
      <BoutonPanier nombre={count} rond />
    </View>
  );

  // pendant le premier chargement : le squelette animé
  if (pays === null) {
    return (
      <View style={styles.page}>
        {bandeau}
        <Squelette />
      </View>
    );
  }

  // tout ce qui est au-dessus de la grille des pays
  const entete = (
    <View>
      {/* la barre de recherche */}
      <View style={styles.recherche}>
        <Ionicons name="search-outline" size={18} color={COLORS.lightBrown} />
        <TextInput
          ref={champ}
          style={styles.rechercheChamp}
          placeholder="Un pays ou un plat (Maroc, Tagine...)"
          placeholderTextColor={COLORS.lightBrown}
          value={search}
          onChangeText={setSearch}
        />
        {recherche && (
          <Pressable onPress={() => setSearch("")} hitSlop={8} accessibilityLabel="Effacer la recherche">
            <Ionicons name="close-circle" size={18} color={COLORS.lightBrown} />
          </Pressable>
        )}
      </View>

      {/* le bouton « Laissez-vous tenter » */}
      {!recherche && (
        <Pressable style={styles.tenter} onPress={tenter} accessibilityRole="button">
          <Ionicons name="shuffle-outline" size={18} color={COLORS.white} />
          <Text style={styles.tenterTexte}>Laissez-vous tenter</Text>
        </Pressable>
      )}

      {/* pendant une recherche : les plats trouvés */}
      {platsTrouves.length > 0 && (
        <View>
          <Text style={styles.section}>Plats</Text>
          {platsTrouves.map((plat) => (
            <Pressable key={plat.id} style={styles.platLigne} onPress={() => router.push(`/dish/${plat.id}`)}>
              <Image source={sourcePhoto(plat.photo)} style={styles.platPhoto} contentFit="cover" transition={250} />
              <View style={styles.platTextes}>
                <Text style={styles.platNom} numberOfLines={1}>{plat.nom}</Text>
                <Text style={styles.platPays}>{pays.find((p) => p.name === plat.pays)?.nom}</Text>
              </View>
              <Text style={styles.platPrix}>{plat.prix} €</Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* hors recherche : le carrousel des recommandations */}
      {!recherche && (
        <View>
          <Text style={styles.section}>Recommandations</Text>
          <FlatList
            horizontal
            data={pays}
            keyExtractor={(item) => item.name}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carrousel}
            renderItem={({ item }) => (
              <Pressable style={styles.reco} onPress={() => ouvrirPays(item.name)}>
                <View>
                  <Image source={sourcePhoto(item.photo2)} style={styles.recoPhoto} contentFit="cover" transition={250} />
                  {/* léger dégradé en bas de la photo pour que les badges restent lisibles */}
                  <LinearGradient colors={["transparent", "rgba(0,0,0,0.35)"]} style={styles.degrade} />
                  <View style={styles.badges}>
                    <Text style={styles.badgePrix}>Dès {item.prixMin} €</Text>
                    {item.zone !== "" && <Text style={styles.badgeZone}>{item.zone}</Text>}
                  </View>
                </View>
                <Text style={styles.recoTitre} numberOfLines={1}>{item.nom} — {item.titre}</Text>
                <View style={styles.info}>
                  <Ionicons name="location-outline" size={15} color={COLORS.lightBrown} />
                  <Text style={styles.infoTexte}>{item.region} · {item.nbPlats} plats</Text>
                </View>
                {item.accroche !== "" && (
                  <View style={styles.info}>
                    <Ionicons name="list-outline" size={15} color={COLORS.lightBrown} />
                    <Text style={styles.infoTexte}>{item.accroche}</Text>
                  </View>
                )}
              </Pressable>
            )}
          />
        </View>
      )}

      {paysVisibles.length > 0 && <Text style={styles.section}>{recherche ? "Pays" : "Explorer par pays"}</Text>}
    </View>
  );

  return (
    <View style={styles.page}>
      {bandeau}

      <FlatList
        ref={liste}
        data={paysVisibles}
        keyExtractor={(item) => item.name}
        numColumns={2}
        columnWrapperStyle={styles.ligne}
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={entete}
        // tirer la liste vers le bas pour recharger
        refreshControl={<RefreshControl refreshing={rafraichit} onRefresh={rafraichir} tintColor={COLORS.terracotta} />}
        // si la recherche ne trouve ni pays ni plat
        ListEmptyComponent={platsTrouves.length === 0 ? <ListeVide texte={`Aucun pays ni plat ne correspond à « ${search} ».`} /> : null}
        renderItem={({ item }) => (
          <Pressable style={styles.carte} onPress={() => ouvrirPays(item.name)} accessibilityRole="button" accessibilityLabel={`Voir les plats : ${item.nom}`}>
            <Image source={sourcePhoto(item.photo)} style={styles.cartePhoto} contentFit="cover" transition={250} />
            {/* le texte sous la photo, pas dessus */}
            <Text style={styles.carteNom}>{item.nom}</Text>
            <Text style={styles.carteInfo}>{item.nbPlats} plats · dès {item.prixMin} €</Text>
          </Pressable>
        )}
      />

      <BarreFlottante actif={recherche ? "chercher" : "accueil"} onPress={onglet} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.cream },
  // la place en bas pour que la barre flottante ne cache pas les dernières cartes
  contenu: { padding: SPACING.md, paddingBottom: 120 },

  bandeau: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: COLORS.terracotta, paddingHorizontal: SPACING.md, paddingBottom: 18, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  bandeauTextes: { flex: 1 },
  titreApp: { fontSize: 22, fontWeight: "bold", color: COLORS.white },
  slogan: { fontSize: 13, color: COLORS.cream, marginTop: 2 },

  recherche: { flexDirection: "row", alignItems: "center", gap: SPACING.sm, backgroundColor: COLORS.white, borderRadius: 999, paddingHorizontal: SPACING.md, marginBottom: 12, ...SHADOW, shadowOpacity: 0.05, elevation: 2 },
  rechercheChamp: { flex: 1, paddingVertical: 12, fontSize: 15, color: COLORS.brown },

  tenter: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: SPACING.sm, backgroundColor: COLORS.brown, borderRadius: 999, paddingVertical: 12, marginBottom: 6 },
  tenterTexte: { color: COLORS.white, fontWeight: "bold", fontSize: 15 },

  section: { fontSize: 21, fontWeight: "bold", color: COLORS.brown, marginTop: 18, marginBottom: 12 },

  carrousel: { gap: 14 },
  reco: { width: 280 },
  recoPhoto: { width: 280, height: 180, borderRadius: 20, backgroundColor: "#EFE3CC" },
  degrade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 70, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  badges: { position: "absolute", left: 12, bottom: 12, flexDirection: "row", gap: 6 },
  badgePrix: { backgroundColor: COLORS.gold, color: COLORS.brown, fontWeight: "bold", fontSize: 13, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999, overflow: "hidden" },
  badgeZone: { backgroundColor: "rgba(0,0,0,0.45)", color: COLORS.white, fontSize: 13, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999, overflow: "hidden" },
  recoTitre: { fontSize: 17, fontWeight: "bold", color: COLORS.brown, marginTop: 10 },
  info: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },
  infoTexte: { fontSize: 13, color: COLORS.lightBrown },

  ligne: { justifyContent: "space-between" },
  carte: { width: "48%", marginBottom: SPACING.md },
  cartePhoto: { width: "100%", height: 140, borderRadius: 20, backgroundColor: "#EFE3CC" },
  carteNom: { fontSize: 18, fontWeight: "bold", color: COLORS.brown, marginTop: SPACING.sm },
  carteInfo: { fontSize: 13, color: COLORS.lightBrown, marginTop: 2 },

  platLigne: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: COLORS.white, borderRadius: 20, padding: SPACING.sm, marginBottom: 10, ...SHADOW, shadowOpacity: 0.05, elevation: 2 },
  platPhoto: { width: 56, height: 56, borderRadius: 12, backgroundColor: "#EFE3CC" },
  platTextes: { flex: 1 },
  platNom: { fontSize: 15, fontWeight: "bold", color: COLORS.brown },
  platPays: { fontSize: 13, color: COLORS.lightBrown, marginTop: 2 },
  platPrix: { fontSize: 15, fontWeight: "bold", color: COLORS.brown, marginRight: 6 },
});
