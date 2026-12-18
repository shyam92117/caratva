"use client";

import { useRef } from "react";
import styles from "./SameLight.module.css";

const rows = [
  { label: "1 carat, round, G VS1", natural: "About ₹5.2 lakh", lab: "About ₹38,000" },
  { label: "How it formed", natural: "Over a billion years, 150 km underground", lab: "In weeks, in a reactor in Surat" },
  { label: "Hardness and sparkle", natural: "The same crystal", lab: "The same crystal" },
  { label: "Resale", natural: "Holds value well; we give a written buyback", lab: "Prices keep falling; we offer upgrade credit, not cash" },
  { label: "Report", natural: "GIA or IGI", lab: "IGI, marked laboratory-grown" },
];

/** A natural and a laboratory-grown diamond under one light, with the honest differences. */
export function SameLight() {
  const box = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    box.current!.style.setProperty("--lx", `${((e.clientX - r.left) / r.width) * 100}%`);
    box.current!.style.setProperty("--ly", `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  return (
    <section className="section wrap" aria-labelledby="same-title">
      <h2 id="same-title" className="title">Same light, two stones</h2>
      <p className="lede">Move the light across them. Side by side, your eye cannot tell them apart. The difference is where they came from and what they are worth later.</p>
      <div ref={box} className={styles.stage} onPointerMove={move}>
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/stones/round-white.webp" alt="Natural diamond, 1 carat" width={640} height={640} loading="lazy" />
          <figcaption>Natural diamond</figcaption>
        </figure>
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/stones/round-white.webp" alt="Laboratory-grown diamond, 1 carat" width={640} height={640} loading="lazy" />
          <figcaption>Laboratory-grown diamond</figcaption>
        </figure>
      </div>
      <table className={styles.table}>
        <thead>
          <tr>
            <td />
            <th scope="col">Natural diamond</th>
            <th scope="col">Laboratory-grown diamond</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row">{r.label}</th>
              <td>{r.natural}</td>
              <td>{r.lab}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
