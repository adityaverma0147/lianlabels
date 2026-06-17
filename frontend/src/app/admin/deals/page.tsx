"use client";

import { useState, useEffect } from 'react';
import styles from './page.module.css';

interface Product {
  id: number;
  name: string;
  basePrice: number;
  imageUrl?: string;
}

interface FeaturedDeal {
  id: number;
  displayOrder: number;
  product: Product;
}

export default function FeaturedDealsAdmin() {
  const [deals, setDeals] = useState<FeaturedDeal[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDeals();
    fetchProducts();
  }, []);

  const fetchDeals = async () => {
    try {
      const res = await fetch('/api/admin/featured-deals', {
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      if (!res.ok) throw new Error('Failed to fetch deals');
      const data = await res.json();
      setDeals(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      // Fetch products to allow selection. We fetch first page of 50 for simplicity.
      const res = await fetch('/api/products?size=50');
      if (!res.ok) throw new Error('Failed to fetch products');
      const data = await res.json();
      setProducts(data.content || []);
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleAddDeal = async () => {
    if (!selectedProductId) return;

    try {
      const res = await fetch('/api/admin/featured-deals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          productId: parseInt(selectedProductId),
          displayOrder: deals.length + 1
        })
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to add deal');
      }
      
      setSelectedProductId("");
      fetchDeals();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRemoveDeal = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/featured-deals/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to remove deal');
      fetchDeals();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className={`${styles.container || ""} container`}>
      <h1 className={styles.pageTitle}>Featured Deals</h1>
      <p className={styles.subtitle}>Manage the "Lowest Price Deals" shown on the homepage.</p>

      {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

      <div className={styles.section}>
        <h3>Current Deals ({deals.length})</h3>
        {deals.length === 0 ? (
          <p style={{ marginTop: '1rem', color: '#666' }}>No deals featured yet.</p>
        ) : (
          <div className={styles.dealsList} style={{ marginTop: '1rem' }}>
            {deals.map((deal, index) => (
              <div key={deal.id} className={styles.dealCard}>
                <div className={styles.dealInfo}>
                  <div className={styles.dealOrder}>{index + 1}</div>
                  {deal.product.imageUrl && (
                    <img src={deal.product.imageUrl} alt="" className={styles.dealImg} />
                  )}
                  <div className={styles.dealName}>{deal.product.name} - ₹{deal.product.basePrice}</div>
                </div>
                <div className={styles.actions}>
                  <button onClick={() => handleRemoveDeal(deal.id)} className={`${styles.btn} ${styles.btnDanger}`}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={styles.section}>
        <h3>Add New Deal</h3>
        <div className={styles.formGroup}>
          <input
            list="product-list"
            className={styles.input}
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            placeholder="Type to search and select a product by ID or Name..."
          />
          <datalist id="product-list">
            {products.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} - ₹{p.basePrice}
              </option>
            ))}
          </datalist>
          <button 
            onClick={handleAddDeal} 
            className={`${styles.btn} ${styles.btnPrimary}`}
            disabled={!selectedProductId}
          >
            Add to Deals
          </button>
        </div>
      </div>
    </div>
  );
}
