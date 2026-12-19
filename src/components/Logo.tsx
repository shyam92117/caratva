/**
 * The Caratva mark: a brilliant-cut diamond seen from above, its facets drawn as a
 * lotus, set inside a Mughal arch. The wordmark sits beside or beneath it.
 */
export function Mark({ size = 40, title }: { size?: number; title?: string }) {
  return (
    <svg width={size} height={size * 1.18} viewBox="0 0 100 118" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} fill="none">
      <defs>
        <linearGradient id="cv-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f8e7bd" />
          <stop offset="0.45" stopColor="#d6b97f" />
          <stop offset="0.75" stopColor="#a8833f" />
          <stop offset="1" stopColor="#e9cf96" />
        </linearGradient>
      </defs>
      <g stroke="url(#cv-gold)" strokeLinejoin="round" strokeLinecap="round">
        {/* Mughal arch */}
        <path d="M8 114 V54 C8 30 26 14 50 4 C74 14 92 30 92 54 V114" strokeWidth="2.4" />
        <path d="M15 114 V56 C15 36 30 22 50 13 C70 22 85 36 85 56 V114" strokeWidth="0.9" opacity="0.7" />
        {/* The diamond: table, crown and lotus-petal facets */}
        <path d="M50 38 L72 58 L50 98 L28 58 Z" strokeWidth="2.2" />
        <path d="M28 58 H72" strokeWidth="1.4" />
        <path d="M39 48 L44 58 L50 98 L56 58 L61 48" strokeWidth="1.1" />
        <path d="M44 58 L50 46 L56 58" strokeWidth="1.1" />
        <path d="M28 58 L39 48 L50 38 L61 48 L72 58" strokeWidth="1.1" />
        {/* Glint */}
        <path d="M76 30 l2.2 -6 l2.2 6 l6 2.2 l-6 2.2 l-2.2 6 l-2.2 -6 l-6 -2.2 Z" fill="url(#cv-gold)" strokeWidth="0.6" />
      </g>
    </svg>
  );
}

export function Logo({ size = 40, stacked = false }: { size?: number; stacked?: boolean }) {
  return (
    <span style={{ display: "inline-flex", flexDirection: stacked ? "column" : "row", alignItems: "center", gap: stacked ? "0.6rem" : "0.7rem" }}>
      <Mark size={size} />
      <span style={{ display: "grid", lineHeight: 1, justifyItems: stacked ? "center" : "start" }}>
        <span
          style={{
            fontFamily: "var(--display)",
            fontWeight: 600,
            fontSize: size * 0.62,
            letterSpacing: "0.32em",
            marginRight: "-0.32em",
            background: "linear-gradient(100deg, #f8e7bd, #d6b97f 45%, #a8833f 75%, #e9cf96)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          CARATVA
        </span>
        <span style={{ fontFamily: "var(--sans)", fontSize: Math.max(9, size * 0.2), letterSpacing: "0.38em", marginTop: size * 0.12, color: "var(--mist)" }}>
          MUMBAI
        </span>
      </span>
    </span>
  );
}
