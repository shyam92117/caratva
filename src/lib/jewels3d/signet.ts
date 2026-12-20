import * as THREE from "three";
import { baguette, centre, gem, metal, sparkle, stepCut } from "./parts";

/**
 * The Heir's Signet: a heavy 18 karat gold ring with a broad rectangular head
 * holding a step-cut emerald table, three baguette diamonds down each
 * shoulder, and engraved scrolls along the sides. The band's centre radius is 1.
 */
export function buildSignet(): THREE.Group {
  const g = new THREE.Group();
  const gold = metal.gold18();

  // a band that swells from a slim back to a broad, heavy front
  const band = new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 40, 240), gold);
  const p = band.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const a = Math.atan2(y, x);
    const front = Math.max(0, Math.sin(a)); // 1 at the top (head), 0 at the back
    const w = 1.5 + 1.6 * Math.pow(front, 2); // width along z
    const t = 1 + 0.45 * Math.pow(front, 3); // thickness outward
    const r = Math.hypot(x, y);
    const nr = 1 + (r - 1) * t;
    p.setXYZ(i, (x / r) * nr, (y / r) * nr, z * w);
  }
  band.geometry.computeVertexNormals();
  g.add(band);

  // the head: a rounded rectangular table with a stepped collet
  const shape = new THREE.Shape();
  const W = 0.5, L = 0.62, R = 0.12;
  shape.moveTo(-W + R, -L);
  shape.lineTo(W - R, -L); shape.quadraticCurveTo(W, -L, W, -L + R);
  shape.lineTo(W, L - R); shape.quadraticCurveTo(W, L, W - R, L);
  shape.lineTo(-W + R, L); shape.quadraticCurveTo(-W, L, -W, L - R);
  shape.lineTo(-W, -L + R); shape.quadraticCurveTo(-W, -L, -W + R, -L);
  const head = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 6, curveSegments: 16 }), gold);
  head.rotation.x = -Math.PI / 2;
  head.position.y = 1.06;
  g.add(head);

  // the emerald, table up, in a gold collet
  const emerald = new THREE.Mesh(stepCut(1.3), gem("emerald"));
  emerald.scale.set(0.36, 0.34, 0.36);
  emerald.position.y = 1.34;
  g.add(emerald);
  const collet = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.12, 1.06), gold);
  collet.position.y = 1.26;
  g.add(collet);
  // four corner claws
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), gold);
    c.position.set(sx * 0.36, 1.38, sz * 0.47);
    c.scale.set(1, 0.8, 1);
    g.add(c);
  }

  // baguettes down each shoulder, set in channels
  const bag = baguette();
  const dia = sparkle();
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const a = Math.PI / 2 + side * (0.42 + i * 0.13);
      const rr = 1.15 + 0.03 * (2 - i);
      const m = new THREE.Mesh(bag, dia);
      m.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 0);
      m.rotation.z = a - Math.PI / 2;
      m.scale.set(0.05, 0.05, 0.05);
      g.add(m);
    }
    // engraved scrolls on the sides of the shoulders
    for (const z of [-1, 1]) {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 60; k++) {
        const t = k / 60;
        const a = Math.PI / 2 + side * (0.35 + t * 0.85);
        const wob = 0.05 * Math.sin(t * Math.PI * 5);
        const r = 1.03 + wob;
        pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z * (0.2 + 0.12 * (1 - t))));
      }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.012, 8), gold));
    }
  }

  return centre(g);
}
