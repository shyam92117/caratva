import Link from "next/link";
import styles from "./SiteHeader.module.css";

/** A quiet top line, and a floating glass bar of the four rooms, within reach of the thumb. */
export function SiteHeader() {
  return (
    <>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="Caratva home">Caratva</Link>
        <p className={styles.tag}>High jewellery, made to order</p>
        <a href="#commission" className={`button glassy ${styles.cta}`}>By appointment</a>
      </header>
      <nav aria-label="Rooms" className={`glass ${styles.ornament}`}>
        <a href="#box"><span className={styles.long}>The box</span><span className={styles.short}>Box</span></a>
        <a href="#craft"><span className={styles.long}>Find, mine, create</span><span className={styles.short}>Craft</span></a>
        <a href="#atelier"><span className={styles.long}>The atelier</span><span className={styles.short}>Atelier</span></a>
        <a href="#commission"><span className={styles.long}>Commission</span><span className={styles.short}>Commission</span></a>
      </nav>
    </>
  );
}
