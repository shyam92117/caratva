"use client";

import { useRef, useState } from "react";
import styles from "./Zoom.module.css";

/**
 * Look closer: with a mouse, the picture magnifies wherever you point; on a
 * phone, a tap magnifies and dragging pans. Full screen fills the display.
 */
export function Zoom({ children, label }: { children: React.ReactNode; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const aim = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    setOrigin({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  const full = () => {
    const el = box.current!;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.().catch(() => {});
  };

  return (
    <div className={styles.wrap}>
      <div
        ref={box}
        className={styles.box}
        data-on={on}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") {
            aim(e);
            setOn(true);
          }
        }}
        onPointerLeave={(e) => e.pointerType === "mouse" && setOn(false)}
        onPointerMove={(e) => (e.pointerType === "mouse" || on) && aim(e)}
        onClick={(e) => {
          aim(e as unknown as React.PointerEvent);
          setOn((v) => !v);
        }}
        role="group"
        aria-label={`${label}. Point or tap to magnify.`}
      >
        <div className={styles.inner} style={{ transformOrigin: `${origin.x}% ${origin.y}%` }}>
          {children}
        </div>
      </div>
      <div className={styles.bar}>
        <span className={styles.hint}>
          <span className={styles.mouse}>Point anywhere to see every detail</span>
          <span className={styles.touch}>Tap to look closer, drag to move around</span>
        </span>
        <button type="button" className={styles.full} onClick={full}>
          Full screen
        </button>
      </div>
    </div>
  );
}
