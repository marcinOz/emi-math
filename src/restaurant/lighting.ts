import * as THREE from "three";

// Static shop scenery only. Moving toys have their own contact shadows, so the
// renderer can reuse one shadow map through every walk and camera resize.
export function lightShop(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  sun: THREE.DirectionalLight,
) {
  sun.position.set(-5, 10, 4);
  sun.color.set("#fff4e8");
  sun.intensity = 2.15;
  for (const object of scene.children) {
    if (object instanceof THREE.HemisphereLight) {
      object.color.set("#fffaff");
      object.groundColor.set("#ffb7cd");
      object.intensity = 1.94;
    }
    if (
      object instanceof THREE.Mesh &&
      object.material instanceof THREE.MeshStandardMaterial
    ) {
      object.castShadow = object.position.y > 0.18;
      object.receiveShadow = true;
    }
  }
  const rim = new THREE.DirectionalLight("#b7eaff", 1.25);
  rim.position.set(3, 5, -6);
  scene.add(rim);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -8,
    right: 8,
    top: 8,
    bottom: -8,
    near: 0.1,
    far: 25,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.00025;
  sun.shadow.radius = 3;
  sun.shadow.intensity = 0.58;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, "#78d8ea");
  sky.addColorStop(0.55, "#ccf4ef");
  sky.addColorStop(1, "#69c4cd");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  for (let row = 0; row < 16; row++) {
    for (let i = 0; i < 10; i++) {
      const x = i * 56 + (row % 2) * 28;
      const y = row * 36;
      ctx.beginPath();
      ctx.moveTo(x, y - 4);
      ctx.quadraticCurveTo(x, y, x + 3, y);
      ctx.quadraticCurveTo(x, y, x, y + 4);
      ctx.quadraticCurveTo(x, y, x - 3, y);
      ctx.quadraticCurveTo(x, y, x, y - 4);
      ctx.fill();
    }
  }
  const background = new THREE.CanvasTexture(canvas);
  background.colorSpace = THREE.SRGBColorSpace;
  scene.background = background;
  return () => {
    background.dispose();
    sun.shadow.dispose();
  };
}
