"use client";

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import styles from './layout.module.css';

// FIX [S5] — admin auth guard now checks userEmail + userRoles stored by login page
// The raw JWT is in an HttpOnly cookie and cannot be read from JS
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const rolesStr = localStorage.getItem('userRoles');
    const email = localStorage.getItem('userEmail');

    if (!email || !rolesStr) {
      router.push('/login');
      return;
    }

    try {
      const roles = JSON.parse(rolesStr);
      if (roles.includes('ROLE_ADMIN') || roles.includes('ROLE_SUPER_ADMIN')) {
        setAuthorized(true);
      } else {
        router.push('/');
      }
    } catch {
      router.push('/login');
    }
  }, [router]);

  if (!authorized) {
    return <div className={styles.loading}>Verifying access...</div>;
  }

  return (
    <div className={styles.adminContainer}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <h3>Admin Panel</h3>
        </div>
        <nav className={styles.nav}>
          <Link href="/admin" className={`${styles.navLink} ${pathname === '/admin' ? styles.active : ''}`}>Dashboard</Link>
          <Link href="/admin/products" className={`${styles.navLink} ${pathname.startsWith('/admin/products') ? styles.active : ''}`}>Products</Link>
          <Link href="/admin/categories" className={`${styles.navLink} ${pathname.startsWith('/admin/categories') ? styles.active : ''}`}>Categories</Link>
          <Link href="/admin/collection-banners" className={`${styles.navLink} ${pathname.startsWith('/admin/collection-banners') ? styles.active : ''}`}>Banners</Link>
          <Link href="/admin/deals" className={`${styles.navLink} ${pathname.startsWith('/admin/deals') ? styles.active : ''}`}>Featured Deals</Link>
          <Link href="/admin/eoss" className={`${styles.navLink} ${pathname.startsWith('/admin/eoss') ? styles.active : ''}`}>EOSS List</Link>
          <Link href="/admin/users" className={`${styles.navLink} ${pathname.startsWith('/admin/users') ? styles.active : ''}`}>Users</Link>
          <Link href="/admin/settings" className={`${styles.navLink} ${pathname.startsWith('/admin/settings') ? styles.active : ''}`}>Hero Section & Settings</Link>
        </nav>
      </aside>
      <main className={styles.mainContent}>
        {children}
      </main>
    </div>
  );
}
