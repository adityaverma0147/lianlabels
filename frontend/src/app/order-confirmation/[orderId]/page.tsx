"use client";

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import styles from './page.module.css';

interface Order {
  id: number;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  grandTotal: number;
  createdAt: string;
  shippingAddressJson: string;
}

export default function OrderConfirmation({ params }: { params: Promise<{ orderId: string }> }) {
  const unwrappedParams = use(params);
  const searchParams = useSearchParams();
  const orderId = unwrappedParams.orderId;
  const orderNumber = searchParams.get('orderNumber');

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/orders/${orderId}`, {
          credentials: 'include',
        });

        if (res.ok) {
          const data = await res.json();
          setOrder(data);
        } else {
          setError('Could not load order details.');
        }
      } catch {
        setError('An error occurred.');
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrder();
    } else {
      setLoading(false);
    }
  }, [orderId]);

  if (loading) {
    return <div className={`${styles.container || ""} container`}><div>Loading...</div></div>;
  }

  if (error || !order) {
    return (
      <div className={`${styles.container || ""} container`}>
        <div className={styles.error}>{error || 'Order not found'}</div>
        <Link href="/collections/all" className={styles.continueBtn}>
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className={`${styles.container || ""} container`}>
      <div className={styles.confirmation}>
        <div className={styles.checkmark}>✓</div>

        <h1 className={styles.title}>Order Confirmed!</h1>

        <div className={styles.orderInfo}>
          <p className={styles.message}>
            Thank you for your purchase. Your order has been received and is being processed.
          </p>

          <div className={styles.details}>
            <div className={styles.detailRow}>
              <span className={styles.label}>Order Number:</span>
              <span className={styles.value}>{order.orderNumber}</span>
            </div>

            <div className={styles.detailRow}>
              <span className={styles.label}>Order Status:</span>
              <span className={styles.value}>{order.status}</span>
            </div>

            <div className={styles.detailRow}>
              <span className={styles.label}>Payment Status:</span>
              <span className={`${styles.value} ${styles[order.paymentStatus.toLowerCase()]}`}>
                {order.paymentStatus}
              </span>
            </div>

            <div className={styles.detailRow}>
              <span className={styles.label}>Total Amount:</span>
              <span className={styles.value}>${order.grandTotal.toFixed(2)}</span>
            </div>

            <div className={styles.detailRow}>
              <span className={styles.label}>Order Date:</span>
              <span className={styles.value}>
                {new Date(order.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.nextSteps}>
          <h3>What Happens Next?</h3>
          <ul>
            <li>We'll send a confirmation email with your order details</li>
            <li>Your order will be processed and prepared for shipment</li>
            <li>You'll receive a tracking number once shipped</li>
            <li>Estimated delivery: 5-7 business days</li>
          </ul>
        </div>

        <div className={styles.actions}>
          <Link href="/account" className={styles.accountBtn}>
            View Order History
          </Link>
          <Link href="/collections/all" className={styles.continueBtn}>
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
