"use client";

import { useEffect, useRef } from "react";

type Spark = { x: number; y: number; r: number; vx: number; vy: number; phase: number; speed: number; hue: string; life?: number };

const hues = ["255, 236, 190", "255, 255, 255", "232, 170, 240", "214, 185, 127"];

/** A four-pointed glint with a soft halo. */
function glint(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, hue: string) {
  ctx.globalAlpha = a;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
  g.addColorStop(0, `rgba(${hue}, 0.9)`);
  g.addColorStop(1, `rgba(${hue}, 0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(${hue}, 1)`;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 4);
  ctx.quadraticCurveTo(x, y, x + r * 4, y);
  ctx.quadraticCurveTo(x, y, x, y + r * 4);
  ctx.quadraticCurveTo(x, y, x - r * 4, y);
  ctx.quadraticCurveTo(x, y, x, y - r * 4);
  ctx.fill();
}

/**
 * Sparkles over the velvet: glints that twinkle and drift, a shooting glint now
 * and then, and a few that trail from the cursor. With reduced motion they only
 * twinkle in place.
 */
export function Sparkles() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let nextShot = last + 2500;
    const field: Spark[] = [];
    const trail: Spark[] = [];
    let shot: { x: number; y: number; vx: number; vy: number; t: number } | null = null;

    const size = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const want = Math.round(Math.min(110, (w * h) / 14000));
      while (field.length < want) {
        field.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.4 + Math.random() * 1.3,
          vx: (Math.random() - 0.5) * 6,
          vy: -3 - Math.random() * 8,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.6,
          hue: hues[Math.floor(Math.random() * hues.length)],
        });
      }
      field.length = want;
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || trail.length > 36) return;
      for (let i = 0; i < 2; i++) {
        trail.push({
          x: e.clientX + (Math.random() - 0.5) * 10,
          y: e.clientY + (Math.random() - 0.5) * 10,
          r: 0.6 + Math.random() * 1.1,
          vx: (Math.random() - 0.5) * 30,
          vy: 10 + Math.random() * 30,
          phase: 0,
          speed: 0,
          hue: hues[Math.floor(Math.random() * hues.length)],
          life: 1,
        });
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const s of field) {
        if (!reduce) {
          s.x += (s.vx + Math.sin(now / 1800 + s.phase) * 4) * dt;
          s.y += s.vy * dt;
          if (s.y < -10) {
            s.y = h + 10;
            s.x = Math.random() * w;
          }
          if (s.x < -10) s.x = w + 10;
          if (s.x > w + 10) s.x = -10;
        }
        const tw = Math.pow(Math.max(0, Math.sin(now / 1000 * s.speed + s.phase)), 6);
        glint(ctx, s.x, s.y, s.r * (0.5 + tw), 0.15 + tw * 0.85, s.hue);
      }
      for (let i = trail.length - 1; i >= 0; i--) {
        const s = trail[i];
        s.life! -= dt * 1.4;
        if (s.life! <= 0) {
          trail.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        glint(ctx, s.x, s.y, s.r * (0.6 + s.life!), s.life!, s.hue);
      }
      if (!reduce) {
        if (!shot && now > nextShot) {
          const fromLeft = Math.random() < 0.5;
          shot = { x: fromLeft ? -40 : w + 40, y: Math.random() * h * 0.5, vx: (fromLeft ? 1 : -1) * (520 + Math.random() * 300), vy: 140 + Math.random() * 120, t: 0 };
          nextShot = now + 4000 + Math.random() * 5000;
        }
        if (shot) {
          shot.t += dt;
          shot.x += shot.vx * dt;
          shot.y += shot.vy * dt;
          const len = 0.12;
          const grad = ctx.createLinearGradient(shot.x, shot.y, shot.x - shot.vx * len, shot.y - shot.vy * len);
          grad.addColorStop(0, "rgba(255, 245, 220, 0.9)");
          grad.addColorStop(1, "rgba(255, 245, 220, 0)");
          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(shot.x, shot.y);
          ctx.lineTo(shot.x - shot.vx * len, shot.y - shot.vy * len);
          ctx.stroke();
          glint(ctx, shot.x, shot.y, 1.6, 1, "255, 250, 235");
          if (shot.x < -100 || shot.x > w + 100 || shot.y > h + 100) shot = null;
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };

    const vis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    size();
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", vis);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", zIndex: 0, pointerEvents: "none" }} />;
}
