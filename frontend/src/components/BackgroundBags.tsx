import React from 'react';
import styles from './BackgroundBags.module.css';

const ShoppingBagIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M13.5 1.5c-.314 0-.611.168-.787.445l-1.044 1.635H12.33l-1.044-1.635a.933.933 0 00-.787-.445H5.25a.75.75 0 000 1.5h4.636l1.248 1.954c.264.412.748.646 1.248.646h.236c.5 0 .984-.234 1.248-.646l1.248-1.954h4.636a.75.75 0 000-1.5h-5.25z" />
    <path fillRule="evenodd" d="M2.25 5.25a3 3 0 013-3h13.5a3 3 0 013 3V15a3 3 0 01-3 3h-3v.75a.75.75 0 01-1.5 0v-.75h-4.5v.75a.75.75 0 01-1.5 0v-.75h-3a3 3 0 01-3-3V5.25zm1.5 0v9.75a1.5 1.5 0 001.5 1.5h13.5a1.5 1.5 0 001.5-1.5V5.25a1.5 1.5 0 00-1.5-1.5H5.25a1.5 1.5 0 00-1.5 1.5z" clipRule="evenodd" />
    <path d="M7.5 8.25a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75z" />
  </svg>
);

// A simple and elegant shopping bag SVG
const ElegantBagIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
  >
    <path fillRule="evenodd" d="M7.5 6v.75H5.513c-.96 0-1.764.724-1.865 1.679l-1.263 12A1.875 1.875 0 004.25 22.5h15.5a1.875 1.875 0 001.865-2.071l-1.263-12a1.875 1.875 0 00-1.865-1.679H16.5V6a4.5 4.5 0 10-9 0zM12 3a3 3 0 00-3 3v.75h6V6a3 3 0 00-3-3zm-3 8.25a3 3 0 106 0v-.75a.75.75 0 011.5 0v.75a4.5 4.5 0 11-9 0v-.75a.75.75 0 011.5 0v.75z" clipRule="evenodd" />
  </svg>
);

const ParcelIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 100 100" 
    fill="currentColor" 
    className={className}
  >
    <rect x="10" y="20" width="80" height="60" rx="4" fill="currentColor" opacity="0.8" />
    <rect x="40" y="20" width="20" height="60" fill="currentColor" opacity="0.4" />
    <rect x="25" y="40" width="50" height="20" rx="2" fill="var(--bg-color)" opacity="0.9" />
    <text x="50" y="54" fontSize="14" fontWeight="800" fill="currentColor" textAnchor="middle" letterSpacing="3" fontFamily="sans-serif">LIAN</text>
  </svg>
);

const CartIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
  >
    <path d="M2.25 2.25a.75.75 0 000 1.5h1.386c.17 0 .318.114.362.278l2.558 9.592a3.752 3.752 0 00-2.806 3.63c0 .414.336.75.75.75h15.75a.75.75 0 000-1.5H5.378A2.25 2.25 0 017.5 15h11.218a.75.75 0 00.674-.421 60.358 60.358 0 002.96-7.228.75.75 0 00-.525-.965A60.864 60.864 0 005.68 4.509l-.232-.867A1.875 1.875 0 003.636 2.25H2.25zM3.75 20.25a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0zM16.5 20.25a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0z" />
  </svg>
);

export default function BackgroundBags() {
  return (
    <div className={styles.bagsContainer}>
      <ElegantBagIcon className={`${styles.bag} ${styles.bag1}`} />
      <ParcelIcon className={`${styles.parcel} ${styles.parcel1}`} />
      <CartIcon className={`${styles.cart} ${styles.cart1}`} />
      <ElegantBagIcon className={`${styles.bag} ${styles.bag2}`} />
      <ParcelIcon className={`${styles.parcel} ${styles.parcel2}`} />
      <CartIcon className={`${styles.cart} ${styles.cart2}`} />
      <ElegantBagIcon className={`${styles.bag} ${styles.bag3}`} />
      <ParcelIcon className={`${styles.parcel} ${styles.parcel3}`} />
      <ElegantBagIcon className={`${styles.bag} ${styles.bag4}`} />
      <CartIcon className={`${styles.cart} ${styles.cart3}`} />
      <ElegantBagIcon className={`${styles.bag} ${styles.bag5}`} />
      <CartIcon className={`${styles.cart} ${styles.cart4}`} />
      <ElegantBagIcon className={`${styles.bag} ${styles.bag6}`} />
    </div>
  );
}
