"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import Image from 'next/image';

interface Product {
  id: number;
  name: string;
  basePrice: number;
  discountPrice: number | null;
  categoryName: string;
  imageUrl: string;
  published: boolean;
  totalStockQuantity: number;
  averageRating: number;
}

export default function AdminProducts() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState<{id: number, name: string}[]>([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');

  const fetchProducts = () => {
    setLoading(true);
    let url = '/api/admin/products?page=0&size=100';
    if (search) url += `&search=${encodeURIComponent(search)}`;
    if (categoryId) url += `&categoryId=${categoryId}`;

    fetch(url, { credentials: 'include' })
      .then(r => r.json())
      .then(data => setProducts(data.content || []))
      .catch(() => setError('Failed to fetch products'))
      .finally(() => setLoading(false));
  };

  const fetchCategories = () => {
    fetch('/api/categories', { credentials: 'include' })
      .then(r => r.json())
      .then(data => setCategories(data || []))
      .catch(() => console.error('Failed to fetch categories'));
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, categoryId]);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    setError('');
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setProducts(prev => prev.filter(p => p.id !== id));
      } else {
        setError('Failed to delete product.');
      }
    } catch {
      setError('An error occurred while deleting.');
    }
  };

  const handleToggleStock = async (id: number) => {
    setError('');
    try {
      const res = await fetch(`/api/admin/products/${id}/stock`, {
        method: 'PATCH',
        credentials: 'include',
      });
      if (res.ok) {
        const updated = await res.json();
        setProducts(prev => prev.map(p => (p.id === id ? { ...p, totalStockQuantity: updated.totalStockQuantity } : p)));
      } else {
        setError('Failed to toggle stock.');
      }
    } catch {
      setError('An error occurred while toggling stock.');
    }
  };

  const handleTogglePublish = async (id: number) => {
    setError('');
    try {
      const res = await fetch(`/api/admin/products/${id}/publish`, {
        method: 'PATCH',
        credentials: 'include',
      });
      if (res.ok) {
        const updated = await res.json();
        setProducts(prev => prev.map(p => (p.id === id ? { ...p, published: updated.published } : p)));
      } else {
        setError('Failed to toggle publish status.');
      }
    } catch {
      setError('An error occurred while toggling publish status.');
    }
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading products...</div>;

  return (
    <div>
      <div className={styles.header}>
        <h1 className={styles.pageTitle}>Products</h1>
        <Link href="/admin/products/new" className={styles.btnPrimary}>+ Add Product</Link>
      </div>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <input 
          type="text" 
          placeholder="Search products..." 
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ padding: '0.75rem', borderRadius: '4px', border: '1px solid #ddd', flex: 1 }}
        />
        <select 
          value={categoryId} 
          onChange={e => setCategoryId(e.target.value)}
          style={{ padding: '0.75rem', borderRadius: '4px', border: '1px solid #ddd', minWidth: '200px' }}
        >
          <option value="">All Categories</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {error && <p style={{ color: 'red', marginBottom: '1rem' }}>{error}</p>}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Rating</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td>
                  <div style={{ width: '40px', height: '40px', position: 'relative', background: '#333', borderRadius: '4px', overflow: 'hidden' }}>
                    {p.imageUrl && <Image src={p.imageUrl} alt={p.name} fill style={{ objectFit: 'cover' }} unoptimized />}
                  </div>
                </td>
                <td style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {p.name}
                </td>
                <td>{p.categoryName}</td>
                <td>
                  ${(p.discountPrice || p.basePrice)?.toFixed(2)}
                  {p.discountPrice && p.discountPrice < p.basePrice && (
                    <span style={{ fontSize: '0.8rem', color: '#888', textDecoration: 'line-through', marginLeft: '4px' }}>
                      ${p.basePrice?.toFixed(2)}
                    </span>
                  )}
                </td>
                <td>
                  <span style={{ color: p.totalStockQuantity > 0 ? '#4CAF50' : '#F44336', fontWeight: 500 }}>
                    {p.totalStockQuantity > 0 ? `${p.totalStockQuantity} in stock` : 'Out of Stock'}
                  </span>
                </td>
                <td>
                  <span style={{
                    padding: '0.2rem 0.5rem',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    background: p.published ? '#4CAF50' : '#666',
                    color: '#fff'
                  }}>
                    {p.published ? 'Published' : 'Hidden'}
                  </span>
                </td>
                <td>{p.averageRating?.toFixed(1) || '0.0'} ★</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className={styles.btnEdit} onClick={() => router.push(`/admin/products/${p.id}/edit`)}>Edit</button>
                    <button className={styles.btnEdit} onClick={() => handleTogglePublish(p.id)}>
                      {p.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button className={styles.btnEdit} onClick={() => handleToggleStock(p.id)} disabled={p.totalStockQuantity === 0}>
                      Mark Out of Stock
                    </button>
                    <button className={styles.btnDelete} onClick={() => handleDelete(p.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
