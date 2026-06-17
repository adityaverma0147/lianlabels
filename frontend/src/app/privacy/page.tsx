import React from 'react';
import styles from '../login/page.module.css';

export default function PrivacyPolicy() {
  return (
    <div className={`${styles.container || ""} container`}>
      <div className={`${styles.formWrapper} animate-fade-in`} style={{ maxWidth: '800px' }}>
        <h1 className={styles.title}>Privacy Policy</h1>
        
        <div style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem' }}>
          <p style={{ marginBottom: '1rem' }}>Last Updated: January 2026</p>
          
          <h2 style={{ color: 'var(--text-primary)', marginTop: '2rem', marginBottom: '1rem', fontSize: '1.25rem' }}>1. Information We Collect</h2>
          <p style={{ marginBottom: '1rem' }}>
            We collect information you provide directly to us, such as when you create an account, make a purchase, or contact customer support.
            This may include your name, email address, phone number, shipping address, and payment information.
          </p>

          <h2 style={{ color: 'var(--text-primary)', marginTop: '2rem', marginBottom: '1rem', fontSize: '1.25rem' }}>2. How We Use Your Information</h2>
          <p style={{ marginBottom: '1rem' }}>
            We use the information we collect to provide, maintain, and improve our services, process your transactions,
            send you technical notices and support messages, and communicate with you about products, services, and offers.
          </p>

          <h2 style={{ color: 'var(--text-primary)', marginTop: '2rem', marginBottom: '1rem', fontSize: '1.25rem' }}>3. Information Sharing</h2>
          <p style={{ marginBottom: '1rem' }}>
            We do not share your personal information with third parties except as described in this privacy policy,
            such as with service providers who assist us in operating our platform, conducting our business, or serving our users.
          </p>

          <h2 style={{ color: 'var(--text-primary)', marginTop: '2rem', marginBottom: '1rem', fontSize: '1.25rem' }}>4. Data Security</h2>
          <p style={{ marginBottom: '1rem' }}>
            We implement appropriate security measures to protect your personal information against unauthorized access,
            alteration, disclosure, or destruction. However, no data transmission over the internet or storage system can be guaranteed to be 100% secure.
          </p>
        </div>
      </div>
    </div>
  );
}
