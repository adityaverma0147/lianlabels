"use client";

import styles from '../shared-static.module.css';

export default function Contact() {
  return (
    <div className={`${styles.container || ""} container`}>
      <div className={styles.hero}>
        <h1 className={styles.title}>Contact Us</h1>
        <p className={styles.subtitle}>We are here to assist you.</p>
      </div>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2>Client Services</h2>
          <p>
            For inquiries regarding orders, products, or styling advice, please contact our dedicated Client Services team.
            <br /><br />
            Email: clientservices@lian-labels.com<br />
            Phone: +1 (800) 555-0199
          </p>
        </section>
      </div>
    </div>
  );
}
