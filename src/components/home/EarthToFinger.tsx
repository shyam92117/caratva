"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./EarthToFinger.module.css";

const stages = [
  { name: "Rock", text: "Kimberlite, the volcanic rock that carried the crystal up from 150 km below, a billion years ago.", glyph: "rock" },
  { name: "Rough crystal", text: "An octahedron with a frosted skin. A planner maps it in 3D to find the largest clean stone inside.", glyph: "rough" },
  { name: "Cutting wheel", text: "In Surat, a cutter grinds 57 facets on a wheel dusted with diamond, the only thing hard enough to cut it.", glyph: "wheel" },
  { name: "Polish", text: "Each facet is polished to a mirror and checked under a loupe. A one-carat stone takes about two weeks.", glyph: "polish" },
  { name: "On your hand", text: "A karigar sets it in gold you chose, and it reaches you with its report, insured, sealed and signed.", glyph: "ring" },
] as const;

function Glyph({ kind }: { kind: (typeof stages)[number]["glyph"] }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  switch (kind) {
    case "rock":
      return (
        <svg viewBox="0 0 200 200" aria-hidden>
          <path {...common} d="M30 140 L52 82 L96 58 L150 70 L172 120 L150 158 L80 166 Z" />
          <path {...common} d="M52 82 L84 108 L96 58 M84 108 L150 70 M84 108 L80 166 M84 108 L172 120" opacity="0.45" />
          <path {...common} d="M106 112 L116 100 L126 112 L116 124 Z" stroke="var(--gold-light)" />
        </svg>
      );
    case "rough":
      return (
        <svg viewBox="0 0 200 200" aria-hidden>
          <path {...common} d="M100 30 L160 100 L100 170 L40 100 Z" />
          <path {...common} d="M40 100 L100 116 L160 100 M100 30 L100 116 L100 170" opacity="0.5" />
        </svg>
      );
    case "wheel":
      return (
        <svg viewBox="0 0 200 200" aria-hidden>
          <ellipse {...common} cx="100" cy="130" rx="76" ry="22" />
          <ellipse {...common} cx="100" cy="130" rx="40" ry="11" opacity="0.4" />
          <path {...common} d="M100 60 L122 84 L100 112 L78 84 Z" stroke="var(--gold-light)" />
          <path {...common} d="M100 30 L100 60" />
        </svg>
      );
    case "polish":
      return (
        <svg viewBox="0 0 200 200" aria-hidden>
          <path {...common} d="M56 78 L80 58 H120 L144 78 L100 150 Z" />
          <path {...common} d="M56 78 H144 M80 58 L92 78 L100 150 L108 78 L120 58 M92 78 L100 58 L108 78" opacity="0.5" />
          <path {...common} d="M150 44 l6 -14 l6 14 l14 6 l-14 6 l-6 14 l-6 -14 l-14 -6 Z" stroke="var(--gold-light)" />
        </svg>
      );
    case "ring":
      return (
        <svg viewBox="0 0 200 200" aria-hidden>
          <ellipse {...common} cx="100" cy="128" rx="52" ry="46" stroke="var(--gold)" strokeWidth="3" />
          <path {...common} d="M84 70 L92 60 H108 L116 70 L100 92 Z" />
          <path {...common} d="M84 70 H116" opacity="0.5" />
        </svg>
      );
  }
}

/** The source story told as five pictures, one per stage, as you scroll. */
export function EarthToFinger() {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className={`section wrap ${styles.wrap}`} aria-labelledby="earth-title">
      <div className={styles.sticky}>
        <h2 id="earth-title" className="title">From earth to finger</h2>
        <div className={styles.picture}>
          {stages.map((s, i) => (
            <div key={s.name} className={styles.frame} data-on={i === active}>
              <Glyph kind={s.glyph} />
            </div>
          ))}
        </div>
        <div className={styles.progress} aria-hidden>
          <span style={{ transform: `scaleX(${(active + 1) / stages.length})` }} />
        </div>
      </div>
      <ol className={styles.list}>
        {stages.map((s, i) => (
          <li key={s.name} ref={(el) => { items.current[i] = el; }} data-i={i} data-on={i === active}>
            <span className={`num ${styles.step}`}>{i + 1}</span>
            <h3>{s.name}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
