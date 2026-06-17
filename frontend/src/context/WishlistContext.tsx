"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface WishlistItem {
  productId: number;
  productName: string;
  price: number;
  imageUrl: string;
  isOutOfStock?: boolean;
}

interface WishlistContextType {
  wishlistItems: WishlistItem[];
  wishlistItemsCount: number;
  fetchWishlist: () => Promise<void>;
  isInWishlist: (productId: number) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);

  const fetchWishlist = async () => {
    try {
      let wishlistId = localStorage.getItem('wishlistId');
      if (!wishlistId) return;

      const res = await fetch(`/api/wishlist/${wishlistId}`);
      if (res.ok) {
        const data = await res.json();
        setWishlistItems(data || []);
      }
    } catch (e) {
      console.error('Failed to fetch wishlist', e);
    }
  };

  useEffect(() => {
    fetchWishlist();
    
    // Listen for custom events
    const handleWishlistUpdate = () => fetchWishlist();
    window.addEventListener('wishlistUpdated', handleWishlistUpdate);
    return () => window.removeEventListener('wishlistUpdated', handleWishlistUpdate);
  }, []);

  const isInWishlist = (productId: number) => {
    return wishlistItems.some(item => item.productId === productId);
  };

  return (
    <WishlistContext.Provider value={{ 
      wishlistItems, 
      wishlistItemsCount: wishlistItems.length, 
      fetchWishlist,
      isInWishlist
    }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
