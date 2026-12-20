import * as THREE from "three";
import { beads, brilliant, cabochon, centre, facing, gem, metal, pearl, polished, sparkle } from "./parts";

/**
 * The Navaratna Medallion: nine gems in 22 karat gold. A ruby (Surya) at the
 * centre, the other eight in their cups around it, milgrain edges, a bail and
 * a length of rope chain. The pendant faces +z.
 */
export function buildNavaratna(): THREE.Group {
  const g = new THREE.Group();
  const gold = metal.gold22();

  // the back plate and its rims
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.08, 96), gold);
  plate.rotation.x = Math.PI / 2;
  plate.position.z = -0.06;
  g.add(plate);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.055, 20, 160), gold);
  g.add(rim);
  g.add(beads(1.08, 96, 0.03, gold, 0));
  g.add(beads(0.9, 84, 0.022, gold, 0.02));
  const inner = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 16, 120), gold);
  inner.position.z = 0.03;
  g.add(inner);
  g.add(beads(0.47, 56, 0.018, gold, 0.04));

  // a cup (bezel) for each stone
  const cup = (x: number, y: number, r: number) => {
    const c = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.16, 14, 64), gold);
    c.position.set(x, y, 0.05);
    g.add(c);
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.9, 0.1, 48), gold);
    seat.rotation.x = Math.PI / 2;
    seat.position.set(x, y, 0.0);
    g.add(seat);
  };

  // Surya: the ruby, an oval faceted stone
  cup(0, 0, 0.3);
  const ruby = facing(new THREE.Mesh(brilliant(24), gem("ruby")));
  ruby.scale.set(0.28, 0.3, 0.28);
  ruby.position.set(0, 0, 0.13);
  g.add(ruby);

  // the eight around it, starting at the top and going clockwise
  const around: { m: THREE.Material; shape: "facet" | "cab" | "pearl"; tint?: number }[] = [
    { m: sparkle(), shape: "facet" }, // diamond, Shukra
    { m: pearl(), shape: "pearl" }, // pearl, Chandra
    { m: polished(0xe2522e, 0.25), shape: "cab" }, // red coral, Mangal
    { m: gem("emerald"), shape: "facet" }, // emerald, Budh
    { m: gem("yellow"), shape: "facet" }, // yellow sapphire, Guru
    { m: gem("blue"), shape: "facet" }, // blue sapphire, Shani
    { m: gem("orange"), shape: "facet" }, // hessonite, Rahu
    { m: polished(0xb7a24a, 0.1), shape: "cab" }, // cat's-eye, Ketu
  ];
  around.forEach((s, i) => {
    const a = Math.PI / 2 - (i / 8) * Math.PI * 2;
    const x = Math.cos(a) * 0.66, y = Math.sin(a) * 0.66;
    cup(x, y, 0.17);
    let mesh: THREE.Object3D;
    if (s.shape === "pearl") {
      mesh = new THREE.Mesh(new THREE.SphereGeometry(0.15, 48, 32), s.m);
      mesh.position.set(x, y, 0.12);
    } else if (s.shape === "cab") {
      mesh = facing(new THREE.Mesh(cabochon(), s.m));
      mesh.scale.set(0.15, 0.16, 0.15);
      mesh.position.set(x, y, 0.06);
    } else {
      mesh = facing(new THREE.Mesh(brilliant(16), s.m));
      mesh.scale.set(0.15, 0.16, 0.15);
      mesh.position.set(x, y, 0.13);
    }
    g.add(mesh);
    // a gold bead between each pair of cups
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), gold);
    const ab = a - Math.PI / 8;
    b.position.set(Math.cos(ab) * 0.7, Math.sin(ab) * 0.7, 0.04);
    g.add(b);
  });

  // bail and chain
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.05, 16, 48), gold);
  bail.position.set(0, 1.2, -0.02);
  bail.rotation.y = Math.PI / 2;
  g.add(bail);
  const chainPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.6, 3.4, -0.6),
    new THREE.Vector3(-0.9, 2.3, -0.2),
    new THREE.Vector3(-0.25, 1.4, -0.02),
    new THREE.Vector3(0, 1.32, -0.02),
    new THREE.Vector3(0.25, 1.4, -0.02),
    new THREE.Vector3(0.9, 2.3, -0.2),
    new THREE.Vector3(1.6, 3.4, -0.6),
  ]);
  // a rope chain: two twisted strands
  for (const phase of [0, Math.PI]) {
    const pts: THREE.Vector3[] = [];
    const N = 600;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const p = chainPath.getPointAt(t);
      const tan = chainPath.getTangentAt(t);
      const n = new THREE.Vector3(0, 0, 1).cross(tan).normalize();
      const b2 = tan.clone().cross(n).normalize();
      const a = t * 260 + phase;
      pts.push(p.add(n.multiplyScalar(Math.cos(a) * 0.022)).add(b2.multiplyScalar(Math.sin(a) * 0.022)));
    }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 2400, 0.018, 8), gold));
  }

  return centre(g);
}
