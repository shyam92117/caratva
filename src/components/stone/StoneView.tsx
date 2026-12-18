"use client";

import { useRef, useState } from "react";
import styles from "./StoneView.module.css";

const lights = [
  { id: "day", label: "Daylight" },
  { id: "warm", label: "Warm indoor" },
  { id: "dark", label: "Dark room" },
] as const;

/** The stone under three kinds of light, plus a 10× loupe you can drag across it. */
export function StoneView({ image, alt }: { image: string; alt: string }) {
  const [light, setLight] = useState<(typeof lights)[number]["id"]>("day");
  const [mode, setMode] = useState<"turn" | "loupe">("turn");
  const box = useRef<HTMLDivElement>(null);
  const [lens, setLens] = useState({ x: 50, y: 45, on: false });

  const moveLens = (e: React.PointerEvent) => {
    if (mode !== "loupe") return;
    const r = box.current!.getBoundingClientRect();
    setLens({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, on: true });
  };

  const src = `/stones/${image}.webp`;
  return (
    <div className={styles.view}>
      <div
        ref={box}
        className={styles.stage}
        data-light={light}
        data-mode={mode}
        onPointerMove={moveLens}
        onPointerDown={moveLens}
        onPointerLeave={() => setLens((l) => ({ ...l, on: false }))}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={640} height={640} fetchPriority="high" className={styles.img} />
        {mode === "loupe" && (
          <span
            className={styles.lens}
            data-on={lens.on}
            aria-hidden
            style={{
              left: `${lens.x}%`,
              top: `${lens.y}%`,
              backgroundImage: `url(${src})`,
              backgroundSize: `${(box.current?.clientWidth ?? 500) * 0.74 * 3}px auto`,
              backgroundPosition: `${lens.x}% ${lens.y}%`,
            }}
          />
        )}
      </div>
      <div className={styles.controls}>
        <div role="group" aria-label="Light" className={styles.seg}>
          {lights.map((l) => (
            <button key={l.id} type="button" aria-pressed={light === l.id} onClick={() => setLight(l.id)}>
              {l.label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="View" className={styles.seg}>
          <button type="button" aria-pressed={mode === "turn"} onClick={() => setMode("turn")}>Turn</button>
          <button type="button" aria-pressed={mode === "loupe"} onClick={() => setMode("loupe")}>10× loupe</button>
        </div>
      </div>
      <p className={styles.caption}>
        {mode === "loupe" ? "Drag across the stone to look closer." : "A sample photo. Every real stone gets its own 360° video."}
      </p>
    </div>
  );
}
