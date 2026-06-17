"use client";

import { useEffect, useState } from 'react';
import ProductCard from '@/components/ProductCard';
import styles from './page.module.css';

interface RecentlyViewedItem {
  id: number;
  name: string;
  basePrice: number;
  discountPrice?: number;
  discountPercent?: number;
  imageUrl?: string;
  viewedAt: string;
  slug?: string;
}

export default function RecentlyViewedPage() {
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('recentlyViewed');
      if (stored) {
        let viewedList: RecentlyViewedItem[] = JSON.parse(stored);
        const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
        const now = new Date().getTime();
        
        viewedList = viewedList.filter(item => {
          const viewedTime = new Date(item.viewedAt).getTime();
          return (now - viewedTime) <= TWENTY_FOUR_HOURS;
        });

        // Store back filtered list
        localStorage.setItem('recentlyViewed', JSON.stringify(viewedList));
        setRecentlyViewed(viewedList);
      }
    } catch {}
    setLoading(false);
  }, []);

  const handleClearHistory = () => {
    localStorage.removeItem('recentlyViewed');
    setRecentlyViewed([]);
  };

  return (
    <div className={`${styles.container || ""} container`}>
      <div className={styles.header}>
        <h1 className={styles.title}>Recently Viewed</h1>
        {recentlyViewed.length > 0 && (
          <button className={styles.clearBtn} onClick={handleClearHistory}>
            Clear History
          </button>
        )}
      </div>

      <div className={styles.grid}>
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.skeletonCard}>
              <div className={styles.skeletonImage} />
              <div className={styles.skeletonText} style={{ width: '80%' }} />
              <div className={styles.skeletonText} style={{ width: '50%' }} />
            </div>
          ))
        ) : recentlyViewed.length > 0 ? (
          recentlyViewed.map(item => (
            <div key={item.id} className={styles.cardWrapper}>
              <ProductCard
                id={item.id}
                name={item.name}
                basePrice={item.basePrice}
                discountPrice={item.discountPrice}
                discountPercent={item.discountPercent}
                imageUrl={item.imageUrl}
                slug={item.slug}
              />
            </div>
          ))
        ) : (
          <div className={styles.emptyState}>
            <p>You haven't viewed any products yet.</p>
            <a href="/collections/all" className={styles.continueBtn}>Continue Shopping</a>
          </div>
        )}
      </div>
    </div>
  );
}
