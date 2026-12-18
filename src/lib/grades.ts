/** Plain-language meaning of each grade, shown when a grade is tapped. */
export const colourScale = ["D", "E", "F", "G", "H", "I", "J", "K"] as const;
export const clarityScale = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"] as const;

export const gradeMeaning: Record<string, string> = {
  D: "Colourless. The rarest white, with no tint even to a trained eye.",
  E: "Colourless. Only a grader comparing side by side sees a difference from D.",
  F: "Colourless. Looks icy white in any setting.",
  G: "Near colourless. Looks white to the eye, and costs noticeably less than D to F.",
  H: "Near colourless. White face-up; a faint warmth shows only from the side.",
  I: "Near colourless. A slight warmth, flattering in yellow gold.",
  J: "Near colourless. Warm; best set in yellow or rose gold.",
  K: "Faint colour. Visibly warm, priced well below whiter stones.",
  FL: "Flawless. Nothing inside or on the surface at 10× magnification.",
  IF: "Internally flawless. Only tiny surface marks at 10×.",
  VVS1: "Very, very slightly included. Very hard to see even at 10×.",
  VVS2: "Very, very slightly included. Hard to see at 10×.",
  VS1: "Very slightly included. Seen at 10×, never by the eye.",
  VS2: "Very slightly included. Seen at 10×; eye clean in almost every stone.",
  SI1: "Slightly included. Usually eye clean; check the video.",
  SI2: "Slightly included. Sometimes visible to the eye; check the video.",
  Excellent: "The top cut grade. Light returns through the top as strongly as possible.",
  "Very good": "A close second to Excellent; most people cannot tell them apart.",
};

/** Stones that look the same to the eye as top grades but cost less. */
export function isSweetSpot(colour: string, clarity: string) {
  return ["F", "G", "H"].includes(colour) && ["VS1", "VS2"].includes(clarity);
}
