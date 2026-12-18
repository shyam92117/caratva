export type PieceId = "haar" | "neelam" | "chandbali" | "jaali" | "navaratna" | "signet";

export type Piece = {
  id: PieceId;
  name: string;
  /** Short name for the brass plate in the box. */
  short: string;
  deva: string;
  kind: string;
  line: string;
  story: string;
  stones: string[];
  metal: string;
  hours: number;
  weeks: string;
  /** What the owner can make theirs. */
  yours: string;
  /** Set when a photograph or AI design picture exists in /public/pieces. */
  photo?: string;
};

/**
 * Six design concepts for the box. Each is made once, to order, for one owner.
 * Stones are found or mined for the commission; weights are the design's intent.
 */
export const pieces: Piece[] = [
  {
    id: "haar",
    photo: "/pieces/haar.webp",
    short: "The Collar",
    name: "The Sovereign's Collar",
    deva: "शाही हार",
    kind: "Bridal collar",
    line: "Thirteen old-mine diamonds in kundan, and a fringe of carved emeralds.",
    story: "Cut the old way, with fewer, broader facets that hold candlelight rather than throw it. The emeralds are carved by hand in Jaipur, each leaf turned to face the one beside it.",
    stones: ["13 old-mine cut diamonds, about 28 ct", "13 carved Colombian emerald drops, about 140 ct"],
    metal: "22 karat gold, kundan and meenakari on the reverse",
    hours: 1400,
    weeks: "26 to 32 weeks",
    yours: "Your family's colours enamelled on the reverse, where only you will see them.",
  },
  {
    id: "neelam",
    photo: "/pieces/neelam.webp",
    short: "Neelam",
    name: "Neelam Rajkumari",
    deva: "नीलम राजकुमारी",
    kind: "Cocktail ring",
    line: "A cushion sapphire the blue of cornflowers, in a double halo.",
    story: "Velvety, unheated cornflower-blue sapphires are among the rarest gems on earth. We search for one that matches your skin in daylight and at night, and set it so the halo frames it without competing.",
    stones: ["Cushion blue sapphire, unheated, 6 to 9 ct", "50 brilliant diamonds in two halos, about 1.6 ct"],
    metal: "Platinum 950",
    hours: 320,
    weeks: "10 to 14 weeks",
    yours: "Your initials hidden in the gallery beneath the stone.",
  },
  {
    id: "chandbali",
    photo: "/pieces/chandbali.webp",
    short: "Two Moons",
    name: "Chandbali of Two Moons",
    deva: "दो चाँद",
    kind: "Earrings",
    line: "Crescent moons of rubies, with a rain of natural pearls.",
    story: "A Hyderabadi form drawn lighter than tradition, so a pair this grand still sits easily through a long evening. Natural saltwater pearls are matched by lustre, one strand at a time.",
    stones: ["Burmese rubies, about 6 ct", "Rose-cut diamonds, about 2 ct", "Natural saltwater pearls, matched"],
    metal: "22 karat gold",
    hours: 460,
    weeks: "14 to 18 weeks",
    yours: "The pearl length and the weight balanced to your ear.",
  },
  {
    id: "jaali",
    photo: "/pieces/jaali.webp",
    short: "Jaali Cuff",
    name: "The Jaali Cuff",
    deva: "जाली",
    kind: "Cuff",
    line: "Mughal lattice pierced in white gold, with a pear diamond at its heart.",
    story: "Drawn from the stone screens of Fatehpur Sikri. Every star in the lattice is pierced, then set with a diamond so small it reads as light rather than stone.",
    stones: ["Pear diamond, D to F colour, about 3 ct", "Pavé diamonds through the lattice, about 4.2 ct"],
    metal: "18 karat white gold",
    hours: 610,
    weeks: "16 to 20 weeks",
    yours: "Your wrist measured in person; the opening shaped to slip on and stay.",
  },
  {
    id: "navaratna",
    photo: "/pieces/navaratna.webp",
    short: "Navaratna",
    name: "The Navaratna Medallion",
    deva: "नवरत्न",
    kind: "Pendant",
    line: "Nine natural, untreated gems in the traditional order, around a ruby.",
    story: "Each of the nine is chosen for the wearer rather than taken from a tray: natural, untreated, and placed in the order set down for the grahas, the ruby for Surya at the centre.",
    stones: ["Ruby at the centre", "Diamond, pearl, red coral, emerald, yellow sapphire, blue sapphire, hessonite, cat's-eye"],
    metal: "22 karat gold",
    hours: 280,
    weeks: "10 to 12 weeks",
    yours: "Gems weighed to your chart by your own astrologer, or ours.",
  },
  {
    id: "signet",
    photo: "/pieces/signet.webp",
    short: "The Signet",
    name: "The Heir's Signet",
    deva: "वंश मुद्रा",
    kind: "Signet ring",
    line: "A step-cut emerald table on a ring engraved with your crest.",
    story: "A ring meant to be handed down. The shoulders carry your family's crest, cut by hand; the emerald is chosen deep enough to read as black in candlelight and green in the sun.",
    stones: ["Step-cut Colombian emerald, 5 to 7 ct", "Six baguette diamonds on the shoulders"],
    metal: "18 karat gold",
    hours: 240,
    weeks: "8 to 12 weeks",
    yours: "Your crest, or one drawn for your family, engraved on both shoulders.",
  },
];

export function getPiece(id: string) {
  return pieces.find((p) => p.id === id);
}
