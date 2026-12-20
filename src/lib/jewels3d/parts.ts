import * as THREE from "three";

/**
 * Building blocks for jewellery in real 3D: faceted gems cut from a lathe
 * profile (so every facet is a flat plane that catches its own light), and the
 * metals and stones as physically based materials.
 */

/** A round brilliant: table, crown, girdle, pavilion, culet. Height ~1.2 at width 2. */
export function brilliant(facets = 16): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0, 0.42),
    new THREE.Vector2(0.56, 0.42), // table edge
    new THREE.Vector2(0.86, 0.26), // star / upper girdle
    new THREE.Vector2(1, 0.06), // girdle top
    new THREE.Vector2(1, 0.0), // girdle bottom
    new THREE.Vector2(0.55, -0.42), // lower girdle facets
    new THREE.Vector2(0.0, -0.86), // culet
  ];
  const g = new THREE.LatheGeometry(pts.reverse(), facets);
  return g.toNonIndexed();
}

/** A cushion cut: a brilliant whose outline is a softened square. */
export function cushion(facets = 32, squareness = 3.2): THREE.BufferGeometry {
  const g = brilliant(facets);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 1e-5) continue;
    const t = Math.atan2(z, x);
    const k = 1 / Math.pow(Math.pow(Math.abs(Math.cos(t)), squareness) + Math.pow(Math.abs(Math.sin(t)), squareness), 1 / squareness);
    p.setXYZ(i, x * k, p.getY(i), z * k);
  }
  g.computeVertexNormals();
  return g;
}

/** A smooth cabochon (domed stone) for pearls-like or polished gems. */
export function cabochon(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  g.scale(1, 0.55, 1);
  return g;
}

export const metal = {
  platinum: () => new THREE.MeshPhysicalMaterial({ color: 0xe8e6e3, metalness: 1, roughness: 0.14, envMapIntensity: 1.25 }),
  gold22: () => new THREE.MeshPhysicalMaterial({ color: 0xebb44e, metalness: 1, roughness: 0.1, envMapIntensity: 1.5 }),
  gold18: () => new THREE.MeshPhysicalMaterial({ color: 0xe3b062, metalness: 1, roughness: 0.1, envMapIntensity: 1.5 }),
  whiteGold: () => new THREE.MeshPhysicalMaterial({ color: 0xe4e4e2, metalness: 1, roughness: 0.12, envMapIntensity: 1.3 }),
};

/** Faceted, refracting stone. Diamonds split light into colour (dispersion). */
export function gem(kind: "diamond" | "sapphire" | "ruby" | "emerald" | "yellow" | "orange" | "green" | "blue" | "brown"): THREE.MeshPhysicalMaterial {
  const tint: Record<string, [number, number, number]> = {
    // colour, attenuation colour, ior
    diamond: [0xffffff, 0xffffff, 2.42],
    sapphire: [0x2a52d6, 0x0e2a9e, 1.77],
    blue: [0x3a62e0, 0x112f9a, 1.77],
    ruby: [0xe0193f, 0x8a0420, 1.77],
    emerald: [0x1fae6a, 0x05603a, 1.58],
    green: [0x6cbf3a, 0x2c6a10, 1.6],
    yellow: [0xffd23a, 0xc08a00, 1.77],
    orange: [0xff7a2a, 0xa8380a, 1.75],
    brown: [0xc8742a, 0x6a3008, 1.74],
  };
  const [color, att, ior] = tint[kind];
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0,
    roughness: 0,
    transmission: 1,
    thickness: 0.9,
    ior,
    dispersion: kind === "diamond" ? 6 : 1.2,
    attenuationColor: new THREE.Color(att),
    attenuationDistance: kind === "diamond" ? 100 : kind === "sapphire" ? 1.1 : 2.4,
    specularIntensity: 1,
    specularColor: new THREE.Color(0xffffff),
    envMapIntensity: kind === "diamond" ? 3.2 : 2.2,
    clearcoat: 1,
    clearcoatRoughness: 0,
    flatShading: true,
    // a little inner glow so coloured stones stay bright against dark metal
    emissive: new THREE.Color(kind === "diamond" ? 0x000000 : color),
    emissiveIntensity: kind === "diamond" ? 0 : 0.16,
  });
}

/** Place many copies of one small stone without a draw call each. */
export function scatter(geo: THREE.BufferGeometry, mat: THREE.Material, mats: THREE.Matrix4[]): THREE.InstancedMesh {
  const m = new THREE.InstancedMesh(geo, mat, mats.length);
  mats.forEach((x, i) => m.setMatrixAt(i, x));
  m.instanceMatrix.needsUpdate = true;
  return m;
}

/** A matrix that sits a stone at p, facing outward along n, at size s. */
export function seat(p: THREE.Vector3, n: THREE.Vector3, s: number): THREE.Matrix4 {
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n.clone().normalize());
  return new THREE.Matrix4().compose(p, q, new THREE.Vector3(s, s, s));
}

/**
 * Small diamonds (pavé, halos) are too small to refract on screen, so they are
 * cut as mirror-bright facets with a rainbow sheen: white light and fire.
 */
export function sparkle(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: 0xf6f8ff,
    metalness: 1,
    roughness: 0.02,
    envMapIntensity: 2.6,
    iridescence: 0.9,
    iridescenceIOR: 2.0,
    iridescenceThicknessRange: [180, 620],
    flatShading: true,
  });
}

/** Natural pearl: soft lustre with a faint rosé overtone. */
export function pearl(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: 0xf4ede2,
    roughness: 0.28,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    sheen: 1,
    sheenColor: new THREE.Color(0xffd9e6),
    sheenRoughness: 0.35,
    iridescence: 0.35,
    iridescenceIOR: 1.6,
    envMapIntensity: 1.4,
  });
}

/** Polished opaque stones: coral, cat's-eye. */
export function polished(color: number, rough = 0.18): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.6 });
}

/**
 * A step cut (emerald cut): stepped crown and pavilion on an octagon with
 * cut corners. Width 2 along x, length 2*aspect along z.
 */
export function stepCut(aspect = 1.35): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0, -0.62),
    new THREE.Vector2(0.32, -0.5),
    new THREE.Vector2(0.62, -0.32),
    new THREE.Vector2(0.86, -0.14),
    new THREE.Vector2(1, 0),
    new THREE.Vector2(1, 0.05),
    new THREE.Vector2(0.9, 0.16),
    new THREE.Vector2(0.78, 0.26),
    new THREE.Vector2(0.66, 0.32),
    new THREE.Vector2(0, 0.32),
  ];
  const g = new THREE.LatheGeometry(pts, 8).toNonIndexed();
  g.rotateY(Math.PI / 8);
  // octagon -> rectangle with small cut corners
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const t = Math.atan2(z, x);
    const k = 1 + 0.72 * (1 / Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))) - 1);
    p.setXYZ(i, x * k * 0.92, p.getY(i), z * k * 0.92 * aspect);
  }
  g.computeVertexNormals();
  return g;
}

/** A baguette: a long thin step cut. */
export function baguette(): THREE.BufferGeometry {
  return stepCut(2.6);
}

/** A rose cut: flat back, faceted dome, as in old Indian settings. */
export function roseCut(facets = 12): THREE.BufferGeometry {
  const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(1, 0), new THREE.Vector2(0.92, 0.22), new THREE.Vector2(0.6, 0.46), new THREE.Vector2(0, 0.58)];
  return new THREE.LatheGeometry(pts, facets).toNonIndexed();
}

/** Polki: an uncut flat diamond with a broad table and shallow bevel. */
export function polki(): THREE.BufferGeometry {
  const pts = [new THREE.Vector2(0, -0.1), new THREE.Vector2(0.9, -0.1), new THREE.Vector2(1, 0.02), new THREE.Vector2(0.86, 0.16), new THREE.Vector2(0, 0.16)];
  return new THREE.LatheGeometry(pts, 10).toNonIndexed();
}

/** A pear: a brilliant drawn out to a point along +z. */
export function pear(facets = 24): THREE.BufferGeometry {
  const g = brilliant(facets);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const r = Math.hypot(x, z);
    const t = Math.atan2(z, x);
    // stretch the +z side into a point
    const s = Math.max(0, Math.sin(t));
    const k = 1 + 0.9 * Math.pow(s, 3);
    const nz = z * k;
    const pinch = 1 - 0.35 * Math.pow(s, 2) * (r > 0 ? 1 : 0);
    p.setXYZ(i, x * pinch, p.getY(i), nz);
  }
  g.computeVertexNormals();
  return g;
}

/** A carved drop (briolette with fluted sides), the Mughal emerald. */
export function carvedDrop(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const y = 1 - t * 2.2;
    const r = Math.sin(Math.PI * Math.pow(t, 0.75)) * 0.62;
    pts.push(new THREE.Vector2(Math.max(r, 0.0001), y));
  }
  const g = new THREE.LatheGeometry(pts, 48);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const t = Math.atan2(z, x);
    const k = 1 + 0.07 * Math.cos(t * 10); // carved flutes
    p.setXYZ(i, x * k, p.getY(i), z * k);
  }
  g.computeVertexNormals();
  return g;
}

/** Milgrain: a ring of tiny gold beads. */
export function beads(r: number, n: number, size: number, mat: THREE.Material, z = 0): THREE.InstancedMesh {
  const g = new THREE.SphereGeometry(1, 10, 8);
  const ms: THREE.Matrix4[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    ms.push(new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z), new THREE.Quaternion(), new THREE.Vector3(size, size, size)));
  }
  return scatter(g, mat, ms);
}

/** Centre a model on its own middle so it turns about itself. */
export function centre(group: THREE.Group): THREE.Group {
  const box = new THREE.Box3().setFromObject(group);
  const c = box.getCenter(new THREE.Vector3());
  const outer = new THREE.Group();
  group.position.sub(c);
  outer.add(group);
  return outer;
}

/** Faces a gem (built table-up along +y) towards the viewer (+z). */
export function facing(mesh: THREE.Object3D): THREE.Object3D {
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}
