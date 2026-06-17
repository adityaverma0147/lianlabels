"use client";

import styles from '../shared-static.module.css';

export default function About() {
  return (
    <div className={`${styles.container || ""} container`}>
      <div className={styles.hero}>
        <h1 className={styles.title}>About Us</h1>
        <p className={styles.subtitle}>Our story and our vision.</p>
      </div>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2>The Lian Labels Philosophy</h2>
          <p>
            At Lian Labels, we believe that luxury is not just a label, but an experience. An experience of impeccable taste, rare materials, and timeless elegance. We strive to create fashion that outlasts fleeting trends.
          </p>
        </section>
      </div>
    </div>
  );
}
