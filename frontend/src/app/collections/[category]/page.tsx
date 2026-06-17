"use client";

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import ContinuousBanner from '@/components/ContinuousBanner';
import SortDropdown from '@/components/SortDropdown';
import SubcategorySlider from '@/components/SubcategorySlider';
import SidebarFilter from '@/components/SidebarFilter';
import styles from './page.module.css';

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

interface Banner {
  id: number;
  imageUrl: string;
  linkUrl?: string;
}

interface Category {
  id: number;
  name: string;
  imageUrl?: string;
  parentId?: number;
}

interface FilterState {
  categories: number[];
  colors: string[];
  minPrice?: number;
  maxPrice?: number;
  minDiscount: number | null;
  sort?: string;
}

export default function CollectionsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const category = typeof params.category === 'string' ? params.category : 'all';

  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [subcategories, setSubcategories] = useState<Category[]>([]);
  const [availableColors, setAvailableColors] = useState<string[]>(['Gold', 'Pink', 'Green', 'Blue', 'Black', 'Purple', 'Red', 'White', 'Silver']);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    colors: [],
    minDiscount: null,
    sort: ''
  });

  // Fetch Banners
  useEffect(() => {
    fetch(`/api/collection-banners/collection/${category}`)
      .then(r => r.json())
      .then(data => setBanners(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [category]);

  // Fetch Subcategories (find categories where parent matches this category)
  useEffect(() => {
    fetch('/api/categories')
      .then(r => r.json())
      .then((data: Category[]) => {
        if (!Array.isArray(data)) {
          setSubcategories([]);
          return;
        }
        // Assume root categories are matched by name
        const rootCat = data.find(c => c.name.toLowerCase() === category.toLowerCase());
        if (rootCat) {
          const subs = data.filter(c => c.parentId === rootCat.id);
          setSubcategories(subs);
        } else {
          setSubcategories([]);
        }
      })
      .catch(() => {});
  }, [category]);

  // Fetch Products based on filters
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        
        // Add search parameter
        const searchKeyword = searchParams.get('search');
        if (searchKeyword) {
          queryParams.append('searchKeyword', searchKeyword);
        }

        queryParams.append('page', '0');
        queryParams.append('size', '40');
        
        if (category !== 'all') {
          queryParams.append('category', category);
        }
        
        if (filters.categories.length > 0) {
          queryParams.append('subcategories', filters.categories.join(','));
        }
        if (filters.colors.length > 0) {
          queryParams.append('colors', filters.colors.join(','));
        }
        if (filters.minPrice !== undefined) {
          queryParams.append('minPrice', filters.minPrice.toString());
        }
        if (filters.maxPrice !== undefined) {
          queryParams.append('maxPrice', filters.maxPrice.toString());
        }
        if (filters.minDiscount !== null) {
          queryParams.append('minDiscount', filters.minDiscount.toString());
        }
        if (filters.sort) {
          queryParams.append('sort', filters.sort);
        }

        const res = await fetch(`/api/products/advanced-search?${queryParams.toString()}`);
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
  }, [category, filters, searchParams]);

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

  const handleSubcategorySelect = (id: number | null) => {
    if (id === null) {
      setFilters({ ...filters, categories: [] });
    } else {
      setFilters({ ...filters, categories: [id] }); // Single select for top slider
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <ContinuousBanner banners={banners} />
      <div className={`${styles.container || ""} container`}>
        <div className={styles.layout}>
        <SidebarFilter 
          availableCategories={subcategories}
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
              categories={subcategories} 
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
