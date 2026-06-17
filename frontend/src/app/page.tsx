"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import ProductCard from '@/components/ProductCard';
import styles from "./page.module.css";

interface Product {
  id: number;
  name: string;
  description: string;
  basePrice: number;
  discountPrice?: number;
  discountPercent?: number;
  imageUrl: string;
  categoryName: string;
  averageRating?: number;
  reviewCount?: number;
  slug?: string;
}

interface FeaturedDeal {
  id: number;
  displayOrder: number;
  product: Product;
}

interface HeroImage {
  id: number;
  imageUrl: string;
  title: string;
  subtitle: string;
  linkUrl: string;
}

interface EossProduct {
  id: number;
  productId: number;
  productName: string;
  productBasePrice: number;
  productDiscountPrice?: number;
  productMainImage?: string;
  productSlug?: string;
}

interface RecentlyViewedItem {
  id: number;
  name: string;
  basePrice: number;
  discountPrice?: number;
  imageUrl?: string;
  slug?: string;
  viewedAt: string;
}

export default function Home() {
  const [deals, setDeals] = useState<FeaturedDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroImages, setHeroImages] = useState<HeroImage[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  const [eossList, setEossList] = useState<EossProduct[]>([]);
  const [displayedEoss, setDisplayedEoss] = useState<EossProduct[]>([]);

  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedItem[]>([]);

  // Discover More State
  const [discoverProducts, setDiscoverProducts] = useState<Product[]>([]);
  const [loadingDiscover, setLoadingDiscover] = useState(false);
  const [hasMoreDiscover, setHasMoreDiscover] = useState(true);
  const observerRef = useRef<HTMLDivElement>(null);
  
  // Lazy loading observer
  useEffect(() => {
    if (!hasMoreDiscover) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !loadingDiscover && discoverProducts.length < 20 && hasMoreDiscover) {
        fetchMoreDiscover();
      }
    }, { threshold: 0.1 });

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => observer.disconnect();
  }, [loadingDiscover, discoverProducts.length, hasMoreDiscover]);

  const fetchMoreDiscover = useCallback(async () => {
    if (loadingDiscover || discoverProducts.length >= 20 || !hasMoreDiscover) return;
    setLoadingDiscover(true);
    
    try {
      const excludeParam = discoverProducts.length > 0 
        ? `?exclude=${discoverProducts.map(p => p.id).join(',')}&count=4` 
        : `?count=4`;
      
      const res = await fetch(`/api/products/random${excludeParam}`);
      if (res.ok) {
        const newProducts = await res.json();
        if (newProducts.length === 0) {
          // No more products in the database
          setHasMoreDiscover(false);
        } else {
          setDiscoverProducts(prev => [...prev, ...newProducts]);
          // If we got fewer than requested, the DB is exhausted
          if (newProducts.length < 4) {
            setHasMoreDiscover(false);
          }
        }
      } else {
        setHasMoreDiscover(false);
      }
    } catch (e) {
      console.error('Failed to fetch discover products', e);
      setHasMoreDiscover(false);
    } finally {
      setLoadingDiscover(false);
    }
  }, [discoverProducts, loadingDiscover, hasMoreDiscover]);

  useEffect(() => {
    // Read and filter recently viewed from local storage
    try {
      const stored = localStorage.getItem('recentlyViewed');
      if (stored) {
        let viewedList: RecentlyViewedItem[] = JSON.parse(stored);

        // 24 hours in milliseconds
        const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
        const now = new Date().getTime();

        // Filter out items older than 24 hours
        viewedList = viewedList.filter(item => {
          const viewedTime = new Date(item.viewedAt).getTime();
          return (now - viewedTime) <= TWENTY_FOUR_HOURS;
        });

        // Update local storage with cleaned list
        localStorage.setItem('recentlyViewed', JSON.stringify(viewedList));

        // Take top 4 for the homepage
        setRecentlyViewed(viewedList.slice(0, 4));
      }
    } catch (e) {
      console.error('Failed to parse recently viewed', e);
    }
  }, []);

  useEffect(() => {
    // Fetch products, hero images, and EOSS from the backend
    const fetchData = async () => {
      try {
        const [dealsRes, heroRes, eossRes] = await Promise.all([
          fetch('/api/featured-deals'),
          fetch('/api/hero-images'),
          fetch('/api/eoss')
        ]);

        if (dealsRes.ok) {
          const data = await dealsRes.json();
          setDeals(data);
        }

        if (heroRes.ok) {
          const heroData = await heroRes.json();
          setHeroImages(heroData);
        }

        if (eossRes.ok) {
          const eossData = await eossRes.json();
          setEossList(eossData);
          setDisplayedEoss(eossData.slice(0, 5));
        }
      } catch {
        // FIX [H7] — silent fail; no internal info leaked to browser console
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Shuffle EOSS every 3 seconds
  useEffect(() => {
    if (eossList.length <= 5) return; // Only shuffle if we have more than 5 items

    const interval = setInterval(() => {
      setDisplayedEoss((currentDisplayed) => {
        // Simple random shuffle
        const shuffled = [...eossList].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, 5);
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [eossList]);

  useEffect(() => {
    if (heroImages.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [heroImages]);

  return (
    <div className={styles.main}>
      {/* Hero Section */}
      <section className={styles.hero}>
        {loading ? (
          <div className={`${styles.heroSlide} ${styles.active}`}>
            <div className={styles.heroImage} style={{ background: 'var(--surface-color)', animation: 'pulse 1.5s infinite ease-in-out' }} />
            <div className={`${styles.heroContent}`}>
              <div style={{ width: '400px', height: '60px', backgroundColor: 'var(--border-color)', marginBottom: '1rem', animation: 'pulse 1.5s infinite ease-in-out' }} />
              <div style={{ width: '300px', height: '20px', backgroundColor: 'var(--border-color)', marginBottom: '3rem', animation: 'pulse 1.5s infinite ease-in-out' }} />
              <div style={{ width: '150px', height: '40px', backgroundColor: 'var(--border-color)', animation: 'pulse 1.5s infinite ease-in-out' }} />
            </div>
          </div>
        ) : heroImages.length > 0 ? (
          heroImages.map((hero, index) => (
            <div
              key={hero.id}
              className={`${styles.heroSlide} ${index === currentSlide ? styles.active : ''}`}
            >
              <div
                className={styles.heroImage}
                style={{
                  backgroundImage: `url('${hero.imageUrl}')`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}
              />
              <div className={`${styles.heroContent} animate-fade-in`}>
                <h1 className={styles.heroTitle}>{hero.title}</h1>
                <p className={styles.heroSubtitle}>{hero.subtitle}</p>
                <Link href={hero.linkUrl || '/collections/all'} className={styles.primaryBtn}>
                  Discover Now
                </Link>
              </div>
            </div>
          ))
        ) : (
          <div className={`${styles.heroSlide} ${styles.active}`}>
            <div className={styles.heroImage} style={{ background: 'linear-gradient(to bottom, var(--surface-color), var(--bg-color))' }} />
            <div className={`${styles.heroContent} animate-fade-in`}>
              <h1 className={styles.heroTitle}>The Fall Collection</h1>
              <p className={styles.heroSubtitle}>Elegance Redefined. Quality Uncompromised.</p>
              <Link href="/collections/all" className={styles.primaryBtn}>
                Discover Now
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Coupon Banner Section */}
      <section className={styles.couponSection}>
        <div className={styles.couponWrapper}>
          <div className={styles.coupon}>
            <div className={styles.couponLeft}>
              <h3>FLAT 30% OFF</h3>
            </div>
            <div className={styles.couponRight}>
              <p>On Your 1st Purchase</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collection Section */}
      <section className={`${styles.section} container`}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Curated Excellence</h2>
          <p className={styles.heroSubtitle}>Explore Our Latest Masterpieces</p>
        </div>

        <div className={styles.dealsSlider}>
          {loading ? (
            // Skeletons
            Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className={styles.dealCardSkeleton} />
            ))
          ) : deals.length > 0 ? (
            deals.map((deal) => {
              const p = deal.product;
              const hasDiscount = p.discountPrice && p.discountPrice < p.basePrice;
              const discountPercent = hasDiscount
                ? Math.round(((p.basePrice - p.discountPrice!) / p.basePrice) * 100)
                : 0;

              return (
                <div key={deal.id} className={styles.scrollItemWrapper}>
                  <ProductCard
                    id={p.id}
                    name={p.name}
                    basePrice={p.basePrice}
                    discountPrice={p.discountPrice}
                    discountPercent={discountPercent}
                    imageUrl={p.imageUrl}
                    averageRating={p.averageRating}
                    reviewCount={p.reviewCount}
                    slug={p.slug}
                  />
                </div>
              );
            })
          ) : (
            // Fallback when no API connection or empty deals
            Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className={styles.dealCard}>
                <div className={styles.dealImageWrapper}>
                  <div className={styles.dealImageFallback} />
                </div>
                <div className={styles.dealContent}>
                  <h3 className={styles.dealTitle}>Luxury Item 0{i + 1}</h3>
                  <span className={styles.dealPrice}>₹890.00</span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
      {/* End of Season Sale Section */}
      <section className={`${styles.eossSection} container`}>
        <div className={styles.eossContainer}>
          <div className={styles.eossHeader}>
            <h2 className={styles.eossTitle}>End of Season Sale</h2>
            <Link href="/collections/sale" className={styles.eossNavBtn}>→</Link>
          </div>

          <div className={styles.eossGrid}>
            {loading ? (
              // Skeleton state
              Array.from({ length: 5 }).map((_, index) => (
                <div key={`loading-eoss-${index}`} className={styles.eossCard}>
                  <div className={styles.eossImageWrapper} style={{ animation: 'pulse 1.5s infinite ease-in-out' }}>
                    <div className={styles.dealImageFallback} />
                  </div>
                  <div className={styles.eossCardContent} style={{ animation: 'pulse 1.5s infinite ease-in-out' }}>
                    <div style={{ height: '20px', backgroundColor: 'var(--border-color)', width: '80%', marginBottom: '0.5rem' }} />
                    <div style={{ height: '20px', backgroundColor: 'var(--border-color)', width: '50%' }} />
                  </div>
                </div>
              ))
            ) : eossList.length > 0 ? (
              displayedEoss.map((item, index) => {
                const hasDiscount = item.productDiscountPrice && item.productDiscountPrice < item.productBasePrice;
                const discountPercent = hasDiscount
                  ? Math.round(((item.productBasePrice - item.productDiscountPrice!) / item.productBasePrice) * 100)
                  : 0;

                return (
                  <ProductCard
                    key={`${item.id}-${index}`}
                    id={item.productId}
                    name={item.productName}
                    basePrice={item.productBasePrice}
                    discountPrice={item.productDiscountPrice}
                    discountPercent={discountPercent}
                    imageUrl={item.productMainImage}
                    slug={item.productSlug}
                  />
                );
              })
            ) : (
              // Fallback skeleton/empty state
              Array.from({ length: 5 }).map((_, index) => (
                <div key={`fallback-${index}`} className={styles.eossCard}>
                  <div className={styles.eossImageWrapper}>
                    <div className={styles.dealImageFallback} />
                  </div>
                  <div className={styles.eossCardContent}>
                    <h3 className={styles.eossCardTitle}>Sale Item 0{index + 1}</h3>
                    <span className={styles.eossCardDiscount}>Min. 50% Off</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Recently Viewed Section */}
      {recentlyViewed.length > 0 && (
        <section className={`${styles.recentlyViewedSection} container`}>
          <div className={styles.recentlyViewedContainer}>
            <div className={styles.eossHeader}>
              <h2 className={styles.recentlyViewedTitle}>Recently Viewed</h2>
              <Link href="/recently-viewed" className={styles.recentlyViewedNavBtn}>→</Link>
            </div>

            <div className={styles.eossGrid}>
              {recentlyViewed.map((item, index) => {
                const hasDiscount = item.discountPrice && item.discountPrice < item.basePrice;
                const discountPercent = hasDiscount
                  ? Math.round(((item.basePrice - item.discountPrice!) / item.basePrice) * 100)
                  : 0;

                return (
                  <ProductCard
                    key={`recent-${item.id}-${index}`}
                    id={item.id}
                    name={item.name}
                    basePrice={item.basePrice}
                    discountPrice={item.discountPrice}
                    discountPercent={discountPercent}
                    imageUrl={item.imageUrl}
                    slug={item.slug}
                  />
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Discover More Section */}
      <section className={`${styles.discoverSection} container`}>
        <div className={styles.discoverGrid}>
          {discoverProducts.map((product, index) => {
            const hasDiscount = product.discountPrice && product.discountPrice < product.basePrice;
            const displayPrice = hasDiscount ? product.discountPrice : product.basePrice;
            
            return (
              <ProductCard
                key={`discover-${product.id}-${index}`}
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
            );
          })}
          
          {/* Skeletons to show when actively loading more */}
          {loadingDiscover && hasMoreDiscover && (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={`discover-skeleton-${i}`} className={styles.discoverCardSkeleton}>
                Loading...
              </div>
            ))
          )}
        </div>

        {/* Intersection Sentinel for Lazy Loading — only render when more products may exist */}
        {hasMoreDiscover && discoverProducts.length < 20 && (
          <div ref={observerRef} style={{ height: '10px', width: '100%', marginTop: '1rem' }} />
        )}
      </section>

    </div>
  );
}
