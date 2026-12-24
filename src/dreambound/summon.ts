import type { CreatureId } from "./engine.ts";

let cancelActive: (() => void) | null = null;

/** Brief, optional flourish. The portrait underneath remains the durable board state. */
export function summon(
  root: HTMLElement,
  card: CreatureId,
  target: HTMLElement,
  power: number,
  golden = false,
): () => void {
  cancelActive?.();
  if (golden) {
    target.classList.remove("db-gold-summon");
    void target.offsetWidth;
    target.classList.add("db-gold-summon");
    window.setTimeout(() => target.classList.remove("db-gold-summon"), 1200);
  }
  // Expansion portraits remain visible; the original 3D models only depict starter creatures.
  if (!["bee", "chicken", "rabbit", "frog", "dragon", "panda", "fox", "bear"].includes(card)) return () => {};
  if (
    typeof window === "undefined" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return () => {};
  let cancelled = false;
  let frame = 0;
  let dispose = () => {};
  const cancel = () => {
    if (cancelled) return;
    cancelled = true;
    cancelAnimationFrame(frame);
    dispose();
    if (cancelActive === cancel) cancelActive = null;
  };
  cancelActive = cancel;
  void import("three")
    .then((THREE) => {
      if (cancelled || !root.isConnected || !target.isConnected) return;
      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      } catch {
        cancel();
        return;
      }
      const canvas = renderer.domElement;
      const size = Math.max(100, Math.min(220, rect.width * 1.8));
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(size, size);
      renderer.setClearColor(0, 0);
      Object.assign(canvas.style, {
        position: "fixed",
        left: `${rect.left + rect.width / 2 - size / 2}px`,
        top: `${rect.top + rect.height / 2 - size / 2}px`,
        width: `${size}px`,
        height: `${size}px`,
        zIndex: "10000",
        pointerEvents: "none",
      });
      root.appendChild(canvas);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
      camera.position.set(0, 2.4, 8);
      camera.lookAt(0, 1, 0);
      scene.add(new THREE.HemisphereLight(0xfff8e9, 0x9588a6, 2));
      const light = new THREE.DirectionalLight(0xffffff, 2.4);
      light.position.set(-3, 5, 6);
      scene.add(light);
      const animal = new THREE.Group();
      scene.add(animal);
      const materials: import("three").Material[] = [];
      const geometries: import("three").BufferGeometry[] = [];
      const material = (color: number, metalness = 0) => {
        const m = new THREE.MeshStandardMaterial({
          color,
          roughness: 0.48,
          metalness,
        });
        materials.push(m);
        return m;
      };
      const cream = material(0xfff0cf);
      const white = material(0xfffcf4);
      const gold = material(0xe4ac49, 0.25);
      const dark = material(0x443746);
      const pink = material(0xe9a7a4);
      const black = material(0x54475a);
      const green = material(0xa6c977);
      const orange = material(0xe6a45e);
      const blue = material(0x92bcd0);
      const color =
        card === "frog"
          ? green
          : card === "fox"
            ? orange
            : card === "dragon"
              ? blue
              : card === "bear"
                ? gold
                : cream;
      function ball(
        x: number,
        y: number,
        z: number,
        sx: number,
        sy: number,
        sz: number,
        mat: import("three").Material,
      ) {
        const g = new THREE.SphereGeometry(1, 20, 14);
        geometries.push(g);
        const m = new THREE.Mesh(g, mat);
        m.position.set(x, y, z);
        m.scale.set(sx, sy, sz);
        animal.add(m);
        return m;
      }
      ball(0, 0.66, 0, 0.53, 0.58, 0.38, color);
      ball(0, 1.35, 0.04, 0.48, 0.43, 0.38, color);
      ball(-0.17, 1.39, 0.38, 0.045, 0.055, 0.025, dark);
      ball(0.17, 1.39, 0.38, 0.045, 0.055, 0.025, dark);
      ball(0, 1.23, 0.4, 0.06, 0.04, 0.025, pink);
      ball(-0.38, 0.22, 0.11, 0.21, 0.13, 0.2, color);
      ball(0.38, 0.22, 0.11, 0.21, 0.13, 0.2, color);
      if (card === "rabbit") {
        ball(-0.24, 1.86, 0, 0.12, 0.43, 0.1, cream);
        ball(0.24, 1.86, 0, 0.12, 0.43, 0.1, cream);
        ball(-0.24, 1.88, 0.085, 0.055, 0.28, 0.025, pink);
        ball(0.24, 1.88, 0.085, 0.055, 0.28, 0.025, pink);
      }
      if (card === "bear" || card === "panda") {
        for (const x of [-0.38, 0.38])
          ball(x, 1.7, 0, 0.19, 0.2, 0.13, card === "panda" ? black : gold);
        if (card === "panda") {
          for (const x of [-0.17, 0.17]) {
            ball(x, 1.39, 0.36, 0.13, 0.15, 0.035, black);
            ball(x, 1.39, 0.405, 0.045, 0.055, 0.025, white);
            ball(x, 1.39, 0.43, 0.023, 0.03, 0.015, dark);
          }
        }
      }
      if (card === "fox") {
        for (const x of [-0.34, 0.34]) {
          const ear = ball(x, 1.72, 0, 0.16, 0.28, 0.1, orange);
          ear.rotation.z = x < 0 ? -0.3 : 0.3;
        }
        ball(0.55, 0.48, -0.25, 0.36, 0.22, 0.2, orange);
        ball(0.8, 0.52, -0.25, 0.15, 0.14, 0.15, white);
      }
      if (card === "frog")
        for (const x of [-0.3, 0.3]) {
          ball(x, 1.68, 0, 0.17, 0.17, 0.16, green);
          ball(x, 1.7, 0.14, 0.05, 0.06, 0.025, dark);
        }
      if (card === "chicken") {
        for (const x of [-0.1, 0, 0.1])
          ball(x, 1.79, 0, 0.08, 0.15, 0.08, pink);
        ball(0, 1.2, 0.43, 0.11, 0.07, 0.08, gold);
      }
      if (card === "bee") {
        ball(0, 0.65, 0.38, 0.5, 0.12, 0.04, gold);
        for (const x of [-0.5, 0.5]) {
          const wing = ball(x, 0.95, -0.13, 0.3, 0.2, 0.08, white);
          wing.rotation.z = x;
        }
      }
      if (card === "dragon") {
        for (const x of [-0.45, 0.45]) {
          const wing = ball(x, 0.98, -0.25, 0.3, 0.38, 0.07, blue);
          wing.rotation.z = x;
        }
        for (const x of [-0.22, 0.22]) ball(x, 1.75, 0, 0.09, 0.19, 0.08, gold);
      }
      const ringGeometry = new THREE.TorusGeometry(0.74, 0.035, 8, 48);
      geometries.push(ringGeometry);
      const ring = new THREE.Mesh(ringGeometry, gold);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.1;
      scene.add(ring);
      dispose = () => {
        canvas.remove();
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
        renderer.dispose();
        renderer.forceContextLoss();
      };
      const begin = performance.now();
      const tick = (now: number) => {
        if (cancelled || !target.isConnected) {
          cancel();
          return;
        }
        const t = Math.min(1, (now - begin) / 1050);
        animal.position.y = Math.sin(Math.PI * Math.min(1, t * 1.35)) * 0.7;
        animal.rotation.y = Math.sin(t * Math.PI * 2) * 0.2;
        const scale = 1 + Math.min(Math.max(power, 0), 10) * 0.008;
        animal.scale.setScalar(scale);
        canvas.style.opacity = String(
          t > 0.72 ? (1 - t) / 0.28 : Math.min(1, t * 8),
        );
        renderer.render(scene, camera);
        if (t < 1) frame = requestAnimationFrame(tick);
        else cancel();
      };
      frame = requestAnimationFrame(tick);
    })
    .catch(() => cancel());
  return cancel;
}
