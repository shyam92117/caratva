import * as THREE from "three";
import { brilliant, centre, gem, metal, pearl, roseCut, scatter, sparkle } from "./parts";

/**
 * Chandbali of Two Moons: a pair of crescent earrings in 22 karat gold, each
 * hung from a flower stud of rose-cut diamonds round a ruby, the crescent set
 * with Burmese rubies and fringed with a rain of natural pearls. Faces +z.
 */
function earring(gold: THREE.Material, ruby: THREE.Material, dia: THREE.Material, pr: THREE.Material): THREE.Group {
  const e = new THREE.Group();
  const face = (m: THREE.Object3D) => ((m.rotation.x = Math.PI / 2), m);

  // the stud: a flower of rose-cut diamonds round a ruby
  const stud = new THREE.Group();
  stud.position.set(0, 1.02, 0);
  const back = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 48), gold);
  back.rotation.x = Math.PI / 2;
  back.position.z = -0.03;
  stud.add(back);
  const rc = roseCut(10);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const d = face(new THREE.Mesh(rc, dia));
    d.scale.set(0.055, 0.05, 0.055);
    d.position.set(Math.cos(a) * 0.115, Math.sin(a) * 0.115, 0);
    stud.add(d);
  }
  const c = face(new THREE.Mesh(brilliant(16), ruby));
  c.scale.set(0.06, 0.06, 0.06);
  c.position.z = 0.04;
  stud.add(c);
  e.add(stud);

  // link
  const link = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.016, 10, 32), gold);
  link.position.set(0, 0.82, 0);
  link.rotation.y = Math.PI / 2;
  e.add(link);

  // the crescent, horns up
  const R0 = 0.66, R1 = 0.46, OFF = 0.16;
  const a0 = (150 * Math.PI) / 180, a1 = (30 * Math.PI) / 180;
  const shape = new THREE.Shape();
  shape.absarc(0, 0, R0, a0, a1 + Math.PI * 2, false);
  const ia0 = Math.asin((R0 * Math.sin(a1) - OFF) / R1);
  shape.absarc(0, OFF, R1, ia0 + Math.PI * 2, Math.PI - ia0, true);
  shape.closePath();
  const cres = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 4, curveSegments: 64 }), gold);
  cres.position.z = -0.05;
  e.add(cres);
  // horns rise to meet the link
  for (const sx of [-1, 1]) {
    const tip = new THREE.Vector3(sx * R0 * Math.cos(a1) * 0.9, R0 * Math.sin(a1) + 0.02, 0);
    const curve = new THREE.QuadraticBezierCurve3(tip, new THREE.Vector3(sx * 0.3, 0.75, 0), new THREE.Vector3(0, 0.79, 0));
    e.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.018, 8), gold));
  }

  // rubies along the middle of the crescent
  const mid = (R0 + R1) / 2;
  const rubies: THREE.Matrix4[] = [];
  const N = 15;
  for (let i = 0; i < N; i++) {
    const a = (160 + (220 * i) / (N - 1)) * (Math.PI / 180);
    const yoff = OFF * 0.5 * (1 - Math.abs(Math.sin(a)));
    const p = new THREE.Vector3(Math.cos(a) * (mid + 0.01), Math.sin(a) * (mid + 0.01) + (Math.sin(a) > 0 ? yoff : 0), 0.06);
    rubies.push(new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), new THREE.Vector3(0.05, 0.045, 0.05)));
  }
  e.add(scatter(brilliant(12), ruby, rubies));
  // a line of tiny gold beads on the outer and inner edges
  const beadG = new THREE.SphereGeometry(1, 8, 6);
  const edge: THREE.Matrix4[] = [];
  for (let i = 0; i <= 70; i++) {
    const a = (155 + (230 * i) / 70) * (Math.PI / 180);
    edge.push(new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * (R0 - 0.02), Math.sin(a) * (R0 - 0.02), 0.06), new THREE.Quaternion(), new THREE.Vector3(0.016, 0.016, 0.016)));
  }
  e.add(scatter(beadG, gold, edge));
  // an inner row of small rose-cut diamonds along the inside of the moon
  const inner: THREE.Matrix4[] = [];
  for (let i = 0; i < 26; i++) {
    const a = (200 + (140 * i) / 25) * (Math.PI / 180);
    const p = new THREE.Vector3(Math.cos(a) * (R1 + 0.045), Math.sin(a) * (R1 + 0.045) + OFF, 0.05);
    inner.push(new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), new THREE.Vector3(0.026, 0.024, 0.026)));
  }
  e.add(scatter(roseCut(8), dia, inner));

  // a rose-cut diamond drop inside the crescent
  const drop = face(new THREE.Mesh(roseCut(12), dia));
  drop.scale.set(0.1, 0.09, 0.12);
  drop.position.set(0, 0.2, 0.01);
  e.add(drop);
  const dropLink = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.46, 8), gold);
  dropLink.position.set(0, 0.54, 0);
  e.add(dropLink);

  // the rain of pearls: strands hanging from the lower edge, longest in the middle
  const pearls: THREE.Matrix4[] = [];
  const S = 19;
  for (let i = 0; i < S; i++) {
    const a = (195 + (150 * i) / (S - 1)) * (Math.PI / 180);
    const base = new THREE.Vector3(Math.cos(a) * R0, Math.sin(a) * R0, 0);
    const len = 2 + Math.round(2 * Math.sin(((i + 0.5) / S) * Math.PI));
    for (let k = 0; k < len; k++) {
      const p = base.clone().add(new THREE.Vector3(Math.cos(a) * 0.02, -0.075 - k * 0.085, 0));
      const s = k === len - 1 ? 0.042 : 0.034;
      pearls.push(new THREE.Matrix4().compose(p, new THREE.Quaternion(), new THREE.Vector3(s, s, s)));
    }
  }
  e.add(scatter(new THREE.SphereGeometry(1, 24, 16), pr, pearls));
  return e;
}

export function buildChandbali(): THREE.Group {
  const g = new THREE.Group();
  const gold = metal.gold22();
  const ruby = gem("ruby");
  const dia = sparkle();
  const pr = pearl();
  for (const side of [-1, 1]) {
    const e = earring(gold, ruby, dia, pr);
    e.position.x = side * 0.82;
    e.rotation.y = side * -0.18;
    g.add(e);
  }
  return centre(g);
}
