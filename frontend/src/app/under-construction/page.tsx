import Link from 'next/link';
import styles from './page.module.css';

export default function UnderConstruction() {
  return (
    <div className={`${styles.container || ""} container`}>
      <div className={styles.content}>
        <div className={styles.icon}>🚧</div>
        <h1 className={styles.title}>Site Under Construction</h1>
        <p className={styles.description}>
          We are currently working on this feature. It will be available soon!
        </p>
        <Link href="/" className={styles.homeBtn}>
          Back to Home
        </Link>
      </div>
    </div>
  );
}
