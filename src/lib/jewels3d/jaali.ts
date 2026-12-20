import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { brilliant, centre, metal, pear, scatter, seat, sparkle } from "./parts";

/**
 * The Jaali Cuff: an open cuff of 18 karat white gold pierced in a Mughal
 * lattice of eight-pointed stars, a diamond at every star point, framed by two
 * rails, with a pear diamond at its heart. The cuff wraps round the y axis and
 * opens at the back (-z).
 */
const R = 1; // radius
const H = 0.82; // height
const OPEN = 0.9; // radians left open at the back

/** Point on the cuff: u around (0 = front, +z), v up. */
function at(u: number, v: number, lift = 0) {
  const r = R + lift;
  return new THREE.Vector3(Math.sin(u) * r, v, Math.cos(u) * r);
}

export function buildJaali(): THREE.Group {
  const g = new THREE.Group();
  const wg = metal.whiteGold();
  const strut = 0.016;
  const span = Math.PI * 2 - OPEN; // u from -span/2 to span/2
  const geos: THREE.BufferGeometry[] = [];
  const stones: THREE.Matrix4[] = [];

  const line = (u0: number, v0: number, u1: number, v1: number) => {
    const pts = [0, 0.5, 1].map((t) => at(u0 + (u1 - u0) * t, v0 + (v1 - v0) * t));
    geos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 6, strut, 6));
  };

  // eight-pointed stars (two interlaced squares), two rows
  const cols = 15;
  const du = span / cols;
  const rows = [-H * 0.22, H * 0.22];
  const s = 0.16; // star radius in v units
  rows.forEach((v, ri) => {
    for (let c = 0; c < cols; c++) {
      const u = -span / 2 + du * (c + 0.5) + (ri ? du * 0.5 : 0);
      if (Math.abs(u) > span / 2 - du * 0.3) continue;
      const su = s / R; // same size around as up
      const sq = (rot: number) => {
        const p = [0, 1, 2, 3].map((k) => {
          const a = rot + (k * Math.PI) / 2;
          return [u + Math.cos(a) * su, v + Math.sin(a) * s] as const;
        });
        for (let k = 0; k < 4; k++) line(p[k][0], p[k][1], p[(k + 1) % 4][0], p[(k + 1) % 4][1]);
        p.forEach(([pu, pv]) => stones.push(seat(at(pu, pv, 0.012), at(pu, 0).setY(0).normalize(), 0.024)));
      };
      sq(0);
      sq(Math.PI / 4);
      // a small diamond at the star's centre
      stones.push(seat(at(u, v, 0.012), at(u, 0).setY(0).normalize(), 0.034));
    }
  });
  // struts: each star to the rail beside it, and the two rows zig-zagged together
  const uAt = (c: number, ri: number) => -span / 2 + du * (c + 0.5) + (ri ? du * 0.5 : 0);
  for (let c = 0; c < cols; c++) {
    const lo = uAt(c, 0), hi = uAt(c, 1);
    line(lo, rows[0] - s, lo, -H / 2);
    if (Math.abs(hi) <= span / 2 - du * 0.3) {
      line(hi, rows[1] + s, hi, H / 2);
      line(lo, rows[0] + s, hi, rows[1] - s);
      if (c + 1 < cols) line(uAt(c + 1, 0), rows[0] + s, hi, rows[1] - s);
    }
  }
  // top and bottom rails, each set with a row of diamonds
  for (const v of [-H / 2, H / 2]) {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 120; k++) pts.push(at(-span / 2 + (span * k) / 120, v));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.03, 12), wg));
    for (let k = 0; k < 70; k++) {
      const u = -span / 2 + (span * (k + 0.5)) / 70;
      stones.push(seat(at(u, v, 0.03), at(u, 0).setY(0).normalize(), 0.022));
    }
  }
  // rounded ends of the cuff
  for (const u of [-span / 2, span / 2]) {
    const end = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, H, 16), wg);
    end.position.copy(at(u, 0));
    g.add(end);
  }

  g.add(new THREE.Mesh(mergeGeometries(geos), wg));
  g.add(scatter(brilliant(10), sparkle(), stones));

  // the pear diamond at the front, point down, in a white-gold claw setting
  const heart = new THREE.Group();
  heart.position.copy(at(0, 0, 0.09));
  const p = new THREE.Mesh(pear(28), sparkle());
  p.rotation.x = Math.PI / 2; // table faces out (+z)
  p.scale.set(0.15, 0.14, 0.15);
  heart.add(p);
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 10, 60), wg);
  bezel.scale.set(0.95, 1.25, 1);
  bezel.position.set(0, -0.03, -0.04);
  heart.add(bezel);
  g.add(heart);

  return centre(g);
}
