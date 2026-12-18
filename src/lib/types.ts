export type House = "natural" | "laboratory-grown" | "gem";
export type Shape = "round" | "oval" | "princess" | "emerald" | "pear" | "cushion";

export type Stone = {
  slug: string;
  house: House;
  /** Plain-words name shown on cards, e.g. "Natural diamond" or "Ruby (Manik)". */
  kind: string;
  shape: Shape;
  carat: number;
  /** Diamonds: D–K. Gems: a short colour description. */
  colour: string;
  /** Diamonds: FL–SI2. Gems: "Eye clean" etc. */
  clarity: string;
  cut?: string;
  lab: "GIA" | "IGI" | "GRS" | "GII";
  reportNo: string;
  origin: string;
  cutIn: string;
  daysToCut?: number;
  treatment?: string;
  graha?: string;
  /** Price of the loose stone in rupees, before GST. */
  price: number;
  shipsInDays: number;
  image: string;
  /** Girdle diameter in millimetres (longest side for fancy shapes). */
  mm: number;
};
