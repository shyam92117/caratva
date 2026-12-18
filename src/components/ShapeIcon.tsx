import type { Shape } from "@/lib/types";

const paths: Record<Shape, string> = {
  round: "M20 4a16 16 0 1 0 0.01 0Z M20 4 L12 14 L20 36 L28 14 Z M4 20 L12 14 M36 20 L28 14",
  oval: "M20 2c9 0 13 8 13 18s-4 18-13 18S7 30 7 20 11 2 20 2Z M20 2 L14 14 L20 38 L26 14 Z",
  princess: "M6 6h28v28H6Z M6 6 L20 20 L34 6 M6 34 L20 20 L34 34",
  emerald: "M12 4h16l6 6v20l-6 6H12l-6-6V10Z M15 9h10l4 4v14l-4 4H15l-4-4V13Z",
  pear: "M20 2c6 8 13 16 13 24a13 13 0 0 1-26 0C7 18 14 10 20 2Z M20 2 L15 22 L20 38 L25 22 Z",
  cushion: "M10 5h20q5 0 5 5v20q0 5-5 5H10q-5 0-5-5V10q0-5 5-5Z M5 10 L20 20 L35 10 M5 30 L20 20 L35 30",
};

export function ShapeIcon({ shape, size = 28 }: { shape: Shape; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
      <path d={paths[shape]} />
    </svg>
  );
}
