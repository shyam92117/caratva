import Link from "next/link";
import styles from "./SiteHeader.module.css";

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.brand} aria-label="Caratva home">
        Caratva
      </Link>
      <nav aria-label="Main" className={styles.nav}>
        <Link href="/stones?house=natural">Diamonds</Link>
        <Link href="/stones?house=laboratory-grown">Laboratory-grown</Link>
        <Link href="/stones?house=gem">Astrology gems</Link>
        <Link href="/#vault">Vault</Link>
      </nav>
      <p className={styles.preview}>Preview with sample stones</p>
    </header>
  );
}
