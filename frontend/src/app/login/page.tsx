"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';

import BackgroundBags from '@/components/BackgroundBags';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Frontend Regex Validation for Email
      const emailRegex = /^[A-Za-z0-9+_.-]+@(.+)$/;
      if (!emailRegex.test(email)) {
        setError('Please enter a valid email address.');
        setLoading(false);
        return;
      }

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        const userId = String(data.id);
        const guestCartId = localStorage.getItem('cartId');
        const guestWishlistId = localStorage.getItem('wishlistId');

        // Merge Cart
        if (guestCartId && guestCartId !== userId) {
          await fetch(`/api/cart/merge?guestCartId=${guestCartId}&userCartId=${userId}`, { method: 'POST' });
        }
        
        // Merge Wishlist
        if (guestWishlistId && guestWishlistId !== userId) {
          await fetch(`/api/wishlist/merge?guestWishlistId=${guestWishlistId}&userWishlistId=${userId}`, { method: 'POST' });
        }

        localStorage.setItem('userEmail', data.email);
        localStorage.setItem('userRoles', JSON.stringify(data.roles));
        localStorage.setItem('userId', userId);
        
        // Update to user specific cart and wishlist IDs
        localStorage.setItem('cartId', userId);
        localStorage.setItem('wishlistId', userId);
        window.dispatchEvent(new Event('cartUpdated'));
        window.dispatchEvent(new Event('wishlistUpdated'));

        router.push('/');
        router.refresh();
      } else if (res.status === 429) {
        setError(data.message || 'Too many attempts. Account locked.');
      } else {
        setError(data.message || 'Invalid email or password.');
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${styles.container || ""} container`}>
      <BackgroundBags />
      <div className={`${styles.formWrapper} animate-fade-in`}>
        <h1 className={styles.title}>Sign In</h1>

        {error && <div className={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label htmlFor="email" className={styles.label}>Email</label>
            <input
              type="email"
              id="email"
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="password" className={styles.label} style={{ marginBottom: 0 }}>Password</label>
              <Link href="/forgot-password" className={styles.link} style={{ fontSize: '0.875rem' }}>
                Forgot Password?
              </Link>
            </div>
            <div style={{ position: 'relative', marginTop: '0.5rem' }}>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                className={styles.input}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingRight: '2.5rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#666',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                )}
              </button>
            </div>
          </div>

          <div className={styles.checkboxWrapper}>
            <input
              type="checkbox"
              id="terms"
              className={styles.checkbox}
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            <label htmlFor="terms" className={styles.checkboxText}>
              By continuing, I agree to the <Link href="/terms" className={styles.highlightText}>Terms of Use</Link> & <Link href="/privacy" className={styles.highlightText}>Privacy Policy</Link>.
            </label>
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading || !agreed}>
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className={styles.footer}>
          <span>New to Lian Labels?</span>
          <Link href="/register" className={styles.link}>Create an Account</Link>
        </div>
      </div>
    </div>
  );
}
