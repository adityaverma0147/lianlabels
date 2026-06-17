"use client";

import { useEffect, useState, use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useWishlist } from '@/context/WishlistContext';
import styles from './page.module.css';
import ProductCard from '@/components/ProductCard';

interface ProductVariant {
  id: number;
  sku: string;
  size: string;
  color: string;
  material: string;
  fitType: string;
  stockQuantity: number;
  priceAdjustment: number;
}

interface Product {
  id: number;
  name: string;
  shortDescription: string;
  description: string;
  basePrice: number;
  discountPrice: number | null;
  discountPercent: number | null;
  imageUrl: string;
  imageUrls: string[];
  categoryName: string;
  categoryId: number;
  brand: string;
  gender: string;
  averageRating: number;
  reviewCount: number;
  totalStockQuantity: number;
  variants: ProductVariant[];
}

interface Review {
  id: number;
  productId: number;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
}

interface SimilarProduct {
  id: number;
  name: string;
  basePrice: number;
  discountPrice: number | null;
  discountPercent: number | null;
  imageUrl: string;
  averageRating: number;
  reviewCount: number;
}

interface RecentlyViewedItem {
  id: number;
  name: string;
  basePrice: number;
  discountPrice?: number;
  discountPercent?: number;
  imageUrl?: string;
  slug?: string;
  viewedAt: string;
}

interface ReviewStatus {
  canReview: boolean;
  hasReviewed: boolean;
  hasPurchased: boolean;
}

const SIZE_CHART: Record<string, Record<string, string>> = {
  default: {
    'XS': 'Chest: 32-34"  |  Waist: 24-26"',
    'S': 'Chest: 34-36"  |  Waist: 26-28"',
    'M': 'Chest: 38-40"  |  Waist: 30-32"',
    'L': 'Chest: 42-44"  |  Waist: 34-36"',
    'XL': 'Chest: 46-48"  |  Waist: 38-40"',
    'XXL': 'Chest: 50-52"  |  Waist: 42-44"',
  }
};

function StarRating({ rating, size = 16 }: { rating: number; size?: number }) {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) {
      stars.push(<span key={i} className={styles.starFull} style={{ fontSize: size }}>★</span>);
    } else if (i - 0.5 <= rating) {
      stars.push(<span key={i} className={styles.starHalf} style={{ fontSize: size }}>★</span>);
    } else {
      stars.push(<span key={i} className={styles.starEmpty} style={{ fontSize: size }}>★</span>);
    }
  }
  return <span className={styles.starRating}>{stars}</span>;
}

export default function ProductDetails({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const productId = unwrappedParams.id;
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState(false);
  const [message, setMessage] = useState('');

  // Reviews state
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewPage, setReviewPage] = useState(0);
  const [totalReviewPages, setTotalReviewPages] = useState(0);
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus>({ canReview: false, hasReviewed: false, hasPurchased: false });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  // Similar products
  const [similarProducts, setSimilarProducts] = useState<SimilarProduct[]>([]);

  // Recently viewed
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedItem[]>([]);

  // Size chart modal
  const [showSizeChart, setShowSizeChart] = useState(false);

  const { fetchWishlist, isInWishlist } = useWishlist();
  const [wishlisting, setWishlisting] = useState(false);

  // Active description tab
  const [activeTab, setActiveTab] = useState<'description' | 'specifications'>('description');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/products/${productId}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data);

          // Redirect to slug if visited via raw ID
          if (data.slug && productId === String(data.id)) {
            window.history.replaceState(null, '', `/product/${data.slug}`);
          }

          // Auto-select first available size and color
          if (data.variants && data.variants.length > 0) {
            const sizes = [...new Set(data.variants.map((v: ProductVariant) => v.size).filter(Boolean))] as string[];
            const colors = [...new Set(data.variants.map((v: ProductVariant) => v.color).filter(Boolean))] as string[];
            if (sizes.length > 0) setSelectedSize(sizes[0]);
            if (colors.length > 0) setSelectedColor(colors[0]);
          }

          // Track Recently Viewed
          try {
            const stored = localStorage.getItem('recentlyViewed');
            let viewedList: RecentlyViewedItem[] = stored ? JSON.parse(stored) : [];
            viewedList = viewedList.filter(item => item.id !== data.id);
            viewedList.unshift({
              id: data.id,
              name: data.name,
              basePrice: data.basePrice,
              discountPrice: data.discountPrice,
              discountPercent: data.discountPercent,
              imageUrl: data.imageUrl,
              slug: data.slug,
              viewedAt: new Date().toISOString()
            });
            if (viewedList.length > 20) viewedList = viewedList.slice(0, 20);
            localStorage.setItem('recentlyViewed', JSON.stringify(viewedList));
          } catch (e) {
            console.error('Failed to update recently viewed', e);
          }

          // Fetch similar products
          try {
            const simRes = await fetch(`/api/products/${data.id}/similar?limit=8`);
            let similar = [];
            if (simRes.ok) {
              similar = await simRes.json();
            }
            
            // Fallback: If no similar products in the same category, fetch random ones
            // so the section doesn't look empty (especially useful with only 2 products)
            if (similar.length === 0) {
              const randRes = await fetch(`/api/products/random?count=4&exclude=${data.id}`);
              if (randRes.ok) {
                similar = await randRes.json();
              }
            }
            setSimilarProducts(similar);
          } catch {}

          // Fetch reviews
          fetchReviews(data.id, 0, true);

          // Fetch review status
          try {
            const statusRes = await fetch(`/api/products/${data.id}/reviews/status`, { credentials: 'include' });
            if (statusRes.ok) setReviewStatus(await statusRes.json());
          } catch {}
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();

    // Load recently viewed for section below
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
        // Exclude current product
        viewedList = viewedList.filter(item => String(item.id) !== productId);
        setRecentlyViewed(viewedList.slice(0, 8));
      }
    } catch {}
  }, [productId]);

  const fetchReviews = async (pId: number, page: number, initial = false) => {
    try {
      const res = await fetch(`/api/products/${pId}/reviews?page=${page}&size=5`);
      if (res.ok) {
        const data = await res.json();
        if (initial) {
          setReviews(data.content || []);
        } else {
          setReviews(prev => [...prev, ...(data.content || [])]);
        }
        setTotalReviewPages(data.totalPages || 0);
        setReviewPage(page);
      }
    } catch {}
  };

  const handleShowMoreReviews = () => {
    const email = localStorage.getItem('userEmail');
    if (!email) {
      router.push('/login');
      return;
    }
    if (reviewPage < totalReviewPages - 1 && product) {
      fetchReviews(product.id, reviewPage + 1);
    }
  };

  const handleSubmitReview = async () => {
    setSubmittingReview(true);
    setReviewError('');
    try {
      const res = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ rating: reviewRating, title: reviewTitle, comment: reviewComment }),
      });
      if (res.ok) {
        setShowReviewForm(false);
        setReviewTitle('');
        setReviewComment('');
        setReviewRating(5);
        if (product) fetchReviews(product.id, 0, true);
        // Refresh product to get updated rating
        const prodRes = await fetch(`/api/products/${productId}`);
        if (prodRes.ok) setProduct(await prodRes.json());
        setReviewStatus(prev => ({ ...prev, canReview: false, hasReviewed: true }));
      } else {
        const data = await res.json();
        setReviewError(data.error || 'Failed to submit review.');
      }
    } catch {
      setReviewError('An error occurred.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleBuyNow = () => {
    if (!product) return;
    router.push(`/under-construction`);
  };

  const handleAddToCart = async () => {
    if (!product) return;
    setAdding(true);
    setMessage('');

    // Find the matching variant
    const matchingVariant = product.variants?.find(v =>
      (!selectedSize || v.size === selectedSize) && (!selectedColor || v.color === selectedColor)
    );

    try {
      let cartId = localStorage.getItem('cartId');
      if (!cartId) {
        cartId = crypto.randomUUID();
        localStorage.setItem('cartId', cartId);
      }

      const res = await fetch(`/api/cart/${cartId}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          productId: product.id,
          variantId: matchingVariant?.id || product.variants?.[0]?.id,
          productName: product.name,
          sku: matchingVariant?.sku || product.variants?.[0]?.sku || '',
          quantity: 1,
          price: product.discountPrice || product.basePrice,
          imageUrl: product.imageUrl
        }),
      });

      if (res.ok) {
        setMessage('Added to cart successfully!');
        window.dispatchEvent(new Event('cartUpdated'));
      } else {
        setMessage('Failed to add to cart.');
      }
    } catch {
      setMessage('An error occurred.');
    } finally {
      setAdding(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleWishlistToggle = async () => {
    if (!product) return;
    setWishlisting(true);
    try {
      let wishlistId = localStorage.getItem('wishlistId');
      if (!wishlistId) {
        wishlistId = crypto.randomUUID();
        localStorage.setItem('wishlistId', wishlistId);
      }
      
      const isWished = isInWishlist(product.id);
      if (isWished) {
        await fetch(`/api/wishlist/${wishlistId}/items/${product.id}`, { method: 'DELETE' });
      } else {
        await fetch(`/api/wishlist/${wishlistId}/items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productId: product.id,
            productName: product.name,
            price: product.discountPrice || product.basePrice,
            imageUrl: product.imageUrl
          })
        });
      }
      window.dispatchEvent(new Event('wishlistUpdated'));
    } catch {
      // ignore
    } finally {
      setWishlisting(false);
    }
  };

  if (loading) {
    return (
      <div className={`${styles.container || ""} container`}>
        <div className={styles.skeletonGrid}>
          <div className={styles.skeletonImage} />
          <div className={styles.skeletonDetails}>
            <div className={styles.skeletonLine} style={{ width: '40%', height: '14px' }} />
            <div className={styles.skeletonLine} style={{ width: '80%', height: '28px' }} />
            <div className={styles.skeletonLine} style={{ width: '30%', height: '20px' }} />
            <div className={styles.skeletonLine} style={{ width: '60%', height: '16px' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return <div className={`${styles.container || ""} container`}>Product not found</div>;
  }

  const images = product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls : (product.imageUrl ? [product.imageUrl] : []);
  const hasDiscount = product.discountPrice && product.discountPrice < product.basePrice;
  const displayPrice = hasDiscount ? product.discountPrice : product.basePrice;

  // Get unique sizes and colors from variants
  const sizes = [...new Set(product.variants?.map(v => v.size).filter(Boolean))] as string[];
  const colors = [...new Set(product.variants?.map(v => v.color).filter(Boolean))] as string[];

  // Get selected variant stock
  const selectedVariant = product.variants?.find(v =>
    (!selectedSize || v.size === selectedSize) && (!selectedColor || v.color === selectedColor)
  );
  const stockQty = selectedVariant?.stockQuantity ?? product.totalStockQuantity ?? 0;
  const isOutOfStock = stockQty === 0;

  // Rating distribution (from reviews)
  let ratingDistribution = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
    percent: reviews.length > 0 ? Math.round((reviews.filter(r => r.rating === star).length / reviews.length) * 100) : 0,
  }));

  // If no actual reviews but product has dummy reviewCount, generate fake distribution
  if (reviews.length === 0 && product.reviewCount && product.reviewCount > 0) {
    ratingDistribution = [
      { star: 5, count: Math.round(product.reviewCount * 0.85), percent: 85 },
      { star: 4, count: Math.round(product.reviewCount * 0.10), percent: 10 },
      { star: 3, count: Math.round(product.reviewCount * 0.05), percent: 5 },
      { star: 2, count: 0, percent: 0 },
      { star: 1, count: 0, percent: 0 },
    ];
  }

  const isClothing = !product.categoryName?.toLowerCase().includes('bag');

  return (
    <div className={styles.container}>
      {/* Advanced Gallery Modal */}
      {isZoomed && images.length > 0 && (
        <div className={styles.galleryModalOverlay} onClick={() => setIsZoomed(false)}>
          <div className={styles.galleryModalContent} onClick={e => e.stopPropagation()}>
            <div className={styles.galleryModalHeader}>
              <h3><span>IMAGES</span></h3>
              <button className={styles.galleryModalClose} onClick={() => setIsZoomed(false)}>✕</button>
            </div>
            <div className={styles.galleryModalBody}>
              <div className={styles.galleryModalLeft}>
                <img src={images[selectedImageIdx] || images[0]} alt="Zoomed" className={styles.galleryModalBigImage} />
              </div>
              <div className={styles.galleryModalRight}>
                <h2 className={styles.galleryModalTitle}>{product.name}</h2>
                <div className={styles.galleryModalThumbnailGrid}>
                  {images.map((img, idx) => (
                    <div 
                      key={idx} 
                      className={`${styles.galleryModalThumbnail} ${idx === selectedImageIdx ? styles.galleryModalThumbnailActive : ''}`}
                      onClick={() => setSelectedImageIdx(idx)}
                    >
                      <Image src={img} alt={`View ${idx + 1}`} fill unoptimized className={styles.thumbnailImg} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Breadcrumb */}
      <nav className={styles.breadcrumb}>
        <Link href="/">Home</Link>
        <span className={styles.breadcrumbSep}>›</span>
        {product.categoryName && (
          <>
            <Link href={`/collections/${product.categoryName.toLowerCase()}`}>{product.categoryName}</Link>
            <span className={styles.breadcrumbSep}>›</span>
          </>
        )}
        <span className={styles.breadcrumbCurrent}>{product.name}</span>
      </nav>

      {/* Main product grid */}
      <div className={styles.grid}>
        {/* Left: Image Gallery */}
        <div className={styles.imageGallery}>
          <div className={styles.mainImageWrapper} onClick={() => setIsZoomed(true)}>
            {images.length > 0 ? (
              <Image
                src={images[selectedImageIdx] || images[0]}
                alt={product.name}
                fill
                className={styles.mainImage}
                unoptimized
              />
            ) : (
              <div className={styles.imagePlaceholder} />
            )}
          </div>
          
          <div className={styles.magnifyText} onClick={() => setIsZoomed(true)}>
            Click to see full view
          </div>

          {images.length > 0 && (
            <div className={styles.thumbnailRow}>
              {images.slice(0, 5).map((img, idx) => {
                const isLast = idx === 4;
                const hasMore = images.length > 5;
                
                return (
                  <button
                    key={idx}
                    className={`${styles.thumbnail} ${idx === selectedImageIdx && (!isLast || !hasMore) ? styles.thumbnailActive : ''}`}
                    onClick={() => {
                      if (isLast && hasMore) {
                        setIsZoomed(true);
                        setSelectedImageIdx(idx);
                      } else {
                        setSelectedImageIdx(idx);
                      }
                    }}
                  >
                    <Image src={img} alt={`View ${idx + 1}`} fill unoptimized className={styles.thumbnailImg} />
                    {isLast && hasMore && (
                      <div className={styles.thumbnailOverlay}>
                        <span className={styles.thumbnailOverlayText}>{images.length - 4}+</span>
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Right: Product Info */}
        <div className={styles.detailsSection}>
          {product.brand && <span className={styles.brand}>{product.brand}</span>}
          <span className={styles.category}>{product.categoryName}</span>
          <h1 className={styles.title}>{product.name}</h1>

          {/* Rating badge */}
          {product.reviewCount > 0 && (
            <div className={styles.ratingBadge}>
              <span className={styles.ratingValue}>{product.averageRating?.toFixed(1)}</span>
              <StarRating rating={product.averageRating || 0} size={14} />
              <span className={styles.ratingCount}>{product.reviewCount} {product.reviewCount === 1 ? 'rating' : 'ratings'}</span>
            </div>
          )}

          {/* Price block */}
          <div className={styles.priceBlock}>
            {hasDiscount && product.discountPercent && (
              <span className={styles.discountBadge}>↓{product.discountPercent}% OFF</span>
            )}
            <div className={styles.priceRow}>
              <span className={styles.currentPrice}>₹{displayPrice?.toFixed(2)}</span>
              {hasDiscount && (
                <span className={styles.originalPrice}>₹{product.basePrice.toFixed(2)}</span>
              )}
            </div>
          </div>

          {product.shortDescription && (
            <p className={styles.shortDescription}>{product.shortDescription}</p>
          )}

          {/* Color selector */}
          {colors.length > 0 && (
            <div className={styles.optionGroup}>
              <label className={styles.optionLabel}>Color: <strong>{selectedColor}</strong></label>
              <div className={styles.colorSwatches}>
                {colors.map(color => (
                  <button
                    key={color}
                    className={`${styles.colorSwatch} ${selectedColor === color ? styles.colorSwatchActive : ''}`}
                    onClick={() => {
                      setSelectedColor(color);
                      if (product?.imageUrls && product.imageUrls.length > 1) {
                        const colorIndex = colors.indexOf(color);
                        const imageIndex = colorIndex % product.imageUrls.length;
                        setSelectedImageIdx(imageIndex);
                      }
                    }}
                    title={color}
                  >
                    <span
                      className={styles.colorDot}
                      style={{ backgroundColor: color.toLowerCase() }}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size selector */}
          {sizes.length > 0 && (
            <div className={styles.optionGroup}>
              <div className={styles.sizeHeader}>
                <label className={styles.optionLabel}>Size: <strong>{selectedSize}</strong></label>
                {isClothing && (
                  <button className={styles.sizeChartBtn} onClick={() => setShowSizeChart(true)}>Size Chart</button>
                )}
              </div>
              <div className={styles.sizeButtons}>
                {sizes.map(size => {
                  const variantForSize = product.variants?.find(v => v.size === size && (!selectedColor || v.color === selectedColor));
                  const sizeOutOfStock = variantForSize ? variantForSize.stockQuantity === 0 : false;
                  return (
                    <button
                      key={size}
                      className={`${styles.sizeBtn} ${selectedSize === size ? styles.sizeBtnActive : ''} ${sizeOutOfStock ? styles.sizeBtnDisabled : ''}`}
                      onClick={() => !sizeOutOfStock && setSelectedSize(size)}
                      disabled={sizeOutOfStock}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stock indicator */}
          <div className={styles.stockIndicator}>
            {isOutOfStock ? (
              <span className={styles.outOfStock}>Out of Stock</span>
            ) : stockQty <= 5 ? (
              <span className={styles.lowStock}>Only {stockQty} left in stock!</span>
            ) : (
              <span className={styles.inStock}>In Stock</span>
            )}
          </div>

          {/* Action Buttons */}
          <div className={styles.actionButtons}>
            <button
              className={styles.addToCartBtn}
              onClick={handleAddToCart}
              disabled={adding || isOutOfStock}
            >
              {adding ? 'Adding...' : isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button
              className={styles.buyNowBtn}
              onClick={handleBuyNow}
              disabled={buying || isOutOfStock}
            >
              {buying ? 'Processing...' : 'Buy Now'}
            </button>
            <button 
              className={`${styles.wishlistBtn} ${product && isInWishlist(product.id) ? styles.wishlistBtnActive : ''}`}
              onClick={handleWishlistToggle}
              disabled={wishlisting}
              aria-label="Toggle Wishlist"
            >
              <svg width="24" height="24" fill={product && isInWishlist(product.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /></svg>
            </button>
          </div>

          {message && <div className={styles.message}>{message}</div>}
        </div>
      </div>

      {/* Tabbed Details */}
      <section className={styles.detailsTabSection}>
        <div className={styles.tabHeader}>
          <button
            className={`${styles.tab} ${activeTab === 'description' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('description')}
          >
            Description
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'specifications' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('specifications')}
          >
            Specifications
          </button>
        </div>
        <div className={styles.tabContent}>
          {activeTab === 'description' && (
            <div className={styles.descriptionContent}>
              {product.description || 'No description available.'}
            </div>
          )}
          {activeTab === 'specifications' && (
            <div className={styles.specificationsContent}>
              <table className={styles.specTable}>
                <tbody>
                  {product.brand && <tr><td>Brand</td><td>{product.brand}</td></tr>}
                  {product.categoryName && <tr><td>Category</td><td>{product.categoryName}</td></tr>}
                  {product.gender && <tr><td>Type</td><td>{product.gender}</td></tr>}
                  {selectedVariant?.material && <tr><td>Material</td><td>{selectedVariant.material}</td></tr>}
                  {selectedVariant?.fitType && <tr><td>Fit Type</td><td>{selectedVariant.fitType}</td></tr>}
                  {selectedVariant?.sku && <tr><td>SKU</td><td>{selectedVariant.sku}</td></tr>}
                  {sizes.length > 0 && <tr><td>Available Sizes</td><td>{sizes.join(', ')}</td></tr>}
                  {colors.length > 0 && <tr><td>Available Colors</td><td>{colors.join(', ')}</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Reviews Section */}
      <section className={styles.reviewsSection} id="reviews">
        <div className={styles.reviewsLayout}>
          
          {/* Left Column: Summary */}
          <div className={styles.reviewsLeft}>
            <h2 className={styles.reviewsSectionTitle}>Customer reviews</h2>
            <div className={styles.reviewsOverall}>
              <StarRating rating={product.averageRating || 0} size={20} />
              <span className={styles.reviewsBigRating}>{product.averageRating?.toFixed(1) || '0'} out of 5</span>
            </div>
            <div className={styles.reviewsTotalCount}>{product.reviewCount} global ratings</div>
            
            <div className={styles.reviewsDistribution}>
              {ratingDistribution.map(({ star, count, percent }) => (
                <div key={star} className={styles.ratingBarRow}>
                  <span className={styles.ratingBarLabel}>{star} star</span>
                  <div className={styles.ratingBarTrack}>
                    <div className={styles.ratingBarFill} style={{ width: `${percent}%` }} />
                  </div>
                  <span className={styles.ratingBarPercent}>{percent}%</span>
                </div>
              ))}
            </div>

            <div className={styles.writeReviewSection}>
              <h3 className={styles.writeReviewTitle}>Review this product</h3>
              <p className={styles.writeReviewDesc}>Share your thoughts with other customers</p>
              
              {reviewStatus.canReview && !showReviewForm && (
                <button className={styles.writeReviewBtn} onClick={() => setShowReviewForm(true)}>
                  Write a product review
                </button>
              )}
              {!reviewStatus.canReview && !reviewStatus.hasReviewed && (
                <p className={styles.reviewNote}>Logged in customers can write reviews.</p>
              )}
              {reviewStatus.hasReviewed && (
                <p className={styles.reviewNote}>You have already reviewed this product.</p>
              )}
            </div>

            {showReviewForm && (
              <div className={styles.reviewForm}>
                <h3 className={styles.writeReviewTitle}>Write Your Review</h3>
                {reviewError && <p className={styles.reviewFormError}>{reviewError}</p>}
                <div className={styles.reviewFormField}>
                  <label>Rating</label>
                  <div className={styles.starSelector}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        className={`${styles.starSelect} ${star <= reviewRating ? styles.starSelectActive : ''}`}
                        onClick={() => setReviewRating(star)}
                        type="button"
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <div className={styles.reviewFormField}>
                  <label>Title (optional)</label>
                  <input
                    value={reviewTitle}
                    onChange={e => setReviewTitle(e.target.value)}
                    placeholder="Summarize your experience"
                    className={styles.reviewInput}
                  />
                </div>
                <div className={styles.reviewFormField}>
                  <label>Comment</label>
                  <textarea
                    value={reviewComment}
                    onChange={e => setReviewComment(e.target.value)}
                    placeholder="Share your thoughts about this product..."
                    rows={4}
                    className={styles.reviewTextarea}
                  />
                </div>
                <div className={styles.reviewFormActions}>
                  <button
                    className={styles.reviewSubmitBtn}
                    onClick={handleSubmitReview}
                    disabled={submittingReview}
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                  <button className={styles.reviewCancelBtn} onClick={() => setShowReviewForm(false)}>Cancel</button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Review List */}
          <div className={styles.reviewsRight}>
            <h3 className={styles.reviewsListTitle}>Top reviews</h3>
            <div className={styles.reviewList}>
              {reviews.length === 0 ? (
                <p className={styles.noReviews}>No reviews yet. Be the first to review!</p>
              ) : (
                reviews.map(review => (
                  <div key={review.id} className={styles.reviewCard}>
                    <div className={styles.reviewCardUser}>
                      <div className={styles.reviewUserAvatar}>
                        {review.userName.charAt(0).toUpperCase()}
                      </div>
                      <span>{review.userName}</span>
                    </div>
                    
                    <div className={styles.reviewCardHeader}>
                      <StarRating rating={review.rating} size={14} />
                      {review.title && <span className={styles.reviewCardTitle}>{review.title}</span>}
                    </div>
                    
                    <div className={styles.reviewCardMeta}>
                      Reviewed on {new Date(review.createdAt).toLocaleDateString()}
                    </div>
                    <div className={styles.verifiedPurchase}>Verified Purchase</div>
                    
                    {review.comment && <p className={styles.reviewCardComment}>{review.comment}</p>}
                    
                    <div className={styles.reviewActions}>
                      <button className={styles.reviewActionBtn}>Helpful</button>
                      <span style={{color: '#ddd', margin: '0 8px'}}>|</span>
                      <button className={styles.reviewActionLink}>Report</button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Show More Pagination */}
            {reviewPage < totalReviewPages - 1 && (
              <div className={styles.showMoreContainer}>
                <button className={styles.seeMoreReviewsBtn} onClick={handleShowMoreReviews}>
                  See more reviews
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <section className={styles.similarSection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Similar Products</h2>
            <Link href={`/collections/${product.categoryName?.toLowerCase() || 'all'}`} className={styles.arrowLink}>
              ➔
            </Link>
          </div>
          <div className={styles.productScroll}>
            {similarProducts.map(sp => (
              <div key={sp.id} className={styles.scrollItemWrapper}>
                <ProductCard {...sp} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className={styles.similarSection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Recently Viewed</h2>
            <Link href={`/recently-viewed`} className={styles.arrowLink}>
              ➔
            </Link>
          </div>
          <div className={styles.productScroll}>
            {recentlyViewed.map(rv => (
              <div key={rv.id} className={styles.scrollItemWrapper}>
                <ProductCard {...rv} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Size Chart Modal */}
      {showSizeChart && isClothing && (
        <div className={styles.modalOverlay} onClick={() => setShowSizeChart(false)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3>Size Chart</h3>
              <button className={styles.modalClose} onClick={() => setShowSizeChart(false)}>✕</button>
            </div>
            <table className={styles.sizeChartTable}>
              <thead>
                <tr><th>Size</th><th>Measurements</th></tr>
              </thead>
              <tbody>
                {Object.entries(SIZE_CHART.default).map(([size, measurement]) => (
                  <tr key={size} className={selectedSize === size ? styles.sizeChartActive : ''}>
                    <td><strong>{size}</strong></td>
                    <td>{measurement}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
