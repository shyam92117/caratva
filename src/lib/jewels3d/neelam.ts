import * as THREE from "three";
import { brilliant, cushion, gem, metal, scatter, seat, sparkle } from "./parts";

/**
 * Neelam Rajkumari: a cushion blue sapphire in a double halo of brilliant
 * diamonds, on a platinum band set with pavé diamonds down both shoulders.
 * Units: the band's centre radius is 1.
 */

const SQ = 3.2;
function squircle(t: number, r: number) {
  const k = 1 / Math.pow(Math.pow(Math.abs(Math.cos(t)), SQ) + Math.pow(Math.abs(Math.sin(t)), SQ), 1 / SQ);
  return new THREE.Vector2(Math.cos(t) * r * k, Math.sin(t) * r * k);
}

class SquircleCurve extends THREE.Curve<THREE.Vector3> {
  constructor(private r: number, private y: number) { super(); }
  getPoint(u: number, out = new THREE.Vector3()) {
    const p = squircle(u * Math.PI * 2, this.r);
    return out.set(p.x, this.y, p.y);
  }
}

export function buildNeelam(): THREE.Group {
  const ring = new THREE.Group();
  const plat = metal.platinum();
  const dia = sparkle();
  const small = brilliant(12);

  // ---- the band: a court-shaped shank, a touch fuller under the head
  const band = new THREE.Mesh(new THREE.TorusGeometry(1, 0.085, 32, 220), plat);
  band.scale.set(1, 1, 1.75);
  ring.add(band);

  // ---- pavé down both shoulders: two rows of tiny diamonds in the top of the band
  const pave: THREE.Matrix4[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 13; i++) {
      const a = Math.PI / 2 + side * (0.36 + i * 0.075);
      const n = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
      for (const z of [-0.055, 0.055]) {
        const p = n.clone().multiplyScalar(1.07).setZ(z);
        pave.push(seat(p, n, 0.034));
      }
    }
  }
  ring.add(scatter(small, dia, pave));

  // ---- the head sits above the band
  const head = new THREE.Group();
  head.position.y = 1.2;
  ring.add(head);

  // basket: a squircle gallery rail and four posts down to the band
  head.add(new THREE.Mesh(new THREE.TubeGeometry(new SquircleCurve(0.36, -0.12), 160, 0.022, 12, true), plat));
  head.add(new THREE.Mesh(new THREE.TubeGeometry(new SquircleCurve(0.24, -0.27), 120, 0.02, 12, true), plat));
  for (let k = 0; k < 4; k++) {
    const t = Math.PI / 4 + (k * Math.PI) / 2;
    const top = squircle(t, 0.36), bot = squircle(t, 0.12);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(top.x, 0.09, top.y),
      new THREE.Vector3(top.x * 1.02, -0.12, top.y * 1.02),
      new THREE.Vector3(bot.x * 1.6, -0.27, bot.y * 1.6),
      new THREE.Vector3(bot.x, -0.18 - 0.06, bot.y * 0.4),
    ]);
    head.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.026, 10), plat));
    // claw tip folded over the girdle
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.046, 16, 12), plat);
    tip.position.set(top.x * 0.96, 0.1, top.y * 0.96);
    tip.scale.set(1, 0.7, 1);
    head.add(tip);
  }

  // the sapphire: cushion, table up
  const sapphire = new THREE.Mesh(cushion(40), gem("sapphire"));
  sapphire.scale.set(0.34, 0.3, 0.34);
  sapphire.position.y = 0.0;
  head.add(sapphire);

  // two halos of diamonds following the cushion outline, each on its own rail
  const halo = (r: number, y: number, n: number, s: number) => {
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < n; i++) {
      const p = squircle((i / n) * Math.PI * 2, r);
      out.push(seat(new THREE.Vector3(p.x, y, p.y), new THREE.Vector3(p.x * 0.25, 1, p.y * 0.25), s));
    }
    head.add(new THREE.Mesh(new THREE.TubeGeometry(new SquircleCurve(r, y - s * 0.75), 200, s * 0.55, 10, true), plat));
    return out;
  };
  ring.add(Object.assign(scatter(small, dia, [...halo(0.43, -0.04, 22, 0.05), ...halo(0.55, -0.08, 28, 0.052)]), {}));
  // halos belong to the head
  const haloMesh = ring.children[ring.children.length - 1];
  ring.remove(haloMesh);
  head.add(haloMesh);

  // centre the whole ring on its middle so it turns about itself
  const box = new THREE.Box3().setFromObject(ring);
  const c = box.getCenter(new THREE.Vector3());
  ring.children.forEach((ch) => ch.position.sub(c));
  return ring;
}
