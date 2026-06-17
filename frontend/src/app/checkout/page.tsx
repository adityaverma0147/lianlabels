"use client";

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import styles from './page.module.css';

interface CartItem {
  productId: number;
  variantId: number;
  productName: string;
  sku: string;
  quantity: number;
  price: number;
  imageUrl: string;
}

interface CheckoutFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  shippingMethod: string;
  paymentMethod: string;
  cardToken?: string;
  upiId?: string;
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isBuyNow = searchParams?.get('buyNow') === 'true';
  const buyNowProductId = searchParams?.get('productId');
  const buyNowVariantId = searchParams?.get('variantId');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [cartId, setCartId] = useState<string | null>(null);

  const [formData, setFormData] = useState<CheckoutFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    shippingMethod: 'STANDARD',
    paymentMethod: 'MOCK',
  });

  const shippingCosts: Record<string, number> = {
    STANDARD: 0,
    EXPRESS: 10,
    OVERNIGHT: 25,
  };

  useEffect(() => {
    const id = localStorage.getItem('cartId');
    const email = localStorage.getItem('userEmail');
    setCartId(id);

    if (email) {
      setFormData(prev => ({ ...prev, email }));
    }

    if (isBuyNow && buyNowProductId) {
      fetchBuyNowProduct(buyNowProductId, buyNowVariantId);
    } else if (id) {
      fetchCart(id);
    } else {
      setLoading(false);
    }
  }, [isBuyNow, buyNowProductId, buyNowVariantId]);

  const fetchBuyNowProduct = async (productId: string, variantId: string | null) => {
    try {
      const res = await fetch(`/api/products/${productId}`);
      if (res.ok) {
        const product = await res.json();
        const variant = product.variants?.find((v: any) => v.id === Number(variantId)) || product.variants?.[0];
        
        const buyNowItem: CartItem = {
          productId: product.id,
          variantId: variant?.id || product.id, // Fallback if no variant
          productName: product.name,
          sku: variant?.sku || '',
          quantity: 1,
          price: product.discountPrice || product.basePrice,
          imageUrl: product.imageUrl
        };
        
        setCartItems([buyNowItem]);
      }
    } catch {
      setError('Failed to load product details');
    } finally {
      setLoading(false);
    }
  };

  const fetchCart = async (id: string) => {
    try {
      const res = await fetch(`/api/cart/${id}`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setCartItems(data);
      }
    } catch {
      setError('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const calculateTax = (subtotal: number) => {
    return Math.round(subtotal * 0.08 * 100) / 100; // 8% tax
  };

  const subtotal = calculateSubtotal();
  const tax = calculateTax(subtotal);
  const shipping = shippingCosts[formData.shippingMethod as keyof typeof shippingCosts] || 0;
  const total = subtotal + tax + shipping;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const checkoutData = {
        ...formData,
        cartId: cartId || 'guest-' + Date.now(),
        cartItems,
        subtotal,
        tax,
        shippingCost: shipping,
        total,
      };

      const res = await fetch('/api/orders/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(checkoutData),
      });

      const data = await res.json();

      if (res.ok && data.paymentStatus === 'PAID') {
        // Clear cart after successful order, ONLY if it wasn't a buyNow flow
        if (cartId && !isBuyNow) {
          await fetch(`/api/cart/${cartId}`, {
            method: 'DELETE',
            credentials: 'include',
          });
          localStorage.removeItem('cartId');
        }

        // Redirect to order confirmation
        router.push(`/order-confirmation/${data.orderNumber}`);
      } else {
        setError(data.message || 'Payment failed. Please try again.');
      }
    } catch (err) {
      setError('An error occurred during checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className={`${styles.container || ""} container`}><div>Loading...</div></div>;
  }

  if (cartItems.length === 0) {
    return (
      <div className={`${styles.container || ""} container`}>
        <div className={styles.emptyState}>
          <h1>Your cart is empty</h1>
          <Link href="/collections/all">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.container || ""} container`}>
      <h1 className={styles.title}>Checkout</h1>

      <div className={styles.layout}>
        <div className={styles.mainContent}>
          {error && <div className={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            {/* Shipping Address Section */}
            <section className={styles.section}>
              <h2>Shipping Address</h2>

              <div className={styles.twoCol}>
                <div className={styles.formGroup}>
                  <label>First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Last Name *</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+1234567890"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Address Line 1 *</label>
                <input
                  type="text"
                  name="addressLine1"
                  value={formData.addressLine1}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Address Line 2</label>
                <input
                  type="text"
                  name="addressLine2"
                  value={formData.addressLine2}
                  onChange={handleInputChange}
                />
              </div>

              <div className={styles.twoCol}>
                <div className={styles.formGroup}>
                  <label>City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>State/Province *</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className={styles.twoCol}>
                <div className={styles.formGroup}>
                  <label>Postal Code *</label>
                  <input
                    type="text"
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Country *</label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
            </section>

            {/* Shipping Method */}
            <section className={styles.section}>
              <h2>Shipping Method</h2>
              <div className={styles.radioGroup}>
                {[
                  { value: 'STANDARD', label: 'Standard Shipping (Free)', cost: 0 },
                  { value: 'EXPRESS', label: 'Express Shipping (+$10)', cost: 10 },
                  { value: 'OVERNIGHT', label: 'Overnight Shipping (+$25)', cost: 25 },
                ].map(option => (
                  <label key={option.value} className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="shippingMethod"
                      value={option.value}
                      checked={formData.shippingMethod === option.value}
                      onChange={handleInputChange}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </section>

            {/* Payment Method */}
            <section className={styles.section}>
              <h2>Payment Method</h2>
              <div className={styles.radioGroup}>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="MOCK"
                    checked={formData.paymentMethod === 'MOCK'}
                    onChange={handleInputChange}
                  />
                  Mock Payment (Demo)
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="CREDIT_CARD"
                    checked={formData.paymentMethod === 'CREDIT_CARD'}
                    onChange={handleInputChange}
                  />
                  Credit Card
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="UPI"
                    checked={formData.paymentMethod === 'UPI'}
                    onChange={handleInputChange}
                  />
                  UPI
                </label>
              </div>

              {formData.paymentMethod === 'CREDIT_CARD' && (
                <div className={styles.formGroup} style={{ marginTop: '1rem' }}>
                  <label>Card Token (for demo, use any value)</label>
                  <input
                    type="text"
                    name="cardToken"
                    value={formData.cardToken || ''}
                    onChange={handleInputChange}
                    placeholder="Simulated card token"
                  />
                </div>
              )}

              {formData.paymentMethod === 'UPI' && (
                <div className={styles.formGroup} style={{ marginTop: '1rem' }}>
                  <label>UPI ID</label>
                  <input
                    type="text"
                    name="upiId"
                    value={formData.upiId || ''}
                    onChange={handleInputChange}
                    placeholder="user@upi"
                  />
                </div>
              )}
            </section>

            <button type="submit" className={styles.submitBtn} disabled={submitting}>
              {submitting ? 'Processing...' : `Place Order - $${total.toFixed(2)}`}
            </button>
          </form>
        </div>

        {/* Order Summary Sidebar */}
        <aside className={styles.summary}>
          <h2>Order Summary</h2>

          <div className={styles.itemsList}>
            {cartItems.map(item => (
              <div key={item.variantId} className={styles.summaryItem}>
                <div className={styles.itemImage}>
                  {item.imageUrl && (
                    <Image
                      src={item.imageUrl}
                      alt={item.productName}
                      fill
                      className={styles.image}
                      unoptimized
                    />
                  )}
                </div>
                <div className={styles.itemDetails}>
                  <div className={styles.itemName}>{item.productName}</div>
                  <div className={styles.itemSku}>{item.sku}</div>
                  <div className={styles.itemPrice}>
                    {item.quantity}x ${item.price.toFixed(2)}
                  </div>
                </div>
                <div className={styles.itemTotal}>
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.divider} />

          <div className={styles.summaryRow}>
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>

          <div className={styles.summaryRow}>
            <span>Shipping</span>
            <span>${shipping.toFixed(2)}</span>
          </div>

          <div className={styles.summaryRow}>
            <span>Tax</span>
            <span>${tax.toFixed(2)}</span>
          </div>

          <div className={styles.divider} />

          <div className={styles.summaryTotal}>
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function Checkout() {
  return (
    <Suspense fallback={<div className={`${styles.container || ""} container`}>Loading Checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
