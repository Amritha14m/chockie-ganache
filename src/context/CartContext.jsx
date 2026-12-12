import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  loadCartFromStorage,
  saveCartToStorage,
  computeCartSummary
} from '../utils/cartHelpers';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => loadCartFromStorage());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    saveCartToStorage(cartItems);
  }, [cartItems]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(''), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const addToCart = (product, variant, qty = 1) => {
    const chosenVariant = variant || (product.variants && product.variants[0]) || product.unit;
    const addQty = Math.max(1, Number(qty) || 1);

    setCartItems((prev) => {
      const idx = prev.findIndex(
        (item) => item.id === product.id && item.variant === chosenVariant
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + addQty };
        return next;
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          unit: product.unit,
          variant: chosenVariant,
          image: product.image,
          imageAlt: product.imageAlt || product.name,
          qty: addQty
        }
      ];
    });

    setToastMessage(`Added "${product.name}" (${chosenVariant}) to your cart.`);
  };

  const updateQty = (index, delta) => {
    setCartItems((prev) => {
      const next = [...prev];
      if (!next[index]) return prev;
      const updatedQty = next[index].qty + delta;
      if (updatedQty <= 0) {
        next.splice(index, 1);
      } else {
        next[index] = { ...next[index], qty: updatedQty };
      }
      return next;
    });
  };

  const removeItem = (index) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const summary = useMemo(() => computeCartSummary(cartItems), [cartItems]);

  const value = {
    cartItems,
    addToCart,
    updateQty,
    removeItem,
    clearCart,
    drawerOpen,
    openDrawer: () => setDrawerOpen(true),
    closeDrawer: () => setDrawerOpen(false),
    toastMessage,
    dismissToast: () => setToastMessage(''),
    ...summary
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
