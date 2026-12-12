import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CART_STORAGE_KEY = 'lazzat_cart';
const CartContext = createContext(null);

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // localStorage band bo'lsa e'tiborsiz qoldiramiz
    }
  }, [items]);

  const addItem = useCallback((dish, categoryName = '', imageUrl = '') => {
    setItems((prev) => {
      const existing = prev.find((item) => item.dish === dish.id);
      if (existing) {
        return prev.map((item) =>
          item.dish === dish.id
            ? { ...item, quantity: item.quantity + 1, imageUrl: item.imageUrl || imageUrl }
            : item
        );
      }
      return [
        ...prev,
        {
          dish: dish.id,
          name: dish.name,
          price: Number(dish.price) || 0,
          categoryName: categoryName || '',
          imageUrl: imageUrl || '',
          quantity: 1,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((dishId, quantity) => {
    if (quantity < 1) {
      setItems((prev) => prev.filter((item) => item.dish !== dishId));
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.dish === dishId ? { ...item, quantity } : item))
    );
  }, []);

  const removeItem = useCallback((dishId) => {
    setItems((prev) => prev.filter((item) => item.dish !== dishId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    localStorage.removeItem(CART_STORAGE_KEY);
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalCount,
      totalPrice,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, totalCount, totalPrice, addItem, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart faqat CartProvider ichida ishlatilishi kerak");
  }
  return ctx;
}
