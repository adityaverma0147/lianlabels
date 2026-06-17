"use client";
import { useState, useEffect } from 'react';
import styles from './ContinuousBanner.module.css';

interface Banner {
  id: number;
  imageUrl: string;
  linkUrl?: string;
}

export default function ContinuousBanner({ banners }: { banners: Banner[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!banners || !Array.isArray(banners) || banners.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 2000); // Stays for 2 seconds

    return () => clearInterval(interval);
  }, [banners]);

  if (!banners || !Array.isArray(banners) || banners.length === 0) return null;

  return (
    <div className={styles.bannerContainer}>
      {banners.map((banner, index) => (
        <div 
          key={`${banner.id}-${index}`} 
          className={`${styles.bannerSlide} ${index === currentIndex ? styles.active : ''}`}
        >
          {banner.linkUrl ? (
            <a href={banner.linkUrl} style={{ width: '100%', height: '100%', display: 'block' }}>
              <img src={banner.imageUrl} alt="banner" className={styles.bannerImage} />
            </a>
          ) : (
            <img src={banner.imageUrl} alt="banner" className={styles.bannerImage} />
          )}
        </div>
      ))}
    </div>
  );
}
