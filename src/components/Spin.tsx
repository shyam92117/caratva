"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Spin.module.css";

/**
 * A 360-degree spin made from a turntable film: the film is cut into still
 * frames, and dragging (or swiping) turns the piece through them. Left alone it
 * turns slowly by itself. Frames load only when the spin is opened.
 */
export function Spin({ id, frames, label }: { id: string; frames: number; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(0);

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const imgs: HTMLImageElement[] = [];
    let count = 0;
    let alive = true;
    let pos = 0; // frame position, fractional
    let vel = 0;
    let shown = -1;
    let drag: { x: number; pos: number; t: number } | null = null;
    let idleFrom = performance.now();
    let raf = 0;

    const draw = (i: number) => {
      const img = imgs[i];
      if (!img?.complete || !img.naturalWidth) return;
      if (c.width !== img.naturalWidth) {
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
      }
      ctx.drawImage(img, 0, 0);
      shown = i;
    };

    // load the first frame first, then the rest
    for (let i = 0; i < frames; i++) {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (!alive) return;
        count++;
        setLoaded(count);
        if (i === 0) draw(0);
      };
      img.src = `/spins/${id}/${String(i).padStart(3, "0")}.webp`;
      imgs.push(img);
    }

    const tick = (now: number) => {
      if (!drag) {
        pos += vel;
        vel *= 0.92;
        if (!reduce && count === frames && now - idleFrom > 1500 && Math.abs(vel) < 0.05) pos += 0.22;
      }
      const i = ((Math.round(pos) % frames) + frames) % frames;
      if (i !== shown) draw(i);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const perPx = () => frames / Math.max(240, c.getBoundingClientRect().width * 1.1);
    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, pos, t: performance.now() };
      c.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const np = drag.pos - (e.clientX - drag.x) * perPx();
      vel = np - pos;
      pos = np;
    };
    const up = () => {
      drag = null;
      idleFrom = performance.now();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      pos += e.key === "ArrowRight" ? frames / 24 : -frames / 24;
      idleFrom = performance.now();
    };
    c.addEventListener("pointerdown", down);
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", up);
    c.addEventListener("keydown", key);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      c.removeEventListener("pointerdown", down);
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerup", up);
      c.removeEventListener("pointercancel", up);
      c.removeEventListener("keydown", key);
    };
  }, [id, frames]);

  return (
    <div className={styles.stage} data-spin={id} data-ready={loaded === frames}>
      <canvas ref={canvas} className={styles.canvas} tabIndex={0} role="img" aria-label={`${label}, turning all the way round. Drag, swipe or use the arrow keys to turn it.`} />
      {loaded < frames && (
        <div className={styles.progress} aria-hidden>
          <span style={{ width: `${(loaded / frames) * 100}%` }} />
        </div>
      )}
    </div>
  );
}
