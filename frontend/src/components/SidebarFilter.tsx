"use client";

import { useState, useEffect } from 'react';
import { X, SlidersHorizontal } from 'lucide-react';
import styles from './SidebarFilter.module.css';

interface Category {
  id: number;
  name: string;
}

interface FilterState {
  categories: number[];
  colors: string[];
  minPrice?: number;
  maxPrice?: number;
  minDiscount: number | null;
  sort?: string;
}

interface SidebarFilterProps {
  availableCategories: Category[];
  availableColors: string[];
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  onClearAll: () => void;
}

const DISCOUNT_OPTIONS = [10, 20, 30, 40, 50, 60, 70, 80, 90];

export default function SidebarFilter({
  availableCategories,
  availableColors,
  filters,
  onFilterChange,
  onClearAll
}: SidebarFilterProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleCategoryToggle = (id: number) => {
    const newCats = filters.categories.includes(id)
      ? filters.categories.filter(c => c !== id)
      : [...filters.categories, id];
    onFilterChange({ ...filters, categories: newCats });
  };

  const handleColorToggle = (color: string) => {
    const newColors = filters.colors.includes(color)
      ? filters.colors.filter(c => c !== color)
      : [...filters.colors, color];
    onFilterChange({ ...filters, colors: newColors });
  };

  const handleDiscountChange = (val: number) => {
    onFilterChange({ ...filters, minDiscount: filters.minDiscount === val ? null : val });
  };

  // Simple price range using min and max inputs
  const handlePriceChange = (type: 'min' | 'max', value: string) => {
    const num = value ? Number(value) : undefined;
    onFilterChange({ 
      ...filters, 
      minPrice: type === 'min' ? num : filters.minPrice,
      maxPrice: type === 'max' ? num : filters.maxPrice
    });
  };

  return (
    <>
      <button className={styles.mobileToggleBtn} onClick={() => setIsOpen(true)}>
        <SlidersHorizontal size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
        SHOW FILTERS
      </button>

      {isOpen && <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 999 }} onClick={() => setIsOpen(false)} />}

      <div className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}>
        <div className={styles.header}>
          <h3>FILTERS</h3>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button onClick={onClearAll} className={styles.clearBtn}>CLEAR ALL</button>
            <button onClick={() => setIsOpen(false)} className={styles.closeDrawerBtn}>
              <X size={24} />
            </button>
          </div>
        </div>

      {availableCategories && availableCategories.length > 0 && (
        <div className={styles.filterSection}>
          <h4 className={styles.sectionTitle}>CATEGORIES</h4>
          <div className={styles.checkboxList}>
            {availableCategories.map(c => (
              <label key={c.id} className={styles.checkboxLabel}>
                <input 
                  type="checkbox" 
                  checked={filters.categories.includes(c.id)}
                  onChange={() => handleCategoryToggle(c.id)}
                />
                <span className={styles.checkboxText}>{c.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className={styles.filterSection}>
        <h4 className={styles.sectionTitle}>PRICE</h4>
        <div className={styles.priceRange}>
          <input 
            type="number" 
            placeholder="Min ₹" 
            value={filters.minPrice || ''} 
            onChange={(e) => handlePriceChange('min', e.target.value)}
            className={styles.priceInput}
          />
          <span>-</span>
          <input 
            type="number" 
            placeholder="Max ₹" 
            value={filters.maxPrice || ''} 
            onChange={(e) => handlePriceChange('max', e.target.value)}
            className={styles.priceInput}
          />
        </div>
      </div>

      {availableColors && availableColors.length > 0 && (
        <div className={styles.filterSection}>
          <h4 className={styles.sectionTitle}>COLOR</h4>
          <div className={styles.checkboxList}>
            {availableColors.map(color => (
              <label key={color} className={styles.checkboxLabel}>
                <input 
                  type="checkbox" 
                  checked={filters.colors.includes(color)}
                  onChange={() => handleColorToggle(color)}
                />
                <span className={styles.colorSwatch} style={{ backgroundColor: color }}></span>
                <span className={styles.checkboxText}>{color}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className={styles.filterSection}>
        <h4 className={styles.sectionTitle}>DISCOUNT RANGE</h4>
        <div className={styles.radioList}>
          {DISCOUNT_OPTIONS.map(d => (
            <label key={d} className={styles.radioLabel}>
              <input 
                type="radio" 
                name="discount"
                checked={filters.minDiscount === d}
                onChange={() => handleDiscountChange(d)}
                onClick={() => handleDiscountChange(d)} // Allow unchecking
              />
              <span className={styles.radioText}>{d}% and above</span>
            </label>
          ))}
        </div>
      </div>
      </div>
    </>
  );
}
