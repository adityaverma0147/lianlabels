"use client";

import { useState, useEffect } from 'react';
import styles from '../deals/page.module.css';

interface Product {
  id: number;
  name: string;
  basePrice: number;
  imageUrl?: string;
}

interface EossProduct {
  id: number;
  productId: number;
  productName: string;
  productBasePrice: number;
  productMainImage?: string;
}

export default function EossAdmin() {
  const [eossList, setEossList] = useState<EossProduct[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEossList();
    fetchProducts();
  }, []);

  const fetchEossList = async () => {
    try {
      const res = await fetch('/api/admin/eoss', {
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      if (!res.ok) throw new Error('Failed to fetch EOSS products');
      const data = await res.json();
      setEossList(data);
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

  const handleAddProduct = async () => {
    if (!selectedProductId) return;

    try {
      const res = await fetch(`/api/admin/eoss/${selectedProductId}`, {
        method: 'POST'
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to add product to EOSS');
      }
      
      setSelectedProductId("");
      fetchEossList();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRemoveProduct = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/eoss/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to remove product from EOSS');
      fetchEossList();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className={`${styles.container || ""} container`}>
      <h1 className={styles.pageTitle}>End of Season Sale (EOSS)</h1>
      <p className={styles.subtitle}>Manage the products eligible to appear in the EOSS section on the homepage.</p>

      {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

      <div className={styles.section}>
        <h3>Eligible Products ({eossList.length})</h3>
        {eossList.length === 0 ? (
          <p style={{ marginTop: '1rem', color: '#666' }}>No products in EOSS list yet.</p>
        ) : (
          <div className={styles.dealsList} style={{ marginTop: '1rem' }}>
            {eossList.map((item) => (
              <div key={item.id} className={styles.dealCard}>
                <div className={styles.dealInfo}>
                  {item.productMainImage && (
                    <img src={item.productMainImage} alt="" className={styles.dealImg} />
                  )}
                  <div className={styles.dealName}>{item.productName} - ₹{item.productBasePrice}</div>
                </div>
                <div className={styles.actions}>
                  <button onClick={() => handleRemoveProduct(item.id)} className={`${styles.btn} ${styles.btnDanger}`}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={styles.section}>
        <h3>Add Product to EOSS</h3>
        <div className={styles.formGroup}>
          <input
            list="eoss-product-list"
            className={styles.input}
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            placeholder="Type to search and select a product by ID or Name..."
          />
          <datalist id="eoss-product-list">
            {products.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} - ₹{p.basePrice}
              </option>
            ))}
          </datalist>
          <button 
            onClick={handleAddProduct} 
            className={`${styles.btn} ${styles.btnPrimary}`}
            disabled={!selectedProductId}
          >
            Add to EOSS
          </button>
        </div>
      </div>
    </div>
  );
}
