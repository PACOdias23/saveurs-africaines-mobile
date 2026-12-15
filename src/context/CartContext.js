import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";
import { SPECIALITES } from "../data/specialites";
import { getPrice } from "../utils/price";

const CartContext = createContext(null);
const FAVORITES_STORAGE_KEY = "saveurs-africaines:favorites";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [favoritesLoaded, setFavoritesLoaded] = useState(false);
  const [favoritesError, setFavoritesError] = useState("");

  useEffect(() => {
    let isActive = true;

    AsyncStorage.getItem(FAVORITES_STORAGE_KEY)
      .then((storedFavorites) => {
        if (!storedFavorites) {
          return;
        }

        const parsedFavorites = JSON.parse(storedFavorites);
        if (!Array.isArray(parsedFavorites)) {
          throw new Error("Les favoris enregistrés sont invalides.");
        }

        if (isActive) {
          setFavorites(
            parsedFavorites.filter(
              (favorite) =>
                favorite &&
                typeof favorite.id === "string" &&
                typeof favorite.name === "string"
            ).map((favorite) => {
              const localDish = SPECIALITES.find(
                (dish) => String(dish.id) === favorite.id
              );
              return localDish
                ? { ...favorite, image: localDish.image }
                : favorite;
            })
          );
        }
      })
      .catch((error) => {
        if (isActive) {
          setFavoritesError(
            error instanceof Error
              ? error.message
              : "Impossible de charger les favoris."
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setFavoritesLoaded(true);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!favoritesLoaded) {
      return;
    }

    AsyncStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify(favorites)
    )
      .then(() => setFavoritesError(""))
      .catch((error) => {
        setFavoritesError(
          error instanceof Error
            ? error.message
            : "Impossible d'enregistrer les favoris."
        );
      });
  }, [favorites, favoritesLoaded]);

  const addToCart = (dish, quantity) => {
    if (!dish || typeof dish !== "object") {
      throw new Error("Un plat valide est nécessaire.");
    }

    const rawId = dish.id ?? dish.idMeal;
    const name = dish.name ?? dish.strMeal;
    const amount = Number(quantity);
    const price = Number(dish.price ?? getPrice(rawId));

    if (rawId === undefined || rawId === null || !name) {
      throw new Error("Le plat doit avoir un identifiant et un nom.");
    }
    if (!Number.isInteger(amount) || amount < 1) {
      throw new Error("La quantité doit être un entier positif.");
    }
    if (!Number.isFinite(price)) {
      throw new Error("Le prix du plat est invalide.");
    }

    const id = String(rawId);
    const image = dish.image ?? dish.strMealThumb ?? null;

    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === id);
      if (existingItem) {
        return currentItems.map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        );
      }

      return [...currentItems, { id, name, image, price, quantity: amount }];
    });
  };

  const removeFromCart = (id) => {
    setItems((currentItems) =>
      currentItems.filter((item) => item.id !== String(id))
    );
  };

  const updateQuantity = (id, quantity) => {
    const amount = Number(quantity);
    if (!Number.isInteger(amount) || amount < 0) {
      throw new Error("La quantité doit être un entier positif ou nul.");
    }

    const itemId = String(id);
    setItems((currentItems) =>
      amount === 0
        ? currentItems.filter((item) => item.id !== itemId)
        : currentItems.map((item) =>
            item.id === itemId ? { ...item, quantity: amount } : item
          )
    );
  };

  const clearCart = () => setItems([]);
  const toggleFavorite = (dish) => {
    if (!dish || typeof dish !== "object") {
      throw new Error("Un plat valide est nécessaire.");
    }

    const rawId = dish.id ?? dish.idMeal;
    const name = dish.name ?? dish.strMeal;
    if (rawId === undefined || rawId === null || !name) {
      throw new Error("Le plat doit avoir un identifiant et un nom.");
    }

    const id = String(rawId);
    const favorite = {
      id,
      name,
      image: dish.image ?? dish.strMealThumb ?? null,
      price: Number(dish.price ?? getPrice(rawId)),
      origin: dish.origin ?? dish.strArea ?? "Origine non précisée",
    };
    if (!Number.isFinite(favorite.price)) {
      throw new Error("Le prix du plat est invalide.");
    }

    setFavorites((currentFavorites) =>
      currentFavorites.some((item) => item.id === id)
        ? currentFavorites.filter((item) => item.id !== id)
        : [...currentFavorites, favorite]
    );
  };
  const isFavorite = (id) =>
    favorites.some((favorite) => favorite.id === String(id));
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        total,
        count,
        favorites,
        favoritesLoaded,
        favoritesError,
        toggleFavorite,
        isFavorite,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart doit être utilisé dans un CartProvider.");
  }
  return context;
}
