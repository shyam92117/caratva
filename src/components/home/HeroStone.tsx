"use client";

import { useEffect, useRef } from "react";
import styles from "./HeroStone.module.css";

/** Points on the stone that catch the light; each flashes when the light comes from its side. */
const glints = [
  { x: 38, y: 34, a: 220 }, { x: 62, y: 30, a: 310 }, { x: 50, y: 46, a: 270 }, { x: 30, y: 52, a: 170 },
  { x: 70, y: 50, a: 10 }, { x: 44, y: 62, a: 120 }, { x: 58, y: 66, a: 60 }, { x: 50, y: 24, a: 280 },
];

/** One polished stone on black. The pointer, a finger or the phone's tilt moves the light, and the stone flashes. */
export function HeroStone() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: 0.3, y: -0.5 };
    const now = { ...target };
    const glintEls = Array.from(el.querySelectorAll<HTMLElement>("[data-glint]"));
    let raf = 0;
    let idle = 0;
    let visible = true;

    const set = (x: number, y: number) => {
      target.x = Math.max(-1, Math.min(1, x));
      target.y = Math.max(-1, Math.min(1, y));
      idle = 0;
    };
    const onPointer = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      set(e.gamma / 30, (e.beta - 45) / 30);
    };

    const draw = () => {
      const angle = (Math.atan2(now.y, now.x) * 180) / Math.PI;
      el.style.setProperty("--lx", `${50 + now.x * 42}%`);
      el.style.setProperty("--ly", `${50 + now.y * 42}%`);
      el.style.setProperty("--angle", `${angle}deg`);
      el.style.setProperty("--tilt-x", `${now.y * -6}deg`);
      el.style.setProperty("--tilt-y", `${now.x * 8}deg`);
      const strength = Math.min(1, Math.hypot(now.x, now.y) * 1.6);
      for (const g of glintEls) {
        const diff = Math.abs(((angle - Number(g.dataset.glint) + 540) % 360) - 180);
        g.style.opacity = String(Math.max(0, 1 - diff / 28) * strength);
      }
    };

    const tick = (t: number) => {
      idle += 1;
      // With no input for a few seconds, the light drifts on its own, like a lamp swaying.
      if (idle > 180) {
        target.x = Math.sin(t / 2600) * 0.7;
        target.y = Math.cos(t / 3400) * 0.6 - 0.2;
      }
      now.x += (target.x - now.x) * 0.08;
      now.y += (target.y - now.y) * 0.08;
      draw();
      raf = visible ? requestAnimationFrame(tick) : 0;
    };

    // Stop drawing when the stone is scrolled out of view.
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !reduce) raf = requestAnimationFrame(tick);
    });
    io.observe(el);

    draw();
    if (!reduce) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("deviceorientation", onTilt, { passive: true });
      raf = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, []);

  return (
    <div ref={root} className={styles.stage}>
      <div className={styles.pool} aria-hidden />
      <div className={styles.stone}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/stones/round-white.webp" alt="A round brilliant natural diamond on black" width={640} height={640} fetchPriority="high" />
        <span className={styles.fire} aria-hidden />
        <span className={styles.sheen} aria-hidden />
        {glints.map((g, i) => (
          <span key={i} className={styles.glint} data-glint={g.a} style={{ left: `${g.x}%`, top: `${g.y}%` }} aria-hidden />
        ))}
      </div>
      <p className={styles.hint} aria-hidden>
        Move the light
      </p>
    </div>
  );
}
