import { createContext, useContext, useState } from "react";
import { getPrice } from "../utils/price";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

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
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, total, count }}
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
