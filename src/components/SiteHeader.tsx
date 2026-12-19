import Link from "next/link";
import styles from "./SiteHeader.module.css";
import { Logo } from "./Logo";
import { Ornament } from "./Ornament";

/** A quiet top line, and a floating glass bar of the four rooms, within reach of the thumb. */
export function SiteHeader() {
  return (
    <>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="Caratva home"><Logo size={34} /></Link>
        <p className={styles.tag}>High jewellery, made to order</p>
        <a href="#commission" className={`button glassy ${styles.cta}`}>By appointment</a>
      </header>
      <Ornament />
    </>
  );
}
