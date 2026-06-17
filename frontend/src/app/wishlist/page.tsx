"use client";

import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';
import WishlistProductCard from '@/components/WishlistProductCard';
import styles from './page.module.css';
import Link from 'next/link';
import { useState } from 'react';

export default function WishlistPage() {
  const { wishlistItems, fetchWishlist } = useWishlist();
  const { fetchCart } = useCart();
  const [loading, setLoading] = useState(false);

  const handleRemove = async (productId: number) => {
    try {
      let wishlistId = localStorage.getItem('wishlistId');
      if (!wishlistId) return;

      await fetch(`/api/wishlist/${wishlistId}/items/${productId}`, { method: 'DELETE' });
      window.dispatchEvent(new Event('wishlistUpdated'));
    } catch (e) {
      console.error(e);
    }
  };

  const handleMoveToBag = async (productId: number) => {
    if (loading) return;
    setLoading(true);
    try {
      // Add to cart
      let cartId = localStorage.getItem('cartId');
      if (!cartId) {
        cartId = crypto.randomUUID();
        localStorage.setItem('cartId', cartId);
      }
      
      const item = wishlistItems.find(i => i.productId === productId);
      if (!item) return;

      const res = await fetch(`/api/cart/${cartId}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          productId: item.productId,
          productName: item.productName,
          quantity: 1,
          price: item.price,
          imageUrl: item.imageUrl
        })
      });

      if (res.ok) {
        window.dispatchEvent(new Event('cartUpdated'));
        // Remove from wishlist after moving to bag
        await handleRemove(productId);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${styles.container || ""} container`}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          My Wishlist <span className={styles.count}>{wishlistItems.length} items</span>
        </h1>
      </div>

      {wishlistItems.length > 0 ? (
        <div className={styles.grid}>
          {wishlistItems.map((item) => (
            <WishlistProductCard
              key={item.productId}
              productId={item.productId}
              name={item.productName}
              price={item.price}
              imageUrl={item.imageUrl}
              isOutOfStock={item.isOutOfStock || false}
              onRemove={handleRemove}
              onMoveToBag={handleMoveToBag}
            />
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>♡</div>
          <h2>Your wishlist is empty</h2>
          <p>Save items that you like in your wishlist. Review them anytime and easily move them to the bag.</p>
          <Link href="/collections/all" className={styles.shopBtn}>
            Continue Shopping
          </Link>
        </div>
      )}
    </div>
  );
}
