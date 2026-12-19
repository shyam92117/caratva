import styles from "./SiteFooter.module.css";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <p className={styles.brand}><Logo size={46} /></p>
        <p className={styles.small}>High jewellery in natural diamonds and gems, made to order in Mumbai. Sittings by appointment.</p>
        <p className={styles.small}>&ldquo;Diamond&rdquo; on this site always means a natural diamond. We never describe a piece as an investment, and we never promise what a gem will do for you.</p>
        <p className={styles.small}>This is a preview. The six pieces are design concepts; stones and weights are the design&rsquo;s intent and are sourced for each commission.</p>
      </div>
    </footer>
  );
}
