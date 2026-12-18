import type { Stone } from "./types";

/**
 * Sample stones for the preview. Prices are illustrative and report numbers
 * start with SAMPLE, so nobody mistakes them for real certificates.
 */
export const stones: Stone[] = [
  { slug: "round-natural-0-50-g-vs2", house: "natural", kind: "Natural diamond", shape: "round", carat: 0.5, colour: "G", clarity: "VS2", cut: "Excellent", lab: "GIA", reportNo: "SAMPLE-2201", origin: "Botswana", cutIn: "Surat", daysToCut: 9, price: 118000, shipsInDays: 3, image: "round-white", mm: 5.1 },
  { slug: "round-natural-0-71-f-vs1", house: "natural", kind: "Natural diamond", shape: "round", carat: 0.71, colour: "F", clarity: "VS1", cut: "Excellent", lab: "GIA", reportNo: "SAMPLE-2202", origin: "Canada", cutIn: "Surat", daysToCut: 11, price: 248000, shipsInDays: 3, image: "round-white", mm: 5.75 },
  { slug: "round-natural-1-01-d-if", house: "natural", kind: "Natural diamond", shape: "round", carat: 1.01, colour: "D", clarity: "IF", cut: "Excellent", lab: "GIA", reportNo: "SAMPLE-2203", origin: "Botswana", cutIn: "Mumbai", daysToCut: 21, price: 1490000, shipsInDays: 5, image: "round-white", mm: 6.45 },
  { slug: "round-natural-1-02-g-vs2", house: "natural", kind: "Natural diamond", shape: "round", carat: 1.02, colour: "G", clarity: "VS2", cut: "Excellent", lab: "GIA", reportNo: "SAMPLE-2204", origin: "Namibia", cutIn: "Surat", daysToCut: 14, price: 545000, shipsInDays: 3, image: "round-white", mm: 6.45 },
  { slug: "oval-natural-1-02-g-vs1", house: "natural", kind: "Natural diamond", shape: "oval", carat: 1.02, colour: "G", clarity: "VS1", cut: "Very good", lab: "GIA", reportNo: "SAMPLE-2205", origin: "Botswana", cutIn: "Surat", daysToCut: 16, price: 512000, shipsInDays: 3, image: "oval-white", mm: 8.1 },
  { slug: "oval-natural-0-62-fancy-pink", house: "natural", kind: "Natural diamond", shape: "oval", carat: 0.62, colour: "Fancy light pink", clarity: "SI1", lab: "GIA", reportNo: "SAMPLE-2206", origin: "Australia", cutIn: "Mumbai", daysToCut: 19, price: 1180000, shipsInDays: 7, image: "oval-pink", mm: 6.9 },
  { slug: "princess-natural-0-90-h-vs2", house: "natural", kind: "Natural diamond", shape: "princess", carat: 0.9, colour: "H", clarity: "VS2", cut: "Very good", lab: "IGI", reportNo: "SAMPLE-2207", origin: "Russia", cutIn: "Surat", daysToCut: 10, price: 298000, shipsInDays: 3, image: "round-white", mm: 5.2 },
  { slug: "round-laboratory-grown-1-00-e-vs1", house: "laboratory-grown", kind: "Laboratory-grown diamond", shape: "round", carat: 1.0, colour: "E", clarity: "VS1", cut: "Excellent", lab: "IGI", reportNo: "SAMPLE-3301", origin: "Grown in Surat", cutIn: "Surat", daysToCut: 6, price: 38000, shipsInDays: 3, image: "round-white", mm: 6.4 },
  { slug: "round-laboratory-grown-2-01-f-vs1", house: "laboratory-grown", kind: "Laboratory-grown diamond", shape: "round", carat: 2.01, colour: "F", clarity: "VS1", cut: "Excellent", lab: "IGI", reportNo: "SAMPLE-3302", origin: "Grown in Surat", cutIn: "Surat", daysToCut: 8, price: 96000, shipsInDays: 3, image: "round-white", mm: 8.1 },
  { slug: "oval-laboratory-grown-1-50-e-vvs2", house: "laboratory-grown", kind: "Laboratory-grown diamond", shape: "oval", carat: 1.5, colour: "E", clarity: "VVS2", cut: "Excellent", lab: "IGI", reportNo: "SAMPLE-3303", origin: "Grown in Surat", cutIn: "Surat", daysToCut: 7, price: 61000, shipsInDays: 3, image: "oval-white", mm: 9.3 },
  { slug: "emerald-laboratory-grown-1-20-g-vs1", house: "laboratory-grown", kind: "Laboratory-grown diamond", shape: "emerald", carat: 1.2, colour: "G", clarity: "VS1", cut: "Very good", lab: "IGI", reportNo: "SAMPLE-3304", origin: "Grown in Surat", cutIn: "Surat", daysToCut: 7, price: 42000, shipsInDays: 3, image: "oval-white", mm: 7.0 },
  { slug: "ruby-manik-4-2-ratti", house: "gem", kind: "Ruby (Manik)", shape: "oval", carat: 3.82, colour: "Pigeon's-blood red", clarity: "Eye clean", lab: "GRS", reportNo: "SAMPLE-4401", origin: "Mozambique", cutIn: "Jaipur", treatment: "Unheated", graha: "Surya", price: 410000, shipsInDays: 5, image: "oval-ruby", mm: 9.6 },
  { slug: "blue-sapphire-neelam-4-4-ratti", house: "gem", kind: "Blue sapphire (Neelam)", shape: "oval", carat: 4.0, colour: "Royal blue", clarity: "Eye clean", lab: "GRS", reportNo: "SAMPLE-4402", origin: "Sri Lanka", cutIn: "Jaipur", treatment: "Unheated", graha: "Shani", price: 392000, shipsInDays: 5, image: "oval-sapphire", mm: 9.8 },
  { slug: "yellow-sapphire-pukhraj-5-6-ratti", house: "gem", kind: "Yellow sapphire (Pukhraj)", shape: "oval", carat: 5.1, colour: "Golden yellow", clarity: "Eye clean", lab: "GII", reportNo: "SAMPLE-4403", origin: "Sri Lanka", cutIn: "Jaipur", treatment: "Unheated", graha: "Guru", price: 168000, shipsInDays: 3, image: "oval-yellow", mm: 10.4 },
  { slug: "emerald-panna-3-8-ratti", house: "gem", kind: "Emerald (Panna)", shape: "emerald", carat: 3.46, colour: "Vivid green", clarity: "Minor oil", lab: "GRS", reportNo: "SAMPLE-4404", origin: "Colombia", cutIn: "Jaipur", treatment: "Minor oil", graha: "Budh", price: 296000, shipsInDays: 5, image: "oval-emerald", mm: 9.4 },
  { slug: "pearl-moti-8-ratti", house: "gem", kind: "Pearl (Moti)", shape: "round", carat: 7.3, colour: "White with rose overtone", clarity: "Clean skin", lab: "GII", reportNo: "SAMPLE-4405", origin: "Basra, natural saltwater", cutIn: "Mumbai", treatment: "None", graha: "Chandra", price: 86000, shipsInDays: 3, image: "pearl", mm: 9.0 },
  { slug: "red-coral-moonga-9-ratti", house: "gem", kind: "Red coral (Moonga)", shape: "oval", carat: 8.2, colour: "Ox-blood red", clarity: "Clean", lab: "GII", reportNo: "SAMPLE-4406", origin: "Italy", cutIn: "Jaipur", treatment: "None", graha: "Mangal", price: 42000, shipsInDays: 3, image: "coral", mm: 13.0 },
];

export function getStone(slug: string) {
  return stones.find((s) => s.slug === slug);
}

/** One stone a day, chosen by the date in India, so everyone sees the same one. */
export function stoneOfTheDay(now = new Date()) {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
  let h = 0;
  for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pool = stones.filter((s) => s.house !== "laboratory-grown");
  return pool[h % pool.length];
}
