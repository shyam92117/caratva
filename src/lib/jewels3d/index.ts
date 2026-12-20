import type * as THREE from "three";
import { buildNeelam } from "./neelam";

export { MODELS } from "./ids";

export function build(id: string): THREE.Group {
  switch (id) {
    case "neelam":
      return buildNeelam();
    default:
      throw new Error(`No 3D model for ${id} yet`);
  }
}
