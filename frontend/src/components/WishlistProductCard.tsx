import Link from 'next/link';
import Image from 'next/image';
import styles from './WishlistProductCard.module.css';

interface WishlistProductCardProps {
  productId: number;
  name: string;
  productSlug?: string;
  price: number;
  imageUrl: string;
  isOutOfStock: boolean;
  onRemove: (productId: number) => void;
  onMoveToBag: (productId: number) => void;
}

export default function WishlistProductCard({
  productId,
  name,
  productSlug,
  price,
  imageUrl,
  isOutOfStock,
  onRemove,
  onMoveToBag
}: WishlistProductCardProps) {
  return (
    <div className={styles.cardWrapper}>
      <button className={styles.removeBtn} onClick={() => onRemove(productId)} aria-label="Remove from wishlist">
        <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
      </button>
      
      <Link href={`/product/${productSlug || productId}`} className={styles.card} target="_blank" rel="noopener noreferrer">
        <div className={`${styles.imageContainer} ${isOutOfStock ? styles.outOfStockImage : ''}`}>
          {imageUrl ? (
            <Image src={imageUrl} alt={name} fill className={styles.image} unoptimized />
          ) : (
            <div className={styles.placeholder} />
          )}
          {isOutOfStock && (
            <div className={styles.outOfStockOverlay}>
              <span>OUT OF STOCK</span>
            </div>
          )}
        </div>
        <div className={styles.info}>
          <h4 className={styles.name}>{name}</h4>
          <div className={styles.priceRow}>
            <span className={styles.currentPrice}>₹{price.toFixed(0)}</span>
          </div>
        </div>
      </Link>
      
      <div className={styles.actions}>
        {isOutOfStock ? (
          <Link href={`/collections/all`} className={styles.showSimilarBtn}>
            SHOW SIMILAR
          </Link>
        ) : (
          <button className={styles.moveToBagBtn} onClick={() => onMoveToBag(productId)}>
            MOVE TO BAG
          </button>
        )}
      </div>
    </div>
  );
}
