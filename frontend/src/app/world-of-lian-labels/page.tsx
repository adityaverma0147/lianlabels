import React from 'react';
import styles from './page.module.css';

export default function WorldOfLianLabels() {
  return (
    <div className={styles.pageWrapper}>
      <section className={styles.hero}>
        <div className={styles.heroOverlay}></div>
        <div className={styles.heroContent}>
          <h1 className={styles.title}>The World of Lian Labels</h1>
          <p className={styles.subtitle}>
            Redefining modern luxury through timeless silhouettes, impeccable craftsmanship, and an unwavering commitment to elegance.
          </p>
        </div>
      </section>

      <section className={styles.contentSection}>
        <div className={styles.contentBlock}>
          <h2 className={styles.blockTitle}>Our Philosophy</h2>
          <div className={styles.blockText}>
            <p>
              At Lian Labels, we believe that true elegance lies in the delicate balance between tradition and contemporary vision. Our collections are born from a deep appreciation for the artistry of fashion—where every stitch, fold, and seam is considered with meticulous intent.
            </p>
            <p>
              We design for the modern individual who seeks more than just garments; they seek pieces that tell a story of refined taste, subtle confidence, and enduring quality. Each silhouette is an exploration of form and grace.
            </p>
          </div>
        </div>

        <div className={styles.quote}>
          "Elegance is not about being noticed, it's about being remembered."
        </div>

        <div className={styles.contentBlock}>
          <h2 className={styles.blockTitle}>Craftsmanship</h2>
          <div className={styles.blockText}>
            <p>
              Our ateliers are sanctuaries of skill, where master artisans transform the world's finest fabrics into wearable art. From the fluid drape of our silk evening gowns to the sharp precision of our tailored outerwear, every Lian piece is a testament to uncompromising quality.
            </p>
            <p>
              We source our materials from sustainable, heritage mills across the globe, ensuring that our creations not only look magnificent but respect the world they inhabit. It is this dedication to the craft that imbues our clothing with a distinct, living soul.
            </p>
          </div>
        </div>

        <div className={styles.contentBlock}>
          <h2 className={styles.blockTitle}>A Timeless Signature</h2>
          <div className={styles.blockText}>
            <p>
              Fashion is transient, but style is eternal. Lian Labels curates collections that transcend fleeting seasonal trends, offering a foundation of enduring sophistication.
            </p>
            <p>
              We invite you to cultivate a wardrobe of timeless signatures—pieces that you will cherish today, tomorrow, and for decades to come. Welcome to the World of Lian Labels. Welcome to the new standard of modern luxury.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
