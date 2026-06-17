"use client";

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import styles from './ProductCard.module.css';
import { useWishlist } from '@/context/WishlistContext';
import { useState } from 'react';

interface ProductCardProps {
  id: number;
  name: string;
  basePrice: number;
  discountPrice?: number | null;
  discountPercent?: number | null;
  imageUrl?: string;
  averageRating?: number;
  reviewCount?: number;
  slug?: string;
}

export default function ProductCard({
  id,
  name,
  basePrice,
  discountPrice,
  discountPercent,
  imageUrl,
  averageRating,
  slug
}: ProductCardProps) {
  const hasDiscount = discountPrice && discountPrice < basePrice;
  const { isInWishlist, fetchWishlist } = useWishlist();
  const [isWishlisting, setIsWishlisting] = useState(false);

  const isWished = isInWishlist(id);

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isWishlisting) return;
    setIsWishlisting(true);
    try {
      let wishlistId = localStorage.getItem('wishlistId');
      if (!wishlistId) {
        wishlistId = crypto.randomUUID();
        localStorage.setItem('wishlistId', wishlistId);
      }
      
      if (isWished) {
        await fetch(`/api/wishlist/${wishlistId}/items/${id}`, { method: 'DELETE' });
      } else {
        await fetch(`/api/wishlist/${wishlistId}/items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productId: id,
            productName: name,
            price: discountPrice || basePrice,
            imageUrl: imageUrl || ''
          })
        });
      }
      window.dispatchEvent(new Event('wishlistUpdated'));
    } catch (err) {
      console.error('Failed to toggle wishlist', err);
    } finally {
      setIsWishlisting(false);
    }
  };

  return (
    <motion.div 
      whileHover={{ y: -8 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      style={{ display: 'block', height: '100%', width: '100%' }}
    >
      <Link href={`/product/${slug || id}`} className={styles.card} target="_blank" rel="noopener noreferrer">
        <div className={styles.imageContainer}>
          {imageUrl ? (
            <Image src={imageUrl} alt={name} fill className={styles.image} unoptimized />
          ) : (
            <div className={styles.placeholder} />
          )}
          {averageRating !== undefined && averageRating > 0 && (
            <div className={styles.ratingBadge}>
              {averageRating.toFixed(1)} <span className={styles.star}>★</span>
            </div>
          )}
          
          {/* Next Level UX: Interactive Wishlist Heart */}
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleWishlist}
            disabled={isWishlisting}
            className={styles.wishlistBtn}
            style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(255,255,255,0.9)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: isWishlisting ? 'wait' : 'pointer', zIndex: 10, boxShadow: '0 2px 5px rgba(0,0,0,0.2)' }}
            aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart size={18} color={isWished ? "#ff4b4b" : "#666"} fill={isWished ? "#ff4b4b" : "none"} />
          </motion.button>
        </div>
        <div className={styles.info}>
          <h4 className={styles.name}>{name}</h4>
          {hasDiscount && discountPercent ? (
            <div className={styles.discountText}>{discountPercent}% OFF</div>
          ) : (
            <div className={styles.discountTextPlaceholder}></div>
          )}
          <div className={styles.priceRow}>
            <span className={styles.currentPrice}>₹{(hasDiscount ? discountPrice : basePrice).toFixed(0)}</span>
            {hasDiscount && (
              <span className={styles.originalPrice}>₹{basePrice.toFixed(0)}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
