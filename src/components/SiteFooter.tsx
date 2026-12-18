import Link from "next/link";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.cols}>
        <div>
          <p className={styles.brand}>Caratva</p>
          <p className={styles.small}>Certified diamonds and natural gems from India&rsquo;s cutting floors, each with its proof.</p>
        </div>
        <nav aria-label="Shop">
          <p className={styles.head}>Shop</p>
          <Link href="/stones?house=natural">Natural diamonds</Link>
          <Link href="/stones?house=laboratory-grown">Laboratory-grown diamonds</Link>
          <Link href="/stones?house=gem">Astrology gems</Link>
        </nav>
        <div>
          <p className={styles.head}>Our word on wording</p>
          <p className={styles.small}>&ldquo;Diamond&rdquo; alone always means a natural diamond. Grown stones are always called laboratory-grown diamonds, as the BIS standard asks. We never call a stone an investment, and we never promise what a gem will do for you.</p>
        </div>
      </div>
      <p className={styles.small}>This is a preview. Stones, prices and report numbers are samples.</p>
    </footer>
  );
}
