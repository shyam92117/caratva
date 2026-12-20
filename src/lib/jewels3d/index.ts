import type * as THREE from "three";
import { buildNeelam } from "./neelam";
import { buildNavaratna } from "./navaratna";
import { buildSignet } from "./signet";
import { buildJaali } from "./jaali";
import { buildChandbali } from "./chandbali";
import { buildHaar } from "./haar";

export { MODELS } from "./ids";

const builders: Record<string, () => THREE.Group> = {
  neelam: buildNeelam,
  navaratna: buildNavaratna,
  signet: buildSignet,
  jaali: buildJaali,
  chandbali: buildChandbali,
  haar: buildHaar,
};

export function build(id: string): THREE.Group {
  const b = builders[id];
  if (!b) throw new Error(`No 3D model for ${id} yet`);
  return b();
}
