"use client";

import { useEffect, useState } from 'react';
import styles from './page.module.css';

interface CollectionBanner {
  id: number;
  collectionName: string;
  imageUrl: string;
  linkUrl: string;
  sortOrder: number;
}

export default function AdminCollectionBanners() {
  const [banners, setBanners] = useState<CollectionBanner[]>([]);
  const [collectionName, setCollectionName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [sortOrder, setSortOrder] = useState<number | ''>('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchBanners = () => {
    fetch('/api/collection-banners', { credentials: 'include' })
      .then(r => r.json())
      .then(data => setBanners(data))
      .catch(() => {});
  };

  useEffect(() => { fetchBanners(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/collection-banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ 
          collectionName, 
          imageUrl, 
          linkUrl, 
          sortOrder: sortOrder || 0 
        }),
      });
      if (res.ok) {
        setCollectionName('');
        setImageUrl('');
        setLinkUrl('');
        setSortOrder('');
        fetchBanners();
      } else {
        const data = await res.json();
        setError(data.error || data.message || 'Failed to save banner.');
      }
    } catch {
      setError('An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this banner?')) return;
    try {
      const res = await fetch(`/api/collection-banners/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok || res.status === 204) {
        setBanners(prev => prev.filter(b => b.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div>
      <h1 className={styles.pageTitle}>Collection Banners</h1>
      <p style={{marginBottom: '2rem'}}>
        These banners are displayed in a continuous scrolling carousel on category pages (e.g., "Clothes", "Bags").
      </p>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Collection Name</th>
            <th>Image</th>
            <th>Sort Order</th>
            <th>Link</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {banners.map(b => (
            <tr key={b.id}>
              <td>{b.id}</td>
              <td>{b.collectionName}</td>
              <td><img src={b.imageUrl} alt="banner" style={{height: 40, width: 'auto'}} /></td>
              <td>{b.sortOrder}</td>
              <td>{b.linkUrl || '—'}</td>
              <td>
                <button
                  onClick={() => handleDelete(b.id)}
                  style={{ padding: '0.3rem 0.8rem', background: '#c0392b', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {banners.length === 0 && (
            <tr><td colSpan={6} style={{textAlign: 'center', opacity: 0.6}}>No banners found</td></tr>
          )}
        </tbody>
      </table>

      <h2 className={styles.subtitle} style={{ marginTop: '2rem' }}>Add Banner</h2>
      <form onSubmit={handleCreate} className={styles.form}>
        {error && <p className={styles.error}>{error}</p>}
        
        <div className={styles.formGroup}>
          <label>Collection Name *</label>
          <input 
            value={collectionName} 
            onChange={e => setCollectionName(e.target.value)} 
            required 
            className={styles.input} 
            placeholder="e.g. Clothes, Bags"
          />
        </div>
        
        <div className={styles.formGroup}>
          <label>Image URL *</label>
          <input 
            value={imageUrl} 
            onChange={e => setImageUrl(e.target.value)} 
            required 
            className={styles.input} 
            placeholder="/assets/banners/summer.jpg"
          />
        </div>

        <div className={styles.formGroup}>
          <label>Link URL</label>
          <input 
            value={linkUrl} 
            onChange={e => setLinkUrl(e.target.value)} 
            className={styles.input} 
            placeholder="/collections/sale"
          />
        </div>

        <div className={styles.formGroup}>
          <label>Sort Order</label>
          <input 
            type="number"
            value={sortOrder} 
            onChange={e => setSortOrder(e.target.value ? Number(e.target.value) : '')} 
            className={styles.input} 
            placeholder="0"
          />
        </div>

        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? 'Saving...' : 'Create Banner'}
        </button>
      </form>
    </div>
  );
}
