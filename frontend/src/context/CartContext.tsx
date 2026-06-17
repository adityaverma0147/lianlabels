"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface CartContextType {
  cartItemsCount: number;
  fetchCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItemsCount, setCartItemsCount] = useState(0);

  const fetchCart = async () => {
    try {
      let cartId = localStorage.getItem('cartId');
      if (!cartId) return;

      const res = await fetch(`/api/cart/${cartId}`);
      if (res.ok) {
        const data = await res.json();
        // Count total quantity or just number of unique items?
        // Usually badge is sum of quantities
        const total = data.reduce((acc: number, item: any) => acc + item.quantity, 0);
        setCartItemsCount(total);
      }
    } catch (e) {
      console.error('Failed to fetch cart', e);
    }
  };

  useEffect(() => {
    fetchCart();
    
    // Listen for custom events to update cart
    const handleCartUpdate = () => fetchCart();
    window.addEventListener('cartUpdated', handleCartUpdate);
    return () => window.removeEventListener('cartUpdated', handleCartUpdate);
  }, []);

  return (
    <CartContext.Provider value={{ cartItemsCount, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
