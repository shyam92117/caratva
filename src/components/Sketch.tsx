import type { PieceId } from "@/lib/pieces";
import styles from "./Sketch.module.css";

/**
 * Atelier sketches: every piece begins as a drawing in gold line on paper.
 * Lines draw themselves when the sketch is shown (data-draw), unless motion is reduced.
 */

type GemTone = { id: string; light: string; mid: string; dark: string };
const tones = {
  diamond: { light: "#ffffff", mid: "#dfe6ee", dark: "#8f9aa8" },
  emerald: { light: "#9ff2c4", mid: "#1fae67", dark: "#064a2b" },
  sapphire: { light: "#b8c8ff", mid: "#3557d8", dark: "#0d1a63" },
  ruby: { light: "#ffb3bf", mid: "#d61f3f", dark: "#5c0616" },
  pearl: { light: "#ffffff", mid: "#efe6d8", dark: "#b7a88f" },
  coral: { light: "#ffb7a5", mid: "#d8452e", dark: "#6e170c" },
  yellow: { light: "#fff3b8", mid: "#f2be2a", dark: "#8a5a00" },
  hessonite: { light: "#ffd1a8", mid: "#e2742a", dark: "#6b2a05" },
  catseye: { light: "#fff6c8", mid: "#b8a24a", dark: "#4d4012" },
} as const;
type Tone = keyof typeof tones;

function Defs({ p }: { p: string }) {
  return (
    <defs>
      {(Object.keys(tones) as Tone[]).map((k) => {
        const t: Omit<GemTone, "id"> = tones[k];
        return (
          <radialGradient key={k} id={`${p}-${k}`} cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor={t.light} />
            <stop offset="0.45" stopColor={t.mid} />
            <stop offset="1" stopColor={t.dark} />
          </radialGradient>
        );
      })}
      <linearGradient id={`${p}-gold`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f6e3b4" />
        <stop offset="0.5" stopColor="#d6b97f" />
        <stop offset="1" stopColor="#8f6f37" />
      </linearGradient>
      <linearGradient id={`${p}-white`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.5" stopColor="#d9dde3" />
        <stop offset="1" stopColor="#8a9099" />
      </linearGradient>
    </defs>
  );
}

/** A round stone seen from above: fill, table and star facets in fine line. */
function Gem({ p, x, y, r, tone, facets = true }: { p: string; x: number; y: number; r: number; tone: Tone; facets?: boolean }) {
  const pts = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    return `${x + Math.cos(a) * r * 0.55},${y + Math.sin(a) * r * 0.55}`;
  }).join(" ");
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={`url(#${p}-${tone})`} className={styles.gem} />
      {facets && r > 7 && (
        <g className={styles.facet}>
          <polygon points={pts} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
            return <line key={i} x1={x + Math.cos(a) * r * 0.55} y1={y + Math.sin(a) * r * 0.55} x2={x + Math.cos(a + Math.PI / 8) * r} y2={y + Math.sin(a + Math.PI / 8) * r} />;
          })}
        </g>
      )}
      <circle cx={x - r * 0.35} cy={y - r * 0.4} r={Math.max(1.2, r * 0.16)} fill="#fff" opacity="0.85" className={styles.glint} />
      <circle cx={x} cy={y} r={r + 2.2} className={styles.line} />
    </g>
  );
}

function Haar({ p }: { p: string }) {
  const n = 13;
  const items = Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const a = Math.PI * (0.1 + 0.8 * t);
    const big = 1 - Math.abs(t - 0.5) * 1.2;
    return { x: 200 - Math.cos(a) * 160, y: 90 + Math.sin(a) * 150, a, r: 9 + big * 8, big };
  });
  return (
    <>
      <path d="M58 104 C 40 60, 60 26, 92 14 M342 104 C 360 60, 340 26, 308 14" className={styles.line} />
      <path d={`M ${items.map((it) => `${it.x} ${it.y}`).join(" L ")}`} className={styles.lineThin} />
      {items.map((it, i) => {
        const dx = Math.cos(it.a) * -1;
        const dy = Math.sin(it.a);
        const ex = it.x + dx * (30 + it.big * 10);
        const ey = it.y + dy * (30 + it.big * 10);
        const rot = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
        return (
          <g key={i}>
            <line x1={it.x + dx * it.r} y1={it.y + dy * it.r} x2={ex - dx * 10} y2={ey - dy * 10} className={styles.lineThin} />
            <g transform={`translate(${ex} ${ey}) rotate(${rot})`}>
              <ellipse rx={7 + it.big * 4} ry={12 + it.big * 7} cy={4} fill={`url(#${p}-emerald)`} className={styles.gem} />
              <path d={`M0 ${-6 - it.big * 4} L0 ${14 + it.big * 8} M0 2 L${-5 - it.big * 2} -3 M0 8 L${5 + it.big * 2} 3`} className={styles.facet} />
              <ellipse rx={8.5 + it.big * 4} ry={13.5 + it.big * 7} cy={4} className={styles.line} />
            </g>
            <Gem p={p} x={it.x} y={it.y} r={it.r} tone="diamond" />
          </g>
        );
      })}
    </>
  );
}

function Neelam({ p }: { p: string }) {
  const halo = (rr: number, count: number, size: number) =>
    Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      // a rounded-square path for a cushion halo
      const k = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) ** 0.55;
      return <Gem key={`${rr}-${i}`} p={p} x={200 + Math.cos(a) * rr * k} y={165 + Math.sin(a) * rr * k * 0.92} r={size} tone="diamond" facets={false} />;
    });
  return (
    <>
      <ellipse cx="200" cy="292" rx="104" ry="40" fill="none" stroke={`url(#${p}-white)`} strokeWidth="11" className={styles.metal} />
      <ellipse cx="200" cy="292" rx="104" ry="40" className={styles.line} />
      <path d="M128 268 C 150 240, 160 230, 168 222 M272 268 C 250 240, 240 230, 232 222" className={styles.line} />
      {halo(92, 30, 5.2)}
      {halo(74, 24, 5.6)}
      <rect x="140" y="108" width="120" height="114" rx="30" fill={`url(#${p}-sapphire)`} className={styles.gem} />
      <g className={styles.facet}>
        <rect x="168" y="134" width="64" height="62" rx="12" />
        <path d="M140 165 L168 165 M260 165 L232 165 M200 108 L200 134 M200 222 L200 196 M150 118 L172 138 M250 118 L228 138 M150 212 L172 192 M250 212 L228 192" />
      </g>
      <ellipse cx="172" cy="132" rx="14" ry="7" fill="#fff" opacity="0.5" className={styles.glint} />
      <rect x="137" y="105" width="126" height="120" rx="32" className={styles.line} />
      {[[142, 110], [258, 110], [142, 220], [258, 220]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="6" fill={`url(#${p}-white)`} className={styles.metal} />
      ))}
    </>
  );
}

function Chandbali({ p }: { p: string }) {
  const one = (cx: number) => {
    const rubies = Array.from({ length: 7 }, (_, i) => {
      const a = Math.PI * (0.18 + 0.64 * (i / 6));
      return <Gem key={i} p={p} x={cx - Math.cos(a) * 62} y={150 + Math.sin(a) * 62} r={i % 2 ? 5 : 7} tone={i % 2 ? "diamond" : "ruby"} facets={false} />;
    });
    const pearls = Array.from({ length: 11 }, (_, i) => {
      const a = Math.PI * (0.12 + 0.76 * (i / 10));
      const len = 3 + (i % 3 === 1 ? 1 : 0);
      return Array.from({ length: len }, (_, k) => (
        <Gem key={`${i}-${k}`} p={p} x={cx - Math.cos(a) * (84 + k * 11)} y={150 + Math.sin(a) * (84 + k * 11)} r={4.6} tone="pearl" facets={false} />
      ));
    });
    return (
      <g key={cx}>
        <path d={`M ${cx - 78} 150 A 78 78 0 0 0 ${cx + 78} 150 A 62 54 0 0 1 ${cx - 78} 150 Z`} fill={`url(#${p}-gold)`} className={styles.metal} />
        <path d={`M ${cx - 78} 150 A 78 78 0 0 0 ${cx + 78} 150 A 62 54 0 0 1 ${cx - 78} 150 Z`} className={styles.line} />
        {rubies}
        {pearls}
        <line x1={cx} y1="96" x2={cx} y2="110" className={styles.line} />
        <Gem p={p} x={cx} y={86} r={11} tone="ruby" />
        <circle cx={cx} cy={86} r={15} fill="none" stroke={`url(#${p}-gold)`} strokeWidth="3" />
      </g>
    );
  };
  return <>{[110, 290].map(one)}</>;
}

function Jaali({ p }: { p: string }) {
  const stars = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 9; c++) {
      const x = 76 + c * 31 + (r % 2) * 15;
      const y = 158 + r * 30;
      const pts = Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        const rr = i % 2 ? 6 : 12;
        return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr * 0.86}`;
      }).join(" ");
      stars.push(
        <g key={`${r}-${c}`}>
          <polygon points={pts} className={styles.lineThin} />
          <circle cx={x} cy={y} r={2.4} fill="#fff" className={styles.pave} />
        </g>,
      );
    }
  return (
    <>
      <clipPath id={`${p}-face`}>
        <path d="M60 140 Q 200 110 340 140 L 340 262 Q 200 236 60 262 Z" />
      </clipPath>
      <path d="M60 140 Q 200 110 340 140 L 340 262 Q 200 236 60 262 Z" fill={`url(#${p}-white)`} opacity="0.9" className={styles.metal} />
      <g clipPath={`url(#${p}-face)`}>{stars}</g>
      <path d="M60 140 Q 200 110 340 140 L 340 262 Q 200 236 60 262 Z" className={styles.line} />
      <path d="M60 140 Q 40 200 60 262 M340 140 Q 360 200 340 262" className={styles.line} />
      <path d="M200 160 C 226 186, 232 206, 216 222 C 208 230, 192 230, 184 222 C 168 206, 174 186, 200 160 Z" fill={`url(#${p}-diamond)`} className={styles.gem} />
      <path d="M200 160 L200 228 M184 200 L216 200 M190 182 L210 216 M210 182 L190 216" className={styles.facet} />
      <path d="M200 154 C 230 184, 238 208, 220 226 C 210 236, 190 236, 180 226 C 162 208, 170 184, 200 154 Z" className={styles.line} />
    </>
  );
}

function Navaratna({ p }: { p: string }) {
  const ring: Tone[] = ["diamond", "pearl", "coral", "emerald", "yellow", "sapphire", "hessonite", "catseye"];
  return (
    <>
      <path d="M200 76 C 150 40, 70 30, 30 8 M200 76 C 250 40, 330 30, 370 8" className={styles.lineThin} />
      <circle cx="200" cy="82" r="10" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="4" />
      <circle cx="200" cy="210" r="116" fill={`url(#${p}-gold)`} className={styles.metal} />
      <circle cx="200" cy="210" r="116" className={styles.line} />
      <circle cx="200" cy="210" r="104" className={styles.lineThin} />
      {ring.map((t, i) => {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        return <Gem key={t} p={p} x={200 + Math.cos(a) * 72} y={210 + Math.sin(a) * 72} r={17} tone={t} facets={!["pearl", "coral", "catseye"].includes(t)} />;
      })}
      <Gem p={p} x={200} y={210} r={34} tone="ruby" />
    </>
  );
}

function Signet({ p }: { p: string }) {
  const oct = (w: number, h: number, c: number) => `M${200 - w + c} ${170 - h} L${200 + w - c} ${170 - h} L${200 + w} ${170 - h + c} L${200 + w} ${170 + h - c} L${200 + w - c} ${170 + h} L${200 - w + c} ${170 + h} L${200 - w} ${170 + h - c} L${200 - w} ${170 - h + c} Z`;
  return (
    <>
      <path d="M118 210 C 96 260, 120 330, 200 340 C 280 330, 304 260, 282 210" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="26" className={styles.metal} />
      <path d="M118 210 C 96 260, 120 330, 200 340 C 280 330, 304 260, 282 210" className={styles.line} />
      <path d="M131 214 C 116 258, 136 314, 200 322 C 264 314, 284 258, 269 214" className={styles.lineThin} />
      <rect x="112" y="104" width="176" height="132" rx="18" fill={`url(#${p}-gold)`} className={styles.metal} />
      <rect x="112" y="104" width="176" height="132" rx="18" className={styles.line} />
      <path d={oct(70, 50, 16)} fill={`url(#${p}-emerald)`} className={styles.gem} />
      <g className={styles.facet}>
        <path d={oct(52, 34, 11)} />
        <path d={oct(34, 18, 6)} />
      </g>
      <path d={oct(73, 53, 17)} className={styles.line} />
      {[-1, 1].map((s) =>
        [0, 1, 2].map((i) => (
          <rect key={`${s}${i}`} x={200 + s * (92 + i * 12) - 4} y={246 + i * 16} width="8" height="16" rx="1.5" fill={`url(#${p}-diamond)`} transform={`rotate(${s * (24 + i * 12)} ${200 + s * (92 + i * 12)} ${254 + i * 16})`} className={styles.gem} />
        )),
      )}
      <path d="M150 250 q 10 -14 22 -4 q -6 12 -22 4 M250 250 q -10 -14 -22 -4 q 6 12 22 4" className={styles.lineThin} />
    </>
  );
}

const drawings: Record<PieceId, (props: { p: string }) => React.ReactElement> = {
  haar: Haar,
  neelam: Neelam,
  chandbali: Chandbali,
  jaali: Jaali,
  navaratna: Navaratna,
  signet: Signet,
};

export function Sketch({ id, draw = false, label, uid }: { id: PieceId; draw?: boolean; label?: string; uid: string }) {
  const Drawing = drawings[id];
  return (
    <svg viewBox="0 0 400 360" className={styles.sketch} data-draw={draw} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <Defs p={uid} />
      <Drawing p={uid} />
    </svg>
  );
}
