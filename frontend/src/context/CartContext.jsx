import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { addToCart, fetchCart, removeCartItem, resolveMediaUrl, updateCartItem } from '../api/client';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const emptyCart = { items: [], itemCount: 0, subtotal: 0 };

function mapCart(data) {
  if (!data) {
    return emptyCart;
  }
  return {
    items: (data.items || []).map((item) => ({
      ...item,
      imageUrl: resolveMediaUrl(item.imageUrl),
      unitPrice: Number(item.unitPrice),
      lineTotal: Number(item.lineTotal),
    })),
    itemCount: data.itemCount || 0,
    subtotal: Number(data.subtotal || 0),
  };
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(emptyCart);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(emptyCart);
      return emptyCart;
    }
    setLoading(true);
    try {
      const next = mapCart(await fetchCart());
      setCart(next);
      return next;
    } catch {
      setCart(emptyCart);
      return emptyCart;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addItem = useCallback(
    async (variantId, quantity = 1) => {
      const next = mapCart(await addToCart(variantId, quantity));
      setCart(next);
      return next;
    },
    [],
  );

  const updateItem = useCallback(async (id, quantity) => {
    const next = mapCart(await updateCartItem(id, quantity));
    setCart(next);
    return next;
  }, []);

  const removeItem = useCallback(async (id) => {
    const next = mapCart(await removeCartItem(id));
    setCart(next);
    return next;
  }, []);

  const value = useMemo(
    () => ({
      cart,
      loading,
      itemCount: cart.itemCount,
      refreshCart,
      addItem,
      updateItem,
      removeItem,
    }),
    [cart, loading, refreshCart, addItem, updateItem, removeItem],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
