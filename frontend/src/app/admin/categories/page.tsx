"use client";

import { useEffect, useState } from 'react';
import styles from './page.module.css';

interface Category { id: number; name: string; description: string; imageUrl?: string; parentId?: number; }

// FIX [S5] — credentials: 'include' replaces Authorization header
// FIX [F3] — added delete button per category
// FIX [H7] — removed console.error
export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [parentId, setParentId] = useState<number | ''>('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchCategories = () => {
    fetch('/api/admin/categories', { credentials: 'include' })
      .then(r => r.json())
      .then(data => setCategories(data))
      .catch(() => {});
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleCreateOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    const url = editingId ? `/api/admin/categories/${editingId}` : '/api/admin/categories';
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, description, imageUrl, parentId: parentId || null }),
      });
      if (res.ok) {
        resetForm();
        fetchCategories();
      } else {
        const data = await res.json();
        setError(data.error || data.message || 'Failed to save category.');
      }
    } catch {
      setError('An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (c: Category) => {
    setEditingId(c.id);
    setName(c.name);
    setDescription(c.description || '');
    setImageUrl(c.imageUrl || '');
    setParentId(c.parentId || '');
    window.scrollTo(0, document.body.scrollHeight);
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setImageUrl('');
    setParentId('');
  };

  // FIX [F3] — delete category with conflict message from backend
  const handleDelete = async (id: number, catName: string) => {
    if (!confirm(`Delete category "${catName}"?`)) return;
    setDeleteError('');
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.status === 204) {
        setCategories(prev => prev.filter(c => c.id !== id));
      } else if (res.status === 409) {
        const data = await res.json();
        setDeleteError(data.error || 'Cannot delete — products still use this category.');
      } else {
        setDeleteError('Failed to delete category.');
      }
    } catch {
      setDeleteError('An error occurred.');
    }
  };

  return (
    <div>
      <h1 className={styles.pageTitle}>Categories</h1>

      {deleteError && <p style={{ color: '#e74c3c', marginBottom: '1rem' }}>{deleteError}</p>}

      <table className={styles.table}>
        <thead>
          <tr><th>ID</th><th>Image</th><th>Name</th><th>Parent</th><th>Description</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {categories.map(c => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.imageUrl ? <img src={c.imageUrl} alt={c.name} style={{width: 40, height: 40, borderRadius: '50%', objectFit: 'cover'}} /> : '—'}</td>
              <td>{c.name}</td>
              <td>{c.parentId ? categories.find(cat => cat.id === c.parentId)?.name || c.parentId : '—'}</td>
              <td>{c.description || '—'}</td>
              <td>
                <button
                  onClick={() => handleEdit(c)}
                  style={{ padding: '0.3rem 0.8rem', marginRight: '0.5rem', background: '#3498db', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(c.id, c.name)}
                  style={{ padding: '0.3rem 0.8rem', background: '#c0392b', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2rem' }}>
        <h2 className={styles.subtitle}>{editingId ? 'Edit Category' : 'Add Category'}</h2>
        {editingId && (
          <button onClick={resetForm} style={{ padding: '0.4rem 0.8rem', background: '#95a5a6', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Cancel Edit
          </button>
        )}
      </div>
      <form onSubmit={handleCreateOrUpdate} className={styles.form}>
        {error && <p className={styles.error}>{error}</p>}
        <div className={styles.formGroup}>
          <label>Name *</label>
          <input value={name} onChange={e => setName(e.target.value)} required className={styles.input} />
        </div>
        <div className={styles.formGroup}>
          <label>Description</label>
          <input value={description} onChange={e => setDescription(e.target.value)} className={styles.input} />
        </div>
        <div className={styles.formGroup}>
          <label>Image URL (for subcategory circles)</label>
          <input value={imageUrl} onChange={e => setImageUrl(e.target.value)} className={styles.input} placeholder="/assets/subcats/tops.jpg" />
        </div>
        <div className={styles.formGroup}>
          <label>Parent Category (leave blank if Root)</label>
          <select value={parentId} onChange={e => setParentId(e.target.value ? Number(e.target.value) : '')} className={styles.input}>
            <option value="">None (Root Category)</option>
            {categories.filter(c => c.id !== editingId).map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? 'Saving...' : (editingId ? 'Update Category' : 'Create Category')}
        </button>
      </form>
    </div>
  );
}
