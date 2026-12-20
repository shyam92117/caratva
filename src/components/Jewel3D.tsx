"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Jewel3D.module.css";

/**
 * A jewel as a real 3D model: metal that reflects a jeweller's light box,
 * stones cut in facets that refract and throw colour. Drag to turn it all the
 * way round, pinch or scroll to come closer. three.js loads only when opened.
 */
export function Jewel3D({ id, label }: { id: string; label: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    let dispose = () => {};
    let alive = true;
    (async () => {
      try {
        const THREE = await import("three");
        const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");
        const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
        const models = await import("@/lib/jewels3d");
        if (!alive) return;
        const el = host.current!;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        el.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const env = pmrem.fromScene(new RoomEnvironment(), 0.02).texture;
        scene.environment = env;

        // a few hard little lights, the kind that make stones sparkle
        const key = new THREE.DirectionalLight(0xfff4e0, 2.4);
        key.position.set(3, 5, 4);
        const rim = new THREE.DirectionalLight(0xe9d0ff, 1.4);
        rim.position.set(-4, 2, -3);
        scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.15));

        const model = models.build(id);
        scene.add(model);
        const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3()).length();

        const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
        camera.position.set(size * 0.75, size * 0.95, size * 1.35);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.enablePan = false;
        controls.minDistance = size * 0.6;
        controls.maxDistance = size * 3;
        controls.autoRotate = !reduce;
        controls.autoRotateSpeed = 1.6;
        controls.addEventListener("start", () => (controls.autoRotate = false));

        const fit = () => {
          const w = el.clientWidth, h = el.clientHeight;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        const ro = new ResizeObserver(fit);
        ro.observe(el);
        fit();

        let raf = 0;
        let visible = true;
        const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
        io.observe(el);
        const loop = () => {
          raf = requestAnimationFrame(loop);
          if (!visible || document.hidden) return;
          controls.update();
          renderer.render(scene, camera);
        };
        loop();
        el.dataset.ready = "true";
        setState("ready");

        dispose = () => {
          cancelAnimationFrame(raf);
          ro.disconnect();
          io.disconnect();
          controls.dispose();
          scene.traverse((o) => {
            const m = o as import("three").Mesh;
            m.geometry?.dispose();
            const mat = m.material as import("three").Material | import("three").Material[] | undefined;
            (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
          });
          env.dispose();
          pmrem.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
      } catch {
        if (alive) setState("failed");
      }
    })();
    return () => {
      alive = false;
      dispose();
    };
  }, [id]);

  return (
    <div className={styles.stage} data-model={id} data-state={state} role="img" aria-label={`${label}, a 3D model. Drag to turn it all the way round; pinch or scroll to come closer.`}>
      <div ref={host} className={styles.canvas} />
      {state === "loading" && <p className={styles.msg}>Bringing the piece out…</p>}
      {state === "failed" && <p className={styles.msg}>This device could not show the 3D model. The picture in the case shows every detail.</p>}
    </div>
  );
}
