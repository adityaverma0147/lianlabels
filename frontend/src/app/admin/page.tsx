"use client";

import { useEffect, useState } from 'react';
import styles from './page.module.css';

interface AdminStats {
  totalSales: number;
  activeOrders: number;
  totalProducts: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats>({
    totalSales: 0,
    activeOrders: 0,
    totalProducts: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/stats', { credentials: 'include' })
      .then(res => res.json())
      .then(data => setStats({
        totalSales: data.totalSales || 0,
        activeOrders: data.activeOrders || 0,
        totalProducts: data.totalProducts || 0
      }))
      .catch(err => console.error('Failed to load stats', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div>Loading dashboard...</div>;
  }

  return (
    <div>
      <h1 className={styles.pageTitle}>Dashboard</h1>
      <p className={styles.subtitle}>Welcome to the Lian Labels Admin Panel.</p>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <h3>Total Sales</h3>
          <p className={styles.statValue}>₹{stats.totalSales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
        <div className={styles.statCard}>
          <h3>Active Orders</h3>
          <p className={styles.statValue}>{stats.activeOrders}</p>
        </div>
        <div className={styles.statCard}>
          <h3>Products</h3>
          <p className={styles.statValue}>{stats.totalProducts}</p>
        </div>
      </div>
    </div>
  );
}
