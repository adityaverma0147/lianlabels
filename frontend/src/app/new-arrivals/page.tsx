"use client";

import { useEffect, useState } from 'react';
import ProductCard from '@/components/ProductCard';
import SidebarFilter from '@/components/SidebarFilter';
import SortDropdown from '@/components/SortDropdown';
import SubcategorySlider from '@/components/SubcategorySlider';
import styles from '../collections/[category]/page.module.css';

interface Product {
  id: number;
  name: string;
  basePrice: number;
  discountPrice?: number;
  discountPercent?: number;
  imageUrl: string;
  categoryName: string;
  averageRating?: number;
  reviewCount?: number;
  slug?: string;
}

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

export default function NewArrivalsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [availableColors] = useState<string[]>(['Gold', 'Pink', 'Green', 'Blue', 'Black', 'Purple', 'Red', 'White', 'Silver']);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    colors: [],
    minDiscount: null,
    sort: ''
  });

  // Fetch all root categories for filtering
  useEffect(() => {
    fetch('/api/categories')
      .then(r => r.json())
      .then((data: any[]) => {
        // Show all categories as options
        setCategories(data);
      })
      .catch(() => { });
  }, []);

  // Fetch Products based on filters and latest
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        let url = `/api/products/advanced-search?page=0&size=40&sort=createdAt,desc`;

        if (filters.categories.length > 0) {
          url += `&subcategories=${filters.categories.join(',')}`;
        }
        if (filters.colors.length > 0) {
          url += `&colors=${filters.colors.join(',')}`;
        }
        if (filters.minPrice !== undefined) {
          url += `&minPrice=${filters.minPrice}`;
        }
        if (filters.maxPrice !== undefined) {
          url += `&maxPrice=${filters.maxPrice}`;
        }
        if (filters.minDiscount !== null) {
          url += `&minDiscount=${filters.minDiscount}`;
        }
        if (filters.sort) {
          url = url.replace('sort=createdAt,desc', `sort=${filters.sort}`);
        }

        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          setProducts(data.content || []);
        }
      } catch {
        // silent fail
      } finally {
        setLoading(false);
      }
    };

    // Add a small debounce
    const timeout = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timeout);
  }, [filters]);

  const handleClearAll = () => {
    setFilters({
      categories: [],
      colors: [],
      minPrice: undefined,
      maxPrice: undefined,
      minDiscount: null,
      sort: ''
    });
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.heroPattern}>
        <h1 style={{ textAlign: 'center', margin: '0', padding: '2rem 0 2rem 0', fontSize: '2.5rem', fontWeight: '700', color: 'var(--text-color)' }}>
          NEW ARRIVALS
        </h1>
      </div>
      <div className={`${styles.container || ""} container`}>

        <div className={styles.layout}>
          <SidebarFilter
            availableCategories={categories}
            availableColors={availableColors}
            filters={filters}
            onFilterChange={setFilters}
            onClearAll={handleClearAll}
          />
          <div className={styles.mainContent}>
            <div className={styles.topBar}>
              <span className={styles.productCount}>
                {loading ? '...' : products.length} items found
              </span>
              <SortDropdown
                currentSort={filters.sort}
                onSortChange={(sort) => setFilters({ ...filters, sort })}
              />
            </div>

            <div className={styles.sliderSection}>
              <SubcategorySlider
                categories={categories}
                activeCategoryId={filters.categories.length === 1 ? filters.categories[0] : null}
                onSelectCategory={(id) => setFilters({ ...filters, categories: id ? [id] : [] })}
              />
            </div>

            <div className={styles.grid}>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className={styles.cardSkeleton}>
                    <div className={styles.imageWrapperSkeleton} />
                    <div className={styles.detailsSkeleton} />
                  </div>
                ))
              ) : products.length > 0 ? (
                products.map(product => (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    name={product.name}
                    basePrice={product.basePrice}
                    discountPrice={product.discountPrice}
                    discountPercent={product.discountPercent}
                    imageUrl={product.imageUrl}
                    averageRating={product.averageRating}
                    reviewCount={product.reviewCount}
                    slug={product.slug}
                  />
                ))
              ) : (
                <div className={styles.noProducts}>
                  <p>No products found matching your filters.</p>
                  <button onClick={handleClearAll} className={styles.clearBtnAlt}>Clear Filters</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
