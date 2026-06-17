"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu, X, Search, ShoppingBag, Heart, User } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import styles from './Header.module.css';

interface SearchResult {
  id: number;
  name: string;
  basePrice: number;
  discountPrice?: number;
  imageUrl: string;
  slug?: string;
}

interface SiteSettings {
  contactPhone: string;
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { cartItemsCount } = useCart();
  const { wishlistItemsCount } = useWishlist();

  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json())
      .then(data => setSiteSettings(data))
      .catch(() => console.error("Failed to load settings"));
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close search when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search fetch
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const timeoutId = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products/advanced-search?searchKeyword=${encodeURIComponent(searchQuery)}&size=5`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.content || []);
        }
      } catch (err) {
        console.error("Failed to fetch search results", err);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false);
      router.push(`/collections/all?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen);
    if (!isSearchOpen) {
      setTimeout(() => {
        document.getElementById('searchInputBox')?.focus();
      }, 100);
    }
  };

  return (
    <header className={`${styles.header} ${scrolled ? styles.headerScrolled : ''}`}>
      <Link href="/" className={styles.logo}>
        LIAN LABELS
      </Link>

      <nav className={`${styles.nav} ${isMobileMenuOpen ? styles.navOpen : ''}`}>
        <button className={styles.closeMenuBtn} onClick={() => setIsMobileMenuOpen(false)}>
          <X size={24} />
        </button>
        <Link href="/collections/clothes" className={styles.navLink} onClick={() => setIsMobileMenuOpen(false)}>Clothes</Link>
        <Link href="/collections/bags" className={styles.navLink} onClick={() => setIsMobileMenuOpen(false)}>Bags</Link>
        <Link href="/new-arrivals" className={styles.navLink} onClick={() => setIsMobileMenuOpen(false)}>New Arrivals</Link>
        <Link href="/world-of-lian-labels" className={styles.navLink} onClick={() => setIsMobileMenuOpen(false)}>World of Lian Labels</Link>
      </nav>

      <div className={styles.actions}>
        <button className={styles.hamburgerBtn} onClick={() => setIsMobileMenuOpen(true)}>
          <Menu size={24} />
        </button>
        {siteSettings?.contactPhone && (
          <div style={{ display: 'none' }} className={styles.contactPhoneDesktop}>
             {/* We can display the phone number here if needed, or just let it exist. */}
          </div>
        )}
        <div className={styles.searchContainer} ref={searchContainerRef}>
          <button className={styles.iconBtn} aria-label="Search" onClick={toggleSearch}>
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          
          <div className={`${styles.searchBarWrapper} ${isSearchOpen ? styles.isOpen : ''}`}>
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', width: '100%', alignItems: 'center' }}>
              <input
                id="searchInputBox"
                type="text"
                placeholder="Search products, categories..."
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="button" className={styles.searchCloseBtn} onClick={() => { setIsSearchOpen(false); setSearchQuery(''); }}>
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </form>
          </div>

          {isSearchOpen && searchResults.length > 0 && (
            <div className={styles.searchResultsDropdown}>
              {searchResults.map((product) => (
                <Link 
                  href={`/product/${product.slug || product.id}`} 
                  key={product.id} 
                  className={styles.searchResultItem}
                  onClick={() => setIsSearchOpen(false)}
                >
                  {product.imageUrl && (
                    <img src={product.imageUrl} alt={product.name} className={styles.searchResultImage} />
                  )}
                  <div className={styles.searchResultInfo}>
                    <p className={styles.searchResultName}>{product.name}</p>
                    <span className={styles.searchResultPrice}>
                      ₹{(product.discountPrice && product.discountPrice < product.basePrice ? product.discountPrice : product.basePrice).toFixed(0)}
                    </span>
                  </div>
                </Link>
              ))}
              <Link 
                href={`/collections/all?search=${encodeURIComponent(searchQuery)}`}
                className={styles.searchAllBtn}
                onClick={() => setIsSearchOpen(false)}
              >
                View all results
              </Link>
            </div>
          )}
        </div>

        <Link href="/account" className={styles.iconBtn} aria-label="Account">
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </Link>
        <Link href="/wishlist" className={styles.iconBtn} aria-label="Wishlist">
          <div className={styles.iconWrapper}>
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /></svg>
            {wishlistItemsCount > 0 && <span className={styles.badge}>{wishlistItemsCount}</span>}
          </div>
        </Link>
        <Link href="/cart" className={styles.iconBtn} aria-label="Cart">
          <div className={styles.iconWrapper}>
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {cartItemsCount > 0 && <span className={styles.badge}>{cartItemsCount}</span>}
          </div>
        </Link>
      </div>
    </header>
  );
}
