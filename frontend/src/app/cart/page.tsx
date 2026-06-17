"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import styles from './page.module.css';

interface CartItem {
  productId: number;
  variantId: number;
  productName: string;
  sku: string;
  quantity: number;
  price: number;
  imageUrl: string;
  productSlug?: string;
}

export default function Cart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cartId, setCartId] = useState<string | null>(null);

  useEffect(() => {
    const id = localStorage.getItem('cartId');
    setCartId(id);

    if (id) {
      fetchCart(id);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchCart = async (id: string) => {
    setLoading(true);
    try {
      // FIX [S5][H7] — credentials:include sends cookie; no console.error
      const res = await fetch(`/api/cart/${id}`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setItems(data);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (variantId: number, newQuantity: number) => {
    if (!cartId || newQuantity < 1) return;

    // Optimistic update
    setItems(items.map(i => i.variantId === variantId ? { ...i, quantity: newQuantity } : i));

    try {
      await fetch(`/api/cart/${cartId}/items/${variantId}?quantity=${newQuantity}`, {
        method: 'PUT',
        credentials: 'include',
      });
      window.dispatchEvent(new Event('cartUpdated'));
    } catch {
      fetchCart(cartId);
    }
  };

  const removeItem = async (variantId: number) => {
    if (!cartId) return;

    // Optimistic update
    setItems(items.filter(i => i.variantId !== variantId));

    try {
      await fetch(`/api/cart/${cartId}/items/${variantId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      window.dispatchEvent(new Event('cartUpdated'));
    } catch {
      fetchCart(cartId);
    }
  };

  const calculateTotal = () => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  if (loading) {
    return <div className={`${styles.container || ""} container`}><div style={{ opacity: 0.5 }}>Loading your cart...</div></div>;
  }

  if (items.length === 0) {
    return (
      <div className={`${styles.container || ""} container`}>
        <h1 className={styles.title}>Shopping Bag</h1>
        <div className={styles.emptyState}>
          <p className={styles.emptyText}>Your shopping bag is currently empty.</p>
          <Link href="/collections/all" className={styles.continueBtn}>Continue Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.container || ""} container`}>
      <h1 className={styles.title}>Shopping Bag</h1>

      <div className={styles.cartGrid}>
        <div className={styles.itemsList}>
          {items.map((item) => (
            <div key={item.variantId} className={styles.cartItem}>
              <div className={styles.imageWrapper}>
                {item.imageUrl ? (
                  <Image src={item.imageUrl} alt={item.productName} fill className={styles.image} unoptimized />
                ) : (
                  <div className={styles.image} style={{ width: '100%', height: '100%' }} />
                )}
              </div>

              <div className={styles.itemDetails}>
                <Link href={`/product/${item.productSlug || item.productId}`} className={styles.itemName}>
                  {item.productName}
                </Link>
                <span className={styles.itemSku}>SKU: {item.sku}</span>

                <div className={styles.quantityControls}>
                  <button className={styles.qtyBtn} onClick={() => updateQuantity(item.variantId, item.quantity - 1)}>-</button>
                  <span>{item.quantity}</span>
                  <button className={styles.qtyBtn} onClick={() => updateQuantity(item.variantId, item.quantity + 1)}>+</button>
                </div>
              </div>

              <div className={styles.itemActions}>
                <span className={styles.price}>₹{(item.price * item.quantity).toFixed(2)}</span>
                <button className={styles.removeBtn} onClick={() => removeItem(item.variantId)}>Remove</button>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.summary}>
          <h2 className={styles.summaryTitle}>Order Summary</h2>
          <div className={styles.summaryRow}>
            <span>Subtotal</span>
            <span>₹{calculateTotal().toFixed(2)}</span>
          </div>
          <div className={styles.summaryRow}>
            <span>Shipping</span>
            <span>Complimentary</span>
          </div>
          <div className={styles.summaryRow}>
            <span>Estimated Tax</span>
            <span>Calculated at checkout</span>
          </div>
          <div className={styles.summaryTotal}>
            <span>Total</span>
            <span>₹{calculateTotal().toFixed(2)}</span>
          </div>
          <Link href="/under-construction" className={styles.checkoutBtn}>Proceed to Checkout</Link>
        </div>
      </div>
    </div>
  );
}
