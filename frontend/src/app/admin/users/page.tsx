"use client";

import { useEffect, useState } from 'react';
import styles from './page.module.css';

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  role: string;
  status: string;
  createdAt: string;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filters & Sorting
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');

  const fetchUsers = () => {
    setLoading(true);
    
    const params = new URLSearchParams({
      page: '0',
      size: '100',
      sortBy,
      sortDir
    });
    
    if (search) params.append('search', search);
    if (status) params.append('status', status);

    fetch(`/api/admin/users?${params.toString()}`, { credentials: 'include' })
      .then(r => {
        if (!r.ok) throw new Error('Failed to fetch');
        return r.json();
      })
      .then(data => setUsers(data.content || []))
      .catch(() => setError('Failed to fetch users'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 300); // debounce search
    return () => clearTimeout(timer);
  }, [search, status, sortBy, sortDir]);

  const handleUpdateStatus = async (id: number, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/users/${id}/status?status=${newStatus}`, {
        method: 'PATCH',
        credentials: 'include',
      });
      if (res.ok) {
        setUsers(prev => prev.map(u => (u.id === id ? { ...u, status: newStatus } : u)));
      } else {
        alert('Failed to update status');
      }
    } catch (err) {
      alert('An error occurred');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to soft-delete this user? They will not be able to log in.')) return;
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setUsers(prev => prev.map(u => (u.id === id ? { ...u, status: 'DELETED' } : u)));
      } else {
        alert('Failed to delete user');
      }
    } catch (err) {
      alert('An error occurred');
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch(status) {
      case 'ACTIVE': return styles.badgeActive;
      case 'ON_HOLD': return styles.badgeHold;
      case 'BLOCKED': return styles.badgeBlocked;
      case 'DELETED': return styles.badgeDeleted;
      default: return '';
    }
  };

  return (
    <div className={`${styles.container} container`}>
      <div className={styles.header}>
        <h1 className={styles.pageTitle}>Users</h1>
      </div>

      <div className={styles.filters}>
        <input 
          type="text" 
          className={styles.searchInput}
          placeholder="Search by name or email..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        
        <select 
          className={styles.selectInput}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="ON_HOLD">On Hold</option>
          <option value="BLOCKED">Blocked</option>
          <option value="DELETED">Deleted</option>
        </select>

        <select 
          className={styles.selectInput}
          value={`${sortBy}-${sortDir}`}
          onChange={(e) => {
            const [b, d] = e.target.value.split('-');
            setSortBy(b);
            setSortDir(d);
          }}
        >
          <option value="createdAt-desc">Newest First</option>
          <option value="createdAt-asc">Oldest First</option>
          <option value="firstName-asc">Name (A-Z)</option>
          <option value="email-asc">Email (A-Z)</option>
        </select>
      </div>

      {error && <p style={{ color: 'red', marginBottom: '1rem' }}>{error}</p>}

      {loading ? (
        <p>Loading users...</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>User</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{u.firstName} {u.lastName}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>ID: {u.id}</div>
                  </td>
                  <td>
                    <div>{u.email}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{u.phoneNumber || 'N/A'}</div>
                  </td>
                  <td>{u.role.replace('ROLE_', '')}</td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`${styles.badge} ${getStatusBadgeClass(u.status)}`}>
                      {u.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    {u.role !== 'ROLE_ADMIN' && (
                      <div className={styles.actions}>
                        {u.status !== 'ACTIVE' && (
                          <button className={styles.btnAction} onClick={() => handleUpdateStatus(u.id, 'ACTIVE')}>Activate</button>
                        )}
                        {u.status !== 'ON_HOLD' && (
                          <button className={styles.btnAction} onClick={() => handleUpdateStatus(u.id, 'ON_HOLD')}>Hold</button>
                        )}
                        {u.status !== 'BLOCKED' && u.status !== 'DELETED' && (
                          <button className={`${styles.btnAction} ${styles.btnDanger}`} onClick={() => handleUpdateStatus(u.id, 'BLOCKED')}>Block</button>
                        )}
                        {u.status !== 'DELETED' && (
                          <button className={`${styles.btnAction} ${styles.btnDanger}`} onClick={() => handleDelete(u.id)}>Delete</button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>
                    No users found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
