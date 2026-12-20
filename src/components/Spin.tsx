"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Spin.module.css";

export type SpinSet = { turn: number; flip?: number };

/**
 * A 360-degree spin made from turntable films, cut into still frames.
 * Dragging sideways turns the piece round; dragging up or down tumbles it
 * end over end, so it can be seen upside down. Both films start and end on
 * the same front view, so the piece returns to the front before it changes
 * axis. Left alone it turns slowly by itself. Frames load only when opened.
 */
export function Spin({ id, set, label }: { id: string; set: SpinSet; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(0);
  const total = set.turn + (set.flip ?? 0);

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const load = (dir: string, n: number) =>
      Array.from({ length: n }, (_, i) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (!alive) return;
          count++;
          setLoaded(count);
          if (i === 0 && dir === "turn") draw();
        };
        img.src = `/spins/${id}/${dir === "turn" ? "" : "flip/"}${String(i).padStart(3, "0")}.webp`;
        return img;
      });
    let alive = true;
    let count = 0;
    const frames = { h: load("turn", set.turn), v: set.flip ? load("flip", set.flip) : [] };

    let axis: "h" | "v" = "h";
    let pos = 0; // fractional frame on the current axis
    let vel = 0;
    let want: "h" | "v" | null = null; // axis waiting for the piece to come back to the front
    let shown = "";
    let drag: { x: number; y: number; pos: number; locked: "h" | "v" | null } | null = null;
    let lastX = 0, lastY = 0;
    let idleFrom = performance.now();
    let raf = 0;

    const n = () => frames[axis].length;
    const wrap = (p: number) => ((p % n()) + n()) % n();
    function draw() {
      const i = Math.round(wrap(pos)) % n();
      const key = axis + i;
      if (key === shown) return;
      const img = frames[axis][i];
      if (!img?.complete || !img.naturalWidth) return;
      if (c.width !== img.naturalWidth) {
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
      }
      ctx.drawImage(img, 0, 0);
      shown = key;
    }

    const tick = (now: number) => {
      if (want && want !== axis) {
        // glide back to the front view, then change axis
        const p = wrap(pos);
        const target = p > n() / 2 ? n() : 0;
        pos = p + (target - p) * 0.25;
        if (Math.abs(target - pos) < 0.6) {
          axis = want;
          pos = 0;
          want = null;
          // carry on from where the finger is now
          if (drag) Object.assign(drag, { x: lastX, y: lastY, pos: 0 });
        }
      } else if (!drag) {
        pos += vel;
        vel *= 0.92;
        if (!reduce && count === total && now - idleFrom > 1500 && Math.abs(vel) < 0.05) {
          if (axis === "v") want = "h"; // settle back to turning on its own
          else pos += 0.22;
        }
      }
      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const perPx = (len: number) => n() / Math.max(240, len * 1.1);
    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY, pos, locked: null };
      lastX = e.clientX;
      lastY = e.clientY;
      c.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      lastX = e.clientX;
      lastY = e.clientY;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.locked) {
        if (Math.hypot(dx, dy) < 8) return;
        drag.locked = Math.abs(dy) > Math.abs(dx) && set.flip ? "v" : "h";
        if (drag.locked !== axis) want = drag.locked;
      }
      if (want) return; // still gliding back to the front
      const r = c.getBoundingClientRect();
      const np = axis === "h" ? drag.pos - dx * perPx(r.width) : drag.pos - dy * perPx(r.height * 1.6);
      vel = np - pos;
      pos = np;
    };
    const up = () => {
      drag = null;
      idleFrom = performance.now();
    };
    const key = (e: KeyboardEvent) => {
      const map: Record<string, ["h" | "v", number]> = { ArrowLeft: ["h", -1], ArrowRight: ["h", 1], ArrowUp: ["v", 1], ArrowDown: ["v", -1] };
      const k = map[e.key];
      if (!k || (k[0] === "v" && !set.flip)) return;
      e.preventDefault();
      if (k[0] !== axis) want = k[0];
      else pos += (k[1] * n()) / 24;
      idleFrom = performance.now();
    };
    const onMove = move;
    c.addEventListener("pointerdown", down);
    c.addEventListener("pointermove", onMove);
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", up);
    c.addEventListener("keydown", key);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      c.removeEventListener("pointerdown", down);
      c.removeEventListener("pointermove", onMove);
      c.removeEventListener("pointerup", up);
      c.removeEventListener("pointercancel", up);
      c.removeEventListener("keydown", key);
    };
  }, [id, set.turn, set.flip, total]);

  return (
    <div className={styles.stage} data-spin={id} data-ready={loaded === total} data-axes={set.flip ? 2 : 1}>
      <canvas
        ref={canvas}
        className={styles.canvas}
        style={{ touchAction: set.flip ? "none" : "pan-y" }}
        tabIndex={0}
        role="img"
        aria-label={`${label}, turning all the way round${set.flip ? " and end over end" : ""}. Drag or use the arrow keys: left and right to turn it${set.flip ? ", up and down to turn it upside down" : ""}.`}
      />
      {loaded < total && (
        <div className={styles.progress} aria-hidden>
          <span style={{ width: `${(loaded / total) * 100}%` }} />
        </div>
      )}
    </div>
  );
}
