import * as THREE from "three";
import { carvedDrop, centre, gem, metal, pearl, polki, scatter } from "./parts";

/**
 * The Sovereign's Collar: thirteen old-mine (polki) diamonds in kundan
 * settings of 22 karat gold, linked into a collar, each with a carved emerald
 * drop beneath, and a gold cord at the back. The collar lies in a horseshoe
 * that curves back in depth, facing +z.
 */
export function buildHaar(): THREE.Group {
  const g = new THREE.Group();
  const gold = metal.gold22();
  // polki: flat old-mine diamonds read as white fire on a gold foil
  const dia = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.8, roughness: 0.03, flatShading: true, clearcoat: 1, iridescence: 0.9, iridescenceIOR: 2, emissive: 0xbfbfc8, emissiveIntensity: 0.12, envMapIntensity: 2.2 });
  const emerald = gem("emerald");
  emerald.flatShading = false;
  emerald.attenuationDistance = 1.2;
  emerald.emissiveIntensity = 0.22;

  // the line the collar follows: a U opening upward, wrapping back in depth
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.25, 1.1, -1.0),
    new THREE.Vector3(-1.32, 0.35, -0.55),
    new THREE.Vector3(-1.0, -0.35, -0.05),
    new THREE.Vector3(0, -0.72, 0.18),
    new THREE.Vector3(1.0, -0.35, -0.05),
    new THREE.Vector3(1.32, 0.35, -0.55),
    new THREE.Vector3(1.25, 1.1, -1.0),
  ]);

  // kundan setting: a cushion of gold with a raised rim, the polki inside
  const setting = (() => {
    const s = new THREE.Shape();
    const r = 1, k = 0.35;
    s.moveTo(-r + k, -r); s.lineTo(r - k, -r); s.quadraticCurveTo(r, -r, r, -r + k);
    s.lineTo(r, r - k); s.quadraticCurveTo(r, r, r - k, r); s.lineTo(-r + k, r);
    s.quadraticCurveTo(-r, r, -r, r - k); s.lineTo(-r, -r + k); s.quadraticCurveTo(-r, -r, -r + k, -r);
    return new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 5, curveSegments: 10 });
  })();
  const pk = polki();
  const drop = carvedDrop();
  const beads: THREE.Matrix4[] = [];

  const N = 13;
  const t0 = 0.2, t1 = 0.8;
  for (let i = 0; i < N; i++) {
    const t = t0 + ((t1 - t0) * i) / (N - 1);
    const p = path.getPointAt(t);
    const tan = path.getTangentAt(t);
    // face outward from the neck: normal is the horizontal outward direction, tilted toward the viewer
    const out = new THREE.Vector3(p.x, 0, p.z + 0.9).normalize();
    const frame = new THREE.Group();
    frame.position.copy(p);
    frame.lookAt(p.clone().add(out));
    void tan;
    const centreScale = 1 - 0.22 * Math.abs(i - (N - 1) / 2) / ((N - 1) / 2);

    const set = new THREE.Mesh(setting, gold);
    set.scale.setScalar(0.105 * centreScale);
    set.position.z = -0.03;
    frame.add(set);
    const stone = new THREE.Mesh(pk, dia);
    stone.rotation.x = Math.PI / 2;
    stone.scale.set(0.088 * centreScale, 0.12, 0.088 * centreScale);
    stone.position.z = 0.03;
    frame.add(stone);

    // the carved emerald drop on a short gold cap
    const L = 0.2 + 0.22 * centreScale;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.05 * centreScale + 0.015, 0.07, 20), gold);
    cap.position.set(0, -0.14 * centreScale - 0.04, 0);
    cap.rotation.x = Math.PI;
    frame.add(cap);
    const em = new THREE.Mesh(drop, emerald);
    em.scale.set(0.1 * centreScale + 0.03, L * 0.5, 0.1 * centreScale + 0.03);
    em.position.set(0, -0.14 * centreScale - 0.08 - L * 0.5, 0);
    frame.add(em);
    g.add(frame);

    // gold beads linking to the next stone
    if (i < N - 1) {
      const tn = t0 + ((t1 - t0) * (i + 1)) / (N - 1);
      for (let k = 1; k <= 2; k++) {
        const q = path.getPointAt(t + ((tn - t) * k) / 3);
        beads.push(new THREE.Matrix4().compose(q, new THREE.Quaternion(), new THREE.Vector3(0.025, 0.025, 0.025)));
      }
    }
  }
  g.add(scatter(new THREE.SphereGeometry(1, 16, 12), gold, beads));

  // a solid gold base behind the stones, and a row of seed pearls along its top
  const seg: THREE.Vector3[] = [];
  for (let k = 0; k <= 80; k++) seg.push(path.getPointAt(t0 - 0.02 + ((t1 - t0 + 0.04) * k) / 80).add(new THREE.Vector3(0, 0, -0.04)));
  const base = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seg), 300, 0.06, 14);
  g.add(new THREE.Mesh(base, gold));
  const seeds: THREE.Matrix4[] = [];
  for (let k = 0; k <= 90; k++) {
    const q = path.getPointAt(t0 - 0.015 + ((t1 - t0 + 0.03) * k) / 90).add(new THREE.Vector3(0, 0.13, 0.0));
    seeds.push(new THREE.Matrix4().compose(q, new THREE.Quaternion(), new THREE.Vector3(0.026, 0.026, 0.026)));
  }
  g.add(scatter(new THREE.SphereGeometry(1, 16, 12), pearl(), seeds));

  // the cord at the back: twisted gold rising from both ends
  for (const [a, b] of [[0.08, t0], [t1, 0.92]]) {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 40; k++) pts.push(path.getPointAt(a + ((b - a) * k) / 40));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.016, 10), gold));
  }

  return centre(g);
}
