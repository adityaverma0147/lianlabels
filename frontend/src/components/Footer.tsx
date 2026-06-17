"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import styles from './Footer.module.css';

interface SiteSettings {
  contactEmail: string;
  contactPhone: string;
  address: string;
  instagramUrl: string;
  facebookUrl: string;
  twitterUrl: string;
  pinterestUrl: string;
}

export default function Footer() {
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json())
      .then(data => setSiteSettings(data))
      .catch(() => console.error("Failed to load settings"));
  }, []);

  return (
    <footer className={styles.footer}>
      <div className={styles.content}>
        <div className={styles.column}>
          <h4>Client Services</h4>
          <ul>
            <li><Link href="/contact" className={styles.link}>Contact Us</Link></li>
          </ul>
          
          <h4 style={{marginTop: '2rem'}}>Categories</h4>
          <ul>
            <li><Link href="/collections/clothes" className={styles.link}>Clothes</Link></li>
            <li><Link href="/collections/bags" className={styles.link}>Bags</Link></li>
            <li><Link href="/new-arrivals" className={styles.link}>New Arrivals</Link></li>
          </ul>
        </div>
        
        <div className={styles.column}>
          <h4>The House of Lian Labels</h4>
          <ul>
            <li><Link href="/about" className={styles.link}>About Us</Link></li>
          </ul>

          <h4 style={{marginTop: '2rem'}}>World of Lian Labels</h4>
          <ul>
            <li><Link href="/world-of-lian-labels" className={styles.link}>Explore</Link></li>
          </ul>
        </div>

        <div className={styles.column}>
          <h4>Legal</h4>
          <ul>
            <li><Link href="/terms" className={styles.link}>Terms & Conditions</Link></li>
            <li><Link href="/privacy" className={styles.link}>Privacy Policy</Link></li>
          </ul>
        </div>

        <div className={styles.column}>
          <h4>Contact Us</h4>
          <ul className={styles.contactList}>
            <li>
              <MapPin size={18} />
              <span className={styles.contactText}>{siteSettings?.address || '123 Fashion Ave, NY 10001'}</span>
            </li>
            <li>
              <Phone size={18} />
              <span className={styles.contactText}>{siteSettings?.contactPhone || '+1 (555) 123-4567'}</span>
            </li>
            <li>
              <Mail size={18} />
              <span className={styles.contactText}>{siteSettings?.contactEmail || 'hello@lianlabels.com'}</span>
            </li>
          </ul>
          
          <div className={styles.socials} style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
            {siteSettings?.instagramUrl && (
              <a href={siteSettings.instagramUrl} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} style={{ color: 'var(--text-primary)', transition: 'opacity 0.3s' }} onMouseEnter={(e) => e.currentTarget.style.opacity = '0.7'} onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className={styles.bottom}>
        <span className={styles.logo}>LIAN LABELS</span>
        <span>© {new Date().getFullYear()} Lian Labels. All rights reserved.</span>
      </div>
    </footer>
  );
}
