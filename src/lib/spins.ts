/**
 * Pieces that have a filmed 360-degree spin (frames in /public/spins/<id>/) and,
 * where the film worked, an end-over-end flip (/public/spins/<id>/flip/).
 * Turn frames where the film dissolved instead of turning were removed
 * (ring 46-50, cuff 20-23 and 45-48). Flip frames are spaced by movement.
 * The chandbalis' flip film only turned sideways, and the collar's flip invented a
 * different necklace when upside down (closed round, drops pointing up), so both are left out.
 */
import type { SpinSet } from "@/components/Spin";

export const SPINS: Record<string, SpinSet> = {
  haar: { turn: 72 },
  neelam: { turn: 67, flip: 72 },
  chandbali: { turn: 72 },
  jaali: { turn: 64, flip: 72 },
  navaratna: { turn: 72, flip: 72 },
  signet: { turn: 72, flip: 72 },
};
