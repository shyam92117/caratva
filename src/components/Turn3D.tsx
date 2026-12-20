"use client";

import { useEffect, useRef } from "react";
import styles from "./Turn3D.module.css";

/**
 * The jewel lifted out of its case, floating in the light. Drag (or swipe) to
 * turn it in 3D and catch the light on the metal; left alone it sways slowly.
 */
export function Turn3D({ src, label }: { src: string; label: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const obj = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current!;
    const o = obj.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ry = 0, rx = 0, vy = 0;
    let drag: { x: number; y: number; ry: number; rx: number } | null = null;
    let idleFrom = performance.now();
    let raf = 0;
    const born = performance.now();

    const paint = () => {
      o.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      o.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      // the light slides across the metal as it turns
      o.style.setProperty("--shine", `${50 + ry * 0.9}%`);
    };

    const tick = (now: number) => {
      if (!drag) {
        ry += vy;
        vy *= 0.94;
        if (!reduce && now - idleFrom > 1600) {
          const t = (now - born) / 1000;
          ry += (Math.sin(t * 0.7) * 22 - ry) * 0.02;
          rx += (Math.sin(t * 0.5) * 6 - rx) * 0.02;
        }
      }
      ry = Math.max(-80, Math.min(80, ry));
      paint();
      raf = requestAnimationFrame(tick);
    };

    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY, ry, rx };
      el.setPointerCapture(e.pointerId);
      el.dataset.drag = "true";
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const nry = drag.ry + (e.clientX - drag.x) * 0.45;
      vy = (nry - ry) * 0.5;
      ry = nry;
      rx = Math.max(-35, Math.min(35, drag.rx - (e.clientY - drag.y) * 0.3));
    };
    const up = () => {
      drag = null;
      idleFrom = performance.now();
      el.dataset.drag = "false";
    };
    const key = (e: KeyboardEvent) => {
      const k = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key];
      if (!k) return;
      e.preventDefault();
      ry += k[0];
      rx = Math.max(-35, Math.min(35, rx + k[1]));
      idleFrom = performance.now();
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("keydown", key);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("keydown", key);
    };
  }, [src]);

  return (
    <div ref={stage} className={styles.stage} data-turn tabIndex={0} role="img" aria-label={`${label}, out of the case. Drag or use the arrow keys to turn it.`}>
      <div ref={obj} className={styles.obj} style={{ ["--mask" as string]: `url(${src})` }}>
        {/* a few layers behind give the metal some thickness as it turns */}
        {[3, 2, 1].map((d) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={d} src={src} alt="" className={styles.layer} style={{ transform: `translateZ(${-d * 2}px)`, filter: `brightness(${0.45 + d * 0.08})` }} draggable={false} />
        ))}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className={styles.front} draggable={false} />
        <span className={styles.shine} aria-hidden />
      </div>
      <span className={styles.floor} aria-hidden />
    </div>
  );
}
