import { lightShop } from "./lighting";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Character, Keepsake } from "../festival";
import type { Bao, Flavor, RestaurantState, Station } from "./model";

/** A small stage for the restaurant. Gameplay and inventory live in the reducer. */
export function createScene(
  canvas: HTMLCanvasElement,
  character: Character & { wearing?: readonly Keepsake[] },
) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#f8caaa");
  const camera = new THREE.OrthographicCamera();
  camera.position.set(0, 11, 17);
  camera.lookAt(0, 1.15, 0);
  camera.updateMatrixWorld();
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "low-power",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  scene.add(new THREE.HemisphereLight(0xfff6df, 0xd7a683, 2.2));
  const sun = new THREE.DirectionalLight(0xffeed3, 2.4);
  sun.position.set(-5, 10, 7);
  scene.add(sun);
  const material = (color: string, roughness = 0.85) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: Math.min(roughness, 0.48),
      metalness: 0.02,
    });
  const materialTile = material("#f8e3c3");
  const cream = material("#fff0d4"),
    wood = material("#bb764f"),
    paleWood = material("#e9b786"),
    darkWood = material("#88503e");
  const mint = material("#62bca2"),
    rose = material("#ef8976"),
    leaf = material("#6e9a6d"),
    ink = material("#4d3535");
  const walls = material("#f9e9cf"),
    white = material("#fff9e9"),
    gold = material("#edc473");
  const flavors: Record<Flavor, THREE.Material> = {
    mango: material("#ffb928"),
    blueberry: material("#9b69ce"),
    matcha: material("#83be67"),
  };
  const hairColors: Record<Character["hairColor"], string> = {
    chestnut: "#573830",
    blonde: "#d8a35f",
    auburn: "#a84e32",
    espresso: "#302323",
  };
  const outfitColors: Record<Character["outfit"], string> = {
    peach: "#ef927f",
    mint: "#8cc6ac",
    lilac: "#ba9fd1",
    honey: "#efbd69",
  };
  const eyeColors: Record<Character["eyeColor"], string> = {
    brown: "#573b31",
    blue: "#487c9c",
    green: "#5e8053",
    hazel: "#9b7952",
  };
  const hair = material(hairColors[character.hairColor]),
    outfit = material(outfitColors[character.outfit]),
    eye = material(eyeColors[character.eyeColor]);
  const skin = material("#f3c7a2"),
    blush = material("#eea49a"),
    black = material("#403333");
  const berry = material("#442c92");
  const allGeometries = new Set<THREE.BufferGeometry>();
  const allMaterials = new Set<THREE.Material>([
    berry,
    materialTile,
    cream,
    wood,
    paleWood,
    darkWood,
    mint,
    rose,
    leaf,
    ink,
    walls,
    white,
    gold,
    ...Object.values(flavors),
    hair,
    outfit,
    eye,
    skin,
    blush,
    black,
  ]);
  function mesh(
    geometry: THREE.BufferGeometry,
    mat: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    parent: THREE.Object3D = scene,
  ) {
    allGeometries.add(geometry);
    const item = new THREE.Mesh(geometry, mat);
    item.position.set(x, y, z);
    parent.add(item);
    return item;
  }
  const geometryCache = new Map<string, THREE.BufferGeometry>();
  function geometry(key: string, create: () => THREE.BufferGeometry) {
    let value = geometryCache.get(key);
    if (!value) {
      value = create();
      geometryCache.set(key, value);
    }
    return value;
  }
  function box(
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = scene,
  ) {
    return mesh(
      geometry(
        `b${w},${h},${d}`,
        () => new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.18),
      ),
      mat,
      x,
      y,
      z,
      parent,
    );
  }
  function ball(
    r: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = scene,
  ) {
    return mesh(
      geometry(`s${r}`, () => new THREE.SphereGeometry(r, 18, 12)),
      mat,
      x,
      y,
      z,
      parent,
    );
  }
  function cylinder(
    rt: number,
    rb: number,
    h: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = scene,
  ) {
    return mesh(
      geometry(
        `c${rt},${rb},${h}`,
        () => new THREE.CylinderGeometry(rt, rb, h, 24),
      ),
      mat,
      x,
      y,
      z,
      parent,
    );
  }
  function bun(
    flavor: Flavor,
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    size = 0.23,
  ) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    const body = ball(size, flavors[flavor], 0, 0, 0, g);
    body.scale.set(1, 0.72, 0.92);
    // Shape as well as color identifies the flavor.
    if (flavor === "mango") {
      const top = ball(size * 0.31, cream, 0, size * 0.65, 0, g);
      top.scale.set(1.35, 0.45, 0.55);
    } else if (flavor === "blueberry") {
      for (let i = -1; i <= 1; i++)
        ball(size * 0.14, cream, i * size * 0.28, size * 0.65, 0, g);
    } else {
      const top = ball(size * 0.3, leaf, 0, size * 0.63, 0, g);
      top.scale.set(0.5, 0.25, 1.5);
      top.rotation.y = Math.PI / 4;
    }
    if (flavor === "blueberry") {
      for (const dx of [-0.16, 0.12])
        ball(size * 0.22, berry, dx * size, size * 0.72, 0, g);
    }
    if (flavor === "mango") {
      const garnish = ball(size * 0.24, leaf, size * 0.15, size * 0.72, 0, g);
      garnish.scale.set(1.3, 0.28, 0.65);
      garnish.rotation.z = 0.4;
    }
    const eyeL = ball(
      size * 0.094,
      ink,
      -size * 0.28,
      size * 0.18,
      size * 0.85,
      g,
    );
    const eyeR = ball(
      size * 0.094,
      ink,
      size * 0.28,
      size * 0.18,
      size * 0.85,
      g,
    );
    eyeL.scale.y = eyeR.scale.y = 1.2;
    const smile = mesh(
      geometry(
        "bun-smile",
        () => new THREE.TorusGeometry(0.14, 0.035, 5, 12, Math.PI),
      ),
      ink,
      0,
      size * 0.04,
      size * 0.93,
      g,
    );
    smile.scale.setScalar(size);
    smile.rotation.z = Math.PI;
    for (const side of [-1, 1])
      ball(
        size * 0.09,
        blush,
        side * size * 0.49,
        size * 0.04,
        size * 0.78,
        g,
      ).scale.y = 0.55;
    g.rotation.x = -0.24;
    return g;
  }
  function flowers(x: number, z: number) {
    cylinder(0.22, 0.16, 0.34, rose, x, 0.39, z);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const stem = cylinder(
        0.024,
        0.024,
        0.5,
        leaf,
        x + Math.cos(a) * 0.1,
        0.77,
        z + Math.sin(a) * 0.1,
      );
      stem.rotation.z = Math.cos(a) * 0.3;
      ball(
        0.11,
        i % 2 ? cream : rose,
        x + Math.cos(a) * 0.17,
        1.04,
        z + Math.sin(a) * 0.17,
      );
    }
  }
  // Floor, back wall, baseboards and a little patterned tiled floor.
  box(11.6, 0.55, 9.2, rose, 0, -0.25, 0);
  box(11.75, 0.15, 9.35, gold, 0, -0.47, 0);
  box(11.3, 0.12, 8.9, cream, 0, 0.04, 0);
  for (let ix = -5; ix <= 5; ix++)
    for (let iz = -4; iz <= 4; iz++) {
      if ((ix + iz) % 2 === 0)
        box(1.01, 0.012, 0.98, materialTile, ix, 0.11, iz);
    }
  box(11.6, 3.8, 0.26, walls, 0, 1.8, -4.48);
  box(11.7, 0.3, 0.4, rose, 0, 3.83, -4.4);
  box(11.6, 0.18, 0.35, wood, 0, 0.35, -4.28);
  box(11.6, 0.18, 0.35, paleWood, 0, 3.63, -4.28);
  // Window with a bright view, plus shelves full of jars and dishes.
  box(2.5, 2.05, 0.12, paleWood, 0, 2.12, -4.29);
  const sky = material("#b9dfe0");
  allMaterials.add(sky);
  box(2.14, 1.7, 0.07, sky, 0, 2.14, -4.19);
  box(0.1, 1.7, 0.1, cream, 0, 2.14, -4.1);
  box(2.13, 0.1, 0.1, cream, 0, 2.14, -4.1);
  for (const x of [-4.25, 4.25]) {
    box(2.0, 0.14, 0.55, wood, x, 2.15, -4.02);
    box(2.0, 0.14, 0.55, wood, x, 3.15, -4.02);
    for (let i = 0; i < 4; i++) {
      const jar = cylinder(
        0.17,
        0.18,
        0.38 + (i % 2) * 0.1,
        [cream, mint, rose, gold][i]!,
        x - 0.72 + i * 0.48,
        2.4 + (i % 2) * 0.05,
        -4.0,
      );
      jar.rotation.y = 0.3;
      cylinder(
        0.18,
        0.18,
        0.06,
        darkWood,
        x - 0.72 + i * 0.48,
        2.63 + (i % 2) * 0.1,
        -4,
      );
    }
    for (let i = 0; i < 3; i++)
      cylinder(
        0.28,
        0.2,
        0.15,
        [mint, cream, rose][i]!,
        x - 0.6 + i * 0.55,
        3.28,
        -4,
      );
  }
  // Hanging bunting gives the room a festive silhouette.
  for (let i = -5; i <= 5; i++) {
    const flag = mesh(
      new THREE.ConeGeometry(0.16, 0.37, 3),
      [rose, mint, gold][(i + 6) % 3]!,
      i * 0.52,
      3.35 - 0.04 * Math.abs(i),
      -4.04,
    );
    flag.rotation.z = Math.PI;
  }
  // Scalloped candy-striped canopies and glowing festival lanterns.
  const canopyColors = [flavors.mango, flavors.blueberry, flavors.matcha];
  for (const [index, x] of [-3.55, 0, 3.55].entries()) {
    const canopy = new THREE.Group();
    canopy.position.set(x, 0, -3.48);
    scene.add(canopy);
    for (let i = 0; i < 7; i++) {
      const stripe = box(
        0.39,
        0.13,
        0.86,
        i % 2 ? cream : canopyColors[index]!,
        -1.17 + i * 0.39,
        3.48,
        0,
        canopy,
      );
      stripe.rotation.x = -0.18;
      const scallop = ball(
        0.195,
        i % 2 ? cream : canopyColors[index]!,
        -1.17 + i * 0.39,
        3.38,
        0.42,
        canopy,
      );
      scallop.scale.set(1, 0.6, 0.45);
    }
  }
  const lanternRed = material("#f16c59");
  const lanternPink = material("#f8a399");
  allMaterials.add(lanternRed);
  allMaterials.add(lanternPink);
  for (const [i, x] of [-5.15, -1.85, 1.85, 5.15].entries()) {
    const y = 3.24 - (i % 2) * 0.12;
    cylinder(0.025, 0.025, 0.44, darkWood, x, y + 0.44, -3.7);
    const lantern = ball(0.29, i % 2 ? lanternPink : lanternRed, x, y, -3.7);
    lantern.scale.set(0.88, 1.12, 0.75);
    cylinder(0.16, 0.16, 0.06, gold, x, y + 0.31, -3.7);
    cylinder(0.16, 0.16, 0.06, gold, x, y - 0.31, -3.7);
    cylinder(0.025, 0.025, 0.22, gold, x, y - 0.45, -3.7);
  }
  // Three market stands. Signs use both color and the same distinct flavor marks as buns.
  const stations: Record<Station, THREE.Vector3> = {
    mango: new THREE.Vector3(-3.55, 2.45, -2.55),
    blueberry: new THREE.Vector3(0, 2.45, -2.55),
    matcha: new THREE.Vector3(3.55, 2.45, -2.55),
    counter: new THREE.Vector3(-3.8, 0.8, 2.35),
    steamer: new THREE.Vector3(0.9, 0.8, -0.12),
    packing: new THREE.Vector3(3.8, 0.8, 2.35),
  };
  const floorShadow = new THREE.MeshBasicMaterial({
    color: "#966f55",
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });
  allMaterials.add(floorShadow);
  function softShadow(x: number, z: number, sx: number, sz: number) {
    const shade = mesh(
      geometry("floor-shadow", () => new THREE.CircleGeometry(1, 32)),
      floorShadow,
      x,
      0.13,
      z,
    );
    shade.rotation.x = -Math.PI / 2;
    shade.scale.set(sx, sz, 1);
  }
  function stand(flavor: Flavor, x: number) {
    softShadow(x, -2.65, 1.25, 0.6);
    const group = new THREE.Group();
    group.position.set(x, 0, -2.65);
    scene.add(group);
    for (const px of [-0.89, 0.89])
      for (const pz of [-0.38, 0.38])
        box(0.14, 0.8, 0.14, darkWood, px, 0.49, pz, group);
    box(2.16, 0.25, 1.15, paleWood, 0, 1, 0, group);
    box(2.23, 0.1, 1.21, wood, 0, 1.17, 0, group);
    box(1.95, 0.47, 0.12, flavors[flavor], 0, 0.82, 0.58, group);
    box(1.6, 0.06, 0.04, cream, 0, 0.82, 0.65, group);
    for (const side of [-1, 1])
      ball(0.055, gold, side * 0.73, 0.83, 0.69, group);
    box(1.95, 0.15, 0.95, cream, 0, 1.25, 0, group);
    for (let i = 0; i < 5; i++)
      bun(
        flavor,
        group,
        (i < 3 ? -0.52 : -0.26) + (i % 3) * 0.52,
        1.45,
        -0.24 + Math.floor(i / 3) * 0.46,
        0.25,
      );
    box(0.08, 1.3, 0.08, darkWood, 0, 1.89, -0.54, group);
    box(1.03, 0.76, 0.1, cream, 0, 2.38, -0.53, group);
    box(0.86, 0.59, 0.1, flavors[flavor], 0, 2.38, -0.45, group);
    bun(flavor, group, 0, 2.38, -0.44, 0.2);
  }
  stand("mango", -3.55);
  stand("blueberry", 0);
  stand("matcha", 3.55);
  // Worktables and the ten-place bamboo steamer.
  function table(x: number, z: number, w: number, d: number) {
    softShadow(x, z, w * 0.6, d * 0.58);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        box(
          0.16,
          0.7,
          0.16,
          darkWood,
          x + a * (w / 2 - 0.18),
          0.42,
          z + b * (d / 2 - 0.18),
        );
    box(w, 0.2, d, paleWood, x, 0.86, z);
    box(w + 0.07, 0.08, d + 0.07, wood, x, 0.99, z);
  }
  table(0, -0.2, 2.7, 2.1);
  const steamMat = material("#fff9ee");
  steamMat.transparent = true;
  steamMat.opacity = 0.54;
  allMaterials.add(steamMat);
  const steamPuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const puff = ball(
      0.16 + i * 0.025,
      steamMat,
      -0.6 + i * 0.4,
      1.65 + (i % 2) * 0.15,
      -0.4,
    );
    steamPuffs.push(puff);
  }
  // A shallow woven bamboo steamer, with concentric raised rims.
  const basketBase = cylinder(1.13, 1.08, 0.25, wood, 0, 1.14, -0.2);
  basketBase.scale.z = 0.72;
  const basketInside = cylinder(1.05, 1.05, 0.08, gold, 0, 1.3, -0.2);
  basketInside.scale.z = 0.72;
  for (const radius of [1.02, 1.11]) {
    const rim = mesh(
      new THREE.TorusGeometry(radius, 0.055, 8, 48),
      paleWood,
      0,
      1.36,
      -0.2,
    );
    rim.rotation.x = Math.PI / 2;
    rim.scale.y = 0.72;
  }
  for (let i = -4; i <= 4; i++) {
    const z = i * 0.16;
    const width = 2 * Math.sqrt(Math.max(0, 1 - (z / 0.75) ** 2));
    box(width, 0.025, 0.035, paleWood, 0, 1.35, -0.2 + z);
  }
  for (let i = 0; i < 10; i++) {
    const ring = cylinder(
      0.18,
      0.18,
      0.025,
      cream,
      -0.82 + (i % 5) * 0.41,
      1.38,
      -0.56 + Math.floor(i / 5) * 0.72,
    );
    ring.scale.z = 0.92;
  }
  table(3.8, 2.35, 2.35, 1.6);
  box(1.52, 0.14, 1.06, cream, 3.8, 1.1, 2.35);
  for (const x of [3.04, 4.56]) box(0.12, 0.3, 1.12, gold, x, 1.29, 2.35);
  for (const z of [1.82, 2.88]) box(1.52, 0.3, 0.12, gold, 3.8, 1.29, z);
  // Customer counter and an old-fashioned register.
  table(-3.8, 2.35, 2.4, 1.55);
  box(1.0, 0.55, 0.64, mint, -3.8, 1.3, 2.35);
  box(0.72, 0.28, 0.06, darkWood, -3.8, 1.45, 2.69);
  for (let i = 0; i < 3; i++) ball(0.065, cream, -4.05 + i * 0.23, 1.42, 2.74);
  // Raised display, keys, drawer, receipt roll and coins.
  box(1.24, 0.18, 0.89, rose, -3.8, 1.14, 2.38);
  box(0.86, 0.43, 0.22, mint, -3.8, 1.7, 2.15);
  box(0.67, 0.26, 0.05, ink, -3.8, 1.72, 2.27);
  for (let i = 0; i < 3; i++)
    box(0.09, 0.13, 0.025, cream, -3.96 + i * 0.16, 1.73, 2.31);
  for (let i = 0; i < 8; i++)
    box(
      0.15,
      0.065,
      0.115,
      [gold, white, rose, cream][i % 4]!,
      -4.1 + (i % 4) * 0.2,
      1.6,
      2.39 + Math.floor(i / 4) * 0.15,
    );
  for (let i = 0; i < 3; i++)
    cylinder(0.13, 0.13, 0.055, gold, -3.0, 1.075 + i * 0.06, 2.55);
  const receipt = box(0.32, 0.43, 0.045, white, -4.27, 1.7, 2.1);
  receipt.rotation.x = -0.45;
  // Folded lid, satin bow and ribbon spools.
  const lid = box(1.66, 0.89, 0.12, rose, 3.8, 1.72, 1.68);
  lid.rotation.x = -0.21;
  box(0.16, 0.88, 0.16, cream, 3.8, 1.72, 1.72).rotation.x = -0.21;
  for (const side of [-1, 1]) {
    const bow = ball(0.17, rose, 3.8 + side * 0.135, 1.29, 3.01);
    bow.scale.set(1, 0.7, 0.5);
    bow.rotation.z = side * 0.36;
  }
  ball(0.082, gold, 3.8, 1.29, 3.09);
  // Small planters and fruit displays give each stall a distinct silhouette.
  for (const [index, x] of [-3.55, 0, 3.55].entries()) {
    const fruit = [gold, flavors.blueberry, mint][index]!;
    for (let i = 0; i < 3; i++) {
      const piece = ball(0.13, fruit, x - 0.3 + i * 0.3, 1.49, -3.08);
      piece.scale.set(1, 0.9, 0.9);
      const sprout = ball(0.07, leaf, x - 0.26 + i * 0.3, 1.62, -3.08);
      sprout.scale.set(1.4, 0.3, 0.6);
    }
  }
  flowers(-5.1, -0.9);
  flowers(5.05, -0.9);
  // Two waiting guests sit on the front side of the counter.
  function guest(kind: "panda" | "kitten", x: number) {
    const g = new THREE.Group();
    g.position.set(x, 0.12, 3.7);
    scene.add(g);
    const fur = kind === "panda" ? white : gold;
    if (kind === "kitten") {
      const tail = mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.12, 0.26, -0.1),
            new THREE.Vector3(0.58, 0.34, -0.1),
            new THREE.Vector3(0.67, 0.68, -0.1),
          ]),
          12,
          0.07,
          8,
          false,
        ),
        gold,
        0,
        0,
        0,
        g,
      );
      ball(0.075, cream, 0.67, 0.68, -0.1, tail);
    }
    ball(0.43, fur, 0, 0.52, 0, g).scale.set(1, 0.9, 0.8);
    const bib = ball(0.25, kind === "panda" ? mint : rose, 0, 0.55, 0.3, g);
    bib.scale.set(1, 0.8, 0.18);
    for (const side of [-1, 1]) {
      const paw = ball(0.13, fur, side * 0.4, 0.57, 0.1, g);
      paw.scale.set(0.8, 1.3, 0.8);
      if (side === 1) g.userData["wavePaw"] = paw;
      ball(
        0.14,
        kind === "panda" ? black : fur,
        side * 0.23,
        0.22,
        0.22,
        g,
      ).scale.set(1, 0.5, 1);
    }
    const face = ball(0.42, fur, 0, 1.15, 0, g);
    face.scale.set(1.1, 0.95, 0.92);
    for (const side of [-1, 1]) {
      const ear = ball(
        0.18,
        kind === "panda" ? black : gold,
        side * 0.31,
        1.47,
        -0.01,
        g,
      );
      if (kind === "kitten") ear.scale.set(0.85, 1.4, 0.55);
      if (kind === "panda") {
        const patch = ball(0.15, black, side * 0.2, 1.17, 0.34, g);
        patch.scale.set(0.8, 1.2, 0.35);
      }
      ball(0.085, kind === "panda" ? black : ink, side * 0.2, 1.17, 0.42, g);
      ball(0.032, white, side * 0.2 - 0.025, 1.2, 0.49, g);
      ball(0.08, blush, side * 0.3, 1.03, 0.36, g).scale.set(1, 0.5, 0.2);
    }
    ball(0.065, ink, 0, 1.07, 0.43, g).scale.set(1, 0.7, 0.6);
    if (kind === "kitten") {
      for (const side of [-1, 1])
        for (let i = 0; i < 2; i++) {
          const whisker = box(
            0.24,
            0.018,
            0.018,
            ink,
            side * 0.39,
            1.02 + i * 0.08,
            0.36,
            g,
          );
          whisker.rotation.z = side * (i ? 0.13 : -0.13);
        }
    }
    const smile = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.105, 1.02, 0.41),
      new THREE.Vector3(0, 0.98, 0.44),
      new THREE.Vector3(0.105, 1.02, 0.41),
    ]);
    mesh(new THREE.TubeGeometry(smile, 12, 0.015, 6, false), ink, 0, 0, 0, g);
    return g;
  }
  const panda = guest("panda", -2.1),
    kitten = guest("kitten", 2.1);
  // Emi carries the six-place tray in her hands as she walks between stations.
  const emi = new THREE.Group();
  scene.add(emi);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: "#865c48",
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  });
  allMaterials.add(shadowMat);
  const shadow = mesh(
    new THREE.CircleGeometry(0.52, 32),
    shadowMat,
    0,
    0.03,
    0,
    emi,
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.y = 0.7;
  const legL = ball(0.16, darkWood, -0.18, 0.26, 0, emi),
    legR = ball(0.16, darkWood, 0.18, 0.26, 0, emi);
  const body = ball(0.44, outfit, 0, 0.7, 0, emi);
  body.scale.set(1, 1.05, 0.7);
  const apron = ball(0.34, cream, 0, 0.66, 0.22, emi);
  apron.scale.set(0.9, 0.95, 0.25);
  for (const side of [-1, 1]) {
    const arm = ball(0.12, skin, side * 0.43, 0.73, 0.1, emi);
    arm.scale.set(1, 1.7, 1);
    arm.rotation.z = side * 0.7;
  }
  const eyes: THREE.Mesh[] = [];
  const head = ball(0.41, skin, 0, 1.39, 0, emi);
  head.scale.set(1.04, 1, 0.94);
  const cap = ball(0.43, hair, 0, 1.52, -0.08, emi);
  cap.scale.set(1.05, 0.85, 0.92);
  const face = ball(0.395, skin, 0, 1.38, 0.12, emi);
  face.scale.set(1, 0.85, 0.82);
  for (const side of [-1, 1]) {
    eyes.push(ball(0.082, eye, side * 0.15, 1.4, 0.44, emi));
    eyes.push(ball(0.029, white, side * 0.15 - 0.02, 1.43, 0.51, emi));
    ball(0.062, blush, side * 0.25, 1.27, 0.39, emi).scale.set(1, 0.55, 0.25);
    if (character.hair === "buns")
      ball(0.18, hair, side * 0.38, 1.72, -0.02, emi);
  }
  const smile = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.085, 1.26, 0.42),
    new THREE.Vector3(0, 1.23, 0.44),
    new THREE.Vector3(0.085, 1.26, 0.42),
  ]);
  mesh(new THREE.TubeGeometry(smile, 10, 0.012, 6, false), ink, 0, 0, 0, emi);
  if (character.hair === "braid") {
    for (let i = 0; i < 3; i++)
      ball(0.13 - i * 0.015, hair, 0.38, 1.22 - i * 0.19, -0.06, emi);
  }
  if (character.hair === "waves") {
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++)
        ball(
          0.16,
          hair,
          side * (0.36 + 0.04 * (i % 2)),
          1.35 - i * 0.18,
          -0.12,
          emi,
        );
  }
  const wearing = character.wearing ?? [];
  if (wearing.includes("hat")) {
    cylinder(0.35, 0.34, 0.23, white, 0, 1.82, 0, emi);
    for (const x of [-0.23, 0, 0.23])
      ball(0.22, white, x, 2.0 - Math.abs(x) * 0.25, 0, emi);
  }
  if (wearing.includes("apron")) {
    apron.material = mint;
    box(0.6, 0.09, 0.08, white, 0, 0.59, 0.32, emi);
  }
  if (wearing.includes("pin")) ball(0.08, gold, -0.23, 0.93, 0.34, emi);
  if (wearing.includes("steamer")) {
    cylinder(0.24, 0.22, 0.21, paleWood, 0.41, 0.69, -0.21, emi);
    cylinder(0.25, 0.25, 0.06, wood, 0.41, 0.81, -0.21, emi);
  }
  // A tiny pocket and buttons make the apron readable at tablet scale.
  const pocket = ball(0.16, white, 0, 0.62, 0.31, emi);
  pocket.scale.set(1.1, 0.7, 0.25);
  for (const side of [-1, 1]) ball(0.035, gold, side * 0.2, 0.93, 0.3, emi);
  const deliveryBox = new THREE.Group();
  scene.add(deliveryBox);
  box(0.62, 0.32, 0.5, cream, 0, 0, 0, deliveryBox);
  box(0.67, 0.1, 0.54, rose, 0, 0.21, 0, deliveryBox);
  box(0.08, 0.11, 0.55, gold, 0, 0.27, 0, deliveryBox);
  deliveryBox.visible = false;
  // Toy fringe, bow and hair clips.
  for (const side of [-1, 1]) {
    const curl = ball(0.16, hair, side * 0.21, 1.66, 0.25, emi);
    curl.scale.set(1.05, 0.65, 0.76);
    curl.rotation.z = side * -0.42;
    const ribbon = ball(0.1, rose, -0.31 + side * 0.08, 1.75, 0.28, emi);
    ribbon.scale.set(1.05, 0.8, 0.55);
    ribbon.rotation.z = side * 0.45;
  }
  ball(0.058, gold, -0.31, 1.75, 0.33, emi);
  const carriedTray = new THREE.Group();
  carriedTray.position.set(0, 0.78, 0.51);
  emi.add(carriedTray);
  box(1.04, 0.1, 0.72, mint, 0, 0, 0, carriedTray);
  const carriedBuns = new THREE.Group();
  carriedTray.add(carriedBuns);
  const steamerBuns = new THREE.Group();
  scene.add(steamerBuns);
  const packedBuns = new THREE.Group();
  scene.add(packedBuns);
  const taste = new THREE.Group();
  scene.add(taste);
  bun("mango", taste, 0, 0, 0, 0.2);
  const path: THREE.Vector3[] = [];
  function walkTo(goal: THREE.Vector3) {
    path.length = 0;
    const { x, z } = emi.position;
    // Use the two open aisles and a side passage around the central steamer.
    const from = z < -0.2 ? -1.62 : 1.22;
    const to = goal.z < -0.2 ? -1.62 : 1.22;
    const point = (px: number, pz: number) =>
      path.push(new THREE.Vector3(px, 0.12, pz));
    point(x, from);
    if (from !== to) {
      const side = x + goal.x < 0 ? -2.05 : 2.05;
      point(side, from);
      point(side, to);
    }
    point(goal.x, to);
    path.push(goal);
    if (reduced.matches) {
      emi.position.copy(goal);
      path.length = 0;
    }
  }
  const routes: Record<Station, THREE.Vector3> = {
    mango: new THREE.Vector3(-3.55, 0.12, -1.62),
    blueberry: new THREE.Vector3(-1.88, 0.12, -1.62),
    matcha: new THREE.Vector3(3.55, 0.12, -1.62),
    counter: new THREE.Vector3(-2.3, 0.12, 1.22),
    steamer: new THREE.Vector3(0, 0.12, 1.12),
    packing: new THREE.Vector3(3.8, 0.12, 1.22),
  };
  emi.position.copy(routes.counter);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    lastTime = 0,
    currentState: RestaurantState | null = null,
    lastStation: Station = "counter",
    isCooking = false,
    cookingUntil = 0,
    cheerUntil = 0;
  let cheering: "panda" | "kitten" | null = null,
    deliveryStart = 0,
    reactionUntil = 0;
  const arrivals = new Map<string, number>();
  let latestTray = "",
    latestSteamer = "",
    latestBox = "";
  function clear(group: THREE.Group) {
    while (group.children.length) group.remove(group.children[0]!);
  }
  function drawBuns(
    items: readonly Bao[],
    group: THREE.Group,
    arrangement: (index: number) => [number, number, number],
    size: number,
  ) {
    clear(group);
    items.forEach((item, i) => {
      const [x, y, z] = arrangement(i);
      bun(item.flavor, group, x, y, z, size);
    });
  }
  let reachAt = -1000;
  let focus = 1;
  function update(state: RestaurantState) {
    if (currentState && currentState.tray.length < state.tray.length)
      reachAt = performance.now();
    const newRound =
      currentState?.orders.every((order) => order.status === "served") &&
      state.orders.every((order) => order.status === "register");
    if (newRound) {
      cheerUntil = 0;
      reactionUntil = 0;
      arrivals.clear();
    }
    if (newRound || state.station !== lastStation) {
      lastStation = state.station;
      walkTo(routes[state.station]);
    }
    const trayKey = state.tray.map((b) => b.id + b.flavor + b.cooked).join("|");
    const steamerKey = state.steamer
      .map((b) => b.id + b.flavor + b.cooked)
      .join("|");
    const selected = state.orders.find((o) => o.id === state.selectedOrderId);
    const boxKey = (selected?.box ?? []).map((b) => b.id + b.flavor).join("|");
    if (trayKey !== latestTray) {
      latestTray = trayKey;
      drawBuns(
        state.tray,
        carriedBuns,
        (i) => [-0.34 + (i % 3) * 0.34, 0.18, -0.16 + Math.floor(i / 3) * 0.32],
        0.15,
      );
    }
    if (steamerKey !== latestSteamer) {
      if (
        currentState &&
        state.steamer.some(
          (b) =>
            b.cooked &&
            currentState!.steamer.some((old) => old.id === b.id && !old.cooked),
        )
      ) {
        isCooking = true;
        cookingUntil = performance.now() + 1800;
      }
      latestSteamer = steamerKey;
      drawBuns(
        state.steamer,
        steamerBuns,
        (i) => [-0.82 + (i % 5) * 0.41, 1.51, -0.56 + Math.floor(i / 5) * 0.72],
        0.17,
      );
    }
    if (boxKey !== latestBox) {
      latestBox = boxKey;
      drawBuns(
        selected?.box ?? [],
        packedBuns,
        (i) => [3.36 + (i % 3) * 0.43, 1.36, 2.07 + Math.floor(i / 3) * 0.37],
        0.16,
      );
    }
    if (
      currentState &&
      state.orders.some(
        (o) =>
          o.status === "served" &&
          currentState!.orders.some(
            (old) => old.id === o.id && old.status !== "served",
          ),
      )
    ) {
      cheering =
        state.orders.find(
          (o) =>
            o.status === "served" &&
            currentState!.orders.some(
              (old) => old.id === o.id && old.status !== "served",
            ),
        )?.customer ?? null;
      deliveryStart = performance.now();
      cheerUntil = deliveryStart + 1900;
      const destination =
        cheering === "panda" ? panda.position : kitten.position;
      walkTo(new THREE.Vector3(destination.x * 0.48, 0.12, 2.76));
    }
    if (
      state.feedback !== currentState?.feedback &&
      (state.feedback === "price-low" || state.feedback === "price-high")
    )
      reactionUntil = performance.now() + 2000;
    for (const order of state.orders)
      if (newRound || !currentState?.orders.some((old) => old.id === order.id))
        arrivals.set(order.customer, performance.now());
    panda.visible = state.orders.some((o) => o.customer === "panda");
    kitten.visible = state.orders.some((o) => o.customer === "kitten");
    currentState = state;
  }
  let canvasWidth = 0,
    canvasHeight = 0;
  const disposeLights = lightShop(scene, renderer, sun);
  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (
      !rect.width ||
      !rect.height ||
      (rect.width === canvasWidth && rect.height === canvasHeight)
    )
      return;
    canvasWidth = rect.width;
    canvasHeight = rect.height;
    const aspect = rect.width / rect.height;
    const height = Math.max(9.25, 12.3 / aspect);
    camera.left = (-height * aspect) / 2;
    camera.right = (height * aspect) / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    renderer.setSize(rect.width, rect.height, false);
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();
  function animate(now: number) {
    frame = requestAnimationFrame(animate);
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
    lastTime = now;
    let remaining = dt * 12;
    while (path.length && remaining > 0) {
      const next = path[0]!;
      const distance = emi.position.distanceTo(next);
      if (distance > remaining) {
        emi.position.lerp(next, remaining / distance);
        break;
      }
      remaining -= distance;
      emi.position.copy(next);
      path.shift();
    }
    if (camera.zoom !== focus) {
      camera.zoom += (focus - camera.zoom) * Math.min(1, dt * 12);
      if (Math.abs(camera.zoom - focus) < 0.001) camera.zoom = focus;
      camera.updateProjectionMatrix();
    }
    const reach = reduced.matches
      ? 0
      : Math.sin(Math.PI * Math.min(1, (now - reachAt) / 340));
    carriedTray.position.y = 0.78 + reach * 0.16;
    carriedTray.rotation.x = reach * 0.24;
    const blink = !reduced.matches && now % 3800 < 110;
    eyes.forEach((part, i) => {
      part.scale.y = blink ? 0.12 : 1;
      part.visible = !blink || i % 2 === 0;
    });
    const heading = path[0];
    const turn = heading ? Math.sign(heading.x - emi.position.x) * 0.42 : 0;
    emi.rotation.y +=
      ((reduced.matches ? 0 : turn) - emi.rotation.y) * Math.min(1, dt * 12);
    const step =
      !reduced.matches && path.length ? Math.sin(now * 0.026) * 0.13 : 0;
    emi.rotation.z = reduced.matches
      ? 0
      : path.length
        ? Math.sin(now * 0.026) * 0.035
        : Math.sin(now * 0.002) * 0.018;
    legL.position.z = step;
    legR.position.z = -step;
    emi.position.y = 0.12 + Math.abs(step) * 0.35;
    if (isCooking && now > cookingUntil) isCooking = false;
    carriedTray.visible =
      !(now < cheerUntil) &&
      (currentState?.orders.some((o) => o.status === "preparing") ?? false);
    const motion = reduced.matches ? 0 : Math.sin(now * 0.002);
    for (let i = 0; i < steamPuffs.length; i++) {
      const puff = steamPuffs[i]!;
      puff.visible = isCooking && !reduced.matches;
      puff.position.y = 1.5 + ((now / 750 + i * 0.25) % 1) * 1.2;
      puff.scale.setScalar(0.7 + ((now / 750 + i * 0.25) % 1));
    }
    const cheer =
      now < cheerUntil && !reduced.matches
        ? Math.abs(Math.sin(now * 0.012)) * 0.2
        : 0;
    panda.position.y = 0.12 + (cheering === "panda" ? cheer : 0);
    kitten.position.y = 0.12 + (cheering === "kitten" ? cheer : 0);
    for (const [kind, guest] of [
      ["panda", panda],
      ["kitten", kitten],
    ] as const) {
      const paw = guest.userData["wavePaw"] as THREE.Mesh | undefined;
      if (paw) {
        const wave =
          !reduced.matches &&
          ((now < cheerUntil && cheering === kind) ||
            currentState?.orders.some(
              (o) => o.customer === kind && o.status === "register",
            ));
        paw.rotation.z = wave ? -0.9 + Math.sin(now * 0.009) * 0.48 : 0;
        paw.position.y = wave ? 0.86 + Math.sin(now * 0.009) * 0.06 : 0.57;
        paw.position.x = wave ? 0.48 : 0.4;
      }
      const arrival = Math.min(1, (now - (arrivals.get(kind) ?? 0)) / 500);
      guest.scale.setScalar(
        reduced.matches
          ? 1
          : Math.max(
              0.01,
              1 + 0.12 * Math.sin(arrival * Math.PI) - (1 - arrival),
            ),
      );
    }
    const selectedGuest = currentState?.orders.find(
      (o) => o.id === currentState?.selectedOrderId,
    )?.customer;
    const mistake =
      now < reactionUntil && !reduced.matches
        ? Math.sin(now * 0.015) * 0.17
        : 0;
    panda.rotation.z =
      motion * 0.035 + (selectedGuest === "panda" ? mistake : 0);
    kitten.rotation.z =
      -motion * 0.035 + (selectedGuest === "kitten" ? mistake : 0);
    const bite = (now - deliveryStart - 1200) / 700;
    taste.visible = now < cheerUntil && bite > 0 && !reduced.matches;
    if (taste.visible) {
      const guest = cheering === "panda" ? panda : kitten;
      taste.position.set(
        guest.position.x,
        guest.position.y + 0.9 + Math.min(0.22, bite * 0.7),
        guest.position.z + 0.53,
      );
      taste.scale.setScalar(Math.max(0, 1 - bite * bite));
    }
    deliveryBox.visible = now < cheerUntil && bite < 0.1;
    if (deliveryBox.visible) {
      const target = cheering === "panda" ? panda.position : kitten.position;
      const progress = reduced.matches
        ? 1
        : Math.max(0, Math.min(1, (now - deliveryStart - 650) / 550));
      deliveryBox.position
        .set(emi.position.x, 0.98, emi.position.z + 0.55)
        .lerp(
          new THREE.Vector3(target.x, 1.1 + cheer, target.z + 0.05),
          progress,
        );
      deliveryBox.rotation.y = progress * 0.45;
    }
    steamerBuns.children.forEach((bun, i) => {
      const bounce =
        isCooking && !reduced.matches ? Math.sin(now * 0.016 + i) * 0.1 : 0;
      bun.scale.set(1 + bounce, 1 - bounce, 1 + bounce);
    });
    renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(animate);
  return {
    update,
    focusPanel(open: boolean) {
      focus = open && !reduced.matches ? 1.07 : 1;
      if (!open) {
        camera.zoom = 1;
        camera.updateProjectionMatrix();
      }
    },
    // A touch on the actual tabletop should work as well as its icon.
    stationAt(
      clientX: number,
      clientY: number,
    ): Station | "panda" | "kitten" | undefined {
      const rect = canvas.getBoundingClientRect();
      for (const [id, guest] of [
        ["panda", panda],
        ["kitten", kitten],
      ] as const) {
        if (!guest.visible) continue;
        const projected = guest.position
          .clone()
          .add(new THREE.Vector3(0, 1.1, 0))
          .project(camera);
        const x = rect.left + ((projected.x + 1) * rect.width) / 2;
        const y = rect.top + ((1 - projected.y) * rect.height) / 2;
        if (
          Math.hypot(clientX - x, clientY - y) < Math.max(30, rect.width * 0.04)
        )
          return id;
      }
      const ray = new THREE.Raycaster();
      ray.setFromCamera(
        new THREE.Vector2(
          (2 * (clientX - rect.left)) / rect.width - 1,
          1 - (2 * (clientY - rect.top)) / rect.height,
        ),
        camera,
      );
      const point = ray.ray.intersectPlane(
        new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.2),
        new THREE.Vector3(),
      );
      if (!point) return;
      const { x, z } = point;
      if (Math.abs(z + 2.55) < 1.02) {
        if (Math.abs(x) < 1.24) return "blueberry";
        if (Math.abs(x + 3.55) < 1.24) return "mango";
        if (Math.abs(x - 3.55) < 1.24) return "matcha";
      }
      if (Math.abs(z + 0.2) < 1.22 && Math.abs(x) < 1.42) return "steamer";
      if (Math.abs(z - 2.35) < 1.05) {
        if (Math.abs(x + 3.8) < 1.3) return "counter";
        if (Math.abs(x - 3.8) < 1.3) return "packing";
      }
      return;
    },
    position(station: Station | "panda" | "kitten") {
      resize();
      camera.updateMatrixWorld();
      const point = (
        station === "panda" || station === "kitten"
          ? (station === "panda" ? panda.position : kitten.position)
              .clone()
              .add(new THREE.Vector3(0, 1.2, 0))
          : stations[station].clone()
      ).project(camera);
      return { x: (point.x + 1) / 2, y: (1 - point.y) / 2 };
    },
    dispose() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      allGeometries.forEach((g) => g.dispose());
      allMaterials.forEach((m) => m.dispose());
      disposeLights();
      renderer.dispose();
    },
  };
}
