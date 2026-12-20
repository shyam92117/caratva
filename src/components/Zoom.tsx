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
  // iPhone Safari has no full screen for pictures, so it fills the window instead
  const [big, setBig] = useState(false);

  const aim = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    setOrigin({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  const full = () => {
    const el = box.current!;
    if (document.fullscreenElement) return void document.exitFullscreen();
    if (big) return setBig(false);
    if (el.requestFullscreen) void el.requestFullscreen().catch(() => setBig(true));
    else setBig(true);
  };

  return (
    <div className={styles.wrap} data-big={big}>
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
          <span className={styles.touch}>Tap to zoom in</span>
        </span>
        <button type="button" className={styles.full} onClick={full}>
          {big ? "Close full screen" : "Full screen"}
        </button>
      </div>
    </div>
  );
}
