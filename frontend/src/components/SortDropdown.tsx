"use client";
import { useState, useRef, useEffect } from 'react';
import styles from './SortDropdown.module.css';

interface SortDropdownProps {
  currentSort?: string;
  onSortChange: (sortVal: string) => void;
}

const SORT_OPTIONS = [
  { label: 'Recommended', value: '' },
  { label: "What's New", value: 'createdAt,desc' },
  { label: 'Popularity', value: 'reviewCount,desc' },
  { label: 'Better Discount', value: 'discountPercent,desc' },
  { label: 'Price: High to Low', value: 'discountPrice,desc' },
  { label: 'Price: Low to High', value: 'discountPrice,asc' },
  { label: 'Customer Rating', value: 'averageRating,desc' }
];

export default function SortDropdown({ currentSort = '', onSortChange }: SortDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = SORT_OPTIONS.find(opt => opt.value === currentSort) || SORT_OPTIONS[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={styles.container} ref={dropdownRef}>
      <button 
        className={styles.trigger} 
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className={styles.label}>Sort by : </span>
        <span className={styles.value}>{selectedOption.label}</span>
        <svg 
          className={`${styles.icon} ${isOpen ? styles.open : ''}`} 
          width="12" 
          height="12" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>

      {isOpen && (
        <ul className={styles.menu} role="listbox">
          {SORT_OPTIONS.map((option) => (
            <li 
              key={option.value}
              className={`${styles.item} ${currentSort === option.value ? styles.selected : ''}`}
              onClick={() => {
                onSortChange(option.value);
                setIsOpen(false);
              }}
              role="option"
              aria-selected={currentSort === option.value}
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
