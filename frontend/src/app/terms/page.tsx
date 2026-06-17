import React from 'react';
import styles from '../login/page.module.css';

export default function TermsOfUse() {
  return (
    <div className={`${styles.container || ""} container`}>
      <div className={`${styles.formWrapper} animate-fade-in`} style={{ maxWidth: '800px' }}>
        <h1 className={styles.title}>Terms of Use</h1>
        
        <div style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem' }}>
          <p style={{ marginBottom: '1rem' }}>Last Updated: January 2026</p>
          
          <h2 style={{ color: 'var(--text-primary)', marginTop: '2rem', marginBottom: '1rem', fontSize: '1.25rem' }}>1. Introduction</h2>
          <p style={{ marginBottom: '1rem' }}>
            Welcome to Lian Labels. These Terms of Use govern your access to and use of our website and services.
            By accessing or using our platform, you agree to be bound by these terms and our Privacy Policy.
          </p>

          <h2 style={{ color: 'var(--text-primary)', marginTop: '2rem', marginBottom: '1rem', fontSize: '1.25rem' }}>2. Use of Our Services</h2>
          <p style={{ marginBottom: '1rem' }}>
            You must be at least 18 years old to use our services. You agree to use our platform only for lawful purposes
            and in accordance with these Terms. You are responsible for maintaining the confidentiality of your account credentials.
          </p>

          <h2 style={{ color: 'var(--text-primary)', marginTop: '2rem', marginBottom: '1rem', fontSize: '1.25rem' }}>3. Intellectual Property</h2>
          <p style={{ marginBottom: '1rem' }}>
            All content on this website, including text, graphics, logos, images, and software, is the property of Lian Labels
            and is protected by intellectual property laws. You may not use, reproduce, or distribute our content without written permission.
          </p>

          <h2 style={{ color: 'var(--text-primary)', marginTop: '2rem', marginBottom: '1rem', fontSize: '1.25rem' }}>4. Limitation of Liability</h2>
          <p style={{ marginBottom: '1rem' }}>
            Lian Labels shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use
            of or inability to use our services.
          </p>
        </div>
      </div>
    </div>
  );
}
