import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "phoenix-cart";
export const MAX_QUANTITY = 1000000;

const clamp = (quantity) =>
  Math.min(Math.max(Math.floor(Number(quantity)) || 1, 1), MAX_QUANTITY);

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved)
      ? saved.filter((item) => item?.product?._id)
      : [];
  } catch {
    return [];
  }
}

// Keeps only what the cart shows and the enquiry needs
export const lineKey = (p) =>
  p._id + ":" + (p.colour || "") + ":" + (p.variant || "");
const summary = ({
  variant,
  colour,
  _id,
  slug,
  name,
  code,
  capacity,
  packSize,
  images,
}) => ({
  variant,
  colour,
  _id,
  slug,
  name,
  code,
  capacity,
  packSize,
  images: images.slice(0, 1),
});

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Private browsing can block storage. The cart still works until the tab closes.
    }
  }, [items]);

  const addItem = (product, quantity = 1) =>
    setItems((current) => {
      const existing = current.find(
        (item) => lineKey(item.product) === lineKey(product),
      );
      if (!existing)
        return [
          ...current,
          { product: summary(product), quantity: clamp(quantity) },
        ];
      return current.map((item) =>
        item === existing
          ? { ...item, quantity: clamp(item.quantity + clamp(quantity)) }
          : item,
      );
    });

  const setQuantity = (id, quantity) =>
    setItems((current) =>
      current.map((item) =>
        lineKey(item.product) === id
          ? { ...item, quantity: clamp(quantity) }
          : item,
      ),
    );

  const removeItem = (id) =>
    setItems((current) =>
      current.filter((item) => lineKey(item.product) !== id),
    );
  const clearCart = () => setItems([]);

  return (
    <CartContext value={{ items, addItem, setQuantity, removeItem, clearCart }}>
      {children}
    </CartContext>
  );
}

export const useCart = () => useContext(CartContext);
