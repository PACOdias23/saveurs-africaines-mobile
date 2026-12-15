import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { CartProvider, useCart } from "../context/CartContext";
import { AFRICAN_COUNTRIES } from "../api/meals";
import { COLORS } from "../theme";
import BoutonPanier from "../components/BoutonPanier";

// la navigation : une pile d'écrans
//   /                    l'accueil             (src/app/index.js)
//   /country/Moroccan    les plats d'un pays   (src/app/country/[name].js, name = le pays dans l'API)
//   /dish/52968          la fiche d'un plat    (src/app/dish/[id].js)
//   /cart                le panier             (src/app/cart.js)
function AppStack() {
  // le nombre d'articles du panier, pour la pastille du bouton
  const { count } = useCart();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.terracotta },
        headerTintColor: COLORS.white,
        headerTitleStyle: { color: COLORS.white },
        headerBackTitle: "Retour",
        contentStyle: { backgroundColor: COLORS.cream },
        // le bouton panier en haut à droite de toutes les pages
        headerRight: () => <BoutonPanier nombre={count} />,
      }}
    >
      {/* l'accueil dessine son propre bandeau arrondi : pas de barre du haut */}
      <Stack.Screen name="index" options={{ headerShown: false }} />

      {/* titre dynamique : le nom du pays en français, ex. « Maroc » pour /country/Moroccan */}
      <Stack.Screen
        name="country/[name]"
        options={({ route }) => {
          const pays = AFRICAN_COUNTRIES.find((c) => c.name === route.params?.name);
          return { title: pays ? pays.label : "Plats du pays" };
        }}
      />
      <Stack.Screen name="dish/[id]" options={{ title: "Fiche d'un plat" }} />
      <Stack.Screen name="favorites" options={{ title: "Mes favoris" }} />
      {/* sur la page panier, pas besoin du bouton panier en haut */}
      <Stack.Screen name="cart" options={{ title: "Panier", headerRight: () => null }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    // SafeAreaProvider : donne la taille de l'encoche (iPhone) et de la barre du bas (Android)
    <SafeAreaProvider>
      {/* CartProvider autour de tout : toutes les pages partagent le même panier */}
      <CartProvider>
        <AppStack />
      </CartProvider>
    </SafeAreaProvider>
  );
}
