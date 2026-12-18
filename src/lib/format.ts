import type { House, Shape, Stone } from "./types";

export const GST_RATE = 0.03;

export function rupees(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Math.round(n));
}

/** ₹5.45 lakh, ₹1.49 crore, ₹38,000 */
export function rupeesShort(n: number) {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2).replace(/\.?0+$/, "")} crore`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(2).replace(/\.?0+$/, "")} lakh`;
  return rupees(n);
}

export function withGst(price: number) {
  return { price, gst: price * GST_RATE, total: price * (1 + GST_RATE) };
}

/** Astrology gems are sold by ratti; one ratti is taken as 0.91 carat. */
export function ratti(carat: number) {
  return Math.round((carat / 0.91) * 10) / 10;
}

export const houseLabel: Record<House, string> = {
  natural: "Natural diamonds",
  "laboratory-grown": "Laboratory-grown diamonds",
  gem: "Astrology gems",
};

export const shapeLabel: Record<Shape, string> = {
  round: "Round",
  oval: "Oval",
  princess: "Princess",
  emerald: "Emerald cut",
  pear: "Pear",
  cushion: "Cushion",
};

export function weightLine(s: Stone) {
  return s.house === "gem" ? `${s.carat.toFixed(2)} ct, ${ratti(s.carat)} ratti` : `${s.carat.toFixed(2)} ct`;
}

/** "Natural diamond · 1.02 ct · Oval · G · VS1 · GIA SAMPLE-2205" */
export function factsLine(s: Stone) {
  return [s.kind, weightLine(s), shapeLabel[s.shape], s.colour, s.clarity, `${s.lab} ${s.reportNo}`].join(" · ");
}
