"use client";

import styles from './SubcategorySlider.module.css';
import { useRef } from 'react';

interface Category {
  id: number;
  name: string;
  imageUrl?: string;
  parentId?: number;
}

interface SubcategorySliderProps {
  categories: Category[];
  activeCategoryId: number | null;
  onSelectCategory: (id: number | null) => void;
}

export default function SubcategorySlider({ categories, activeCategoryId, onSelectCategory }: SubcategorySliderProps) {
  const sliderRef = useRef<HTMLDivElement>(null);

  if (!categories || categories.length === 0) return null;

  return (
    <div className={styles.sliderContainer}>
      <div className={styles.slider} ref={sliderRef}>
        {categories.map((cat) => {
          const isActive = activeCategoryId === cat.id;
          return (
            <div 
              key={cat.id} 
              className={`${styles.circleWrapper} ${isActive ? styles.active : ''}`}
              onClick={() => onSelectCategory(isActive ? null : cat.id)}
            >
              <div className={styles.imageContainer}>
                <img 
                  src={cat.imageUrl || '/assets/placeholder-circle.png'} 
                  alt={cat.name} 
                  className={styles.circleImage}
                  onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/80/f5f5f5/a0a0a0?text=Pic'; }}
                />
              </div>
              <span className={styles.categoryName}>{cat.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
