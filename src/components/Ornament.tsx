"use client";

import { useEffect, useState } from "react";
import styles from "./SiteHeader.module.css";

const rooms = [
  { href: "#box", long: "The box", short: "Box" },
  { href: "#craft", long: "Find, mine, create", short: "Craft" },
  { href: "#wedding", long: "The wedding", short: "Wedding" },
  { href: "#atelier", long: "The atelier", short: "Atelier" },
  { href: "#commission", long: "Commission", short: "Commission" },
];

/** visionOS-style ornament: a glass bar of rooms that floats in once you begin to scroll. */
export function Ornament() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const on = () => setShown(window.scrollY > window.innerHeight * 0.35);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <nav aria-label="Rooms" className={`glass ${styles.ornament}`} data-shown={shown}>
      {rooms.map((r) => (
        <a key={r.href} href={r.href}>
          <span className={styles.long}>{r.long}</span>
          <span className={styles.short}>{r.short}</span>
        </a>
      ))}
    </nav>
  );
}
