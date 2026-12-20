import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Bao } from "./game";
import { baoLook } from "./bao-look";
import { BASKET, type Flavor } from "./missions";

type Pen = CanvasRenderingContext2D;
const tau = Math.PI * 2;
const sin = Math.sin,
  cos = Math.cos;
function texture(w: number, h: number, paint: (c: Pen) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext("2d")!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
function disk(
  c: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string | CanvasGradient,
) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, tau);
  c.fill();
}
function ramp(g: CanvasGradient, ...colors: string[]) {
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
function noise(c: Pen, amount: number) {
  const data = c.getImageData(0, 0, c.canvas.width, c.canvas.height);
  let seed = 132;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < data.data.length; i += 4) {
    const v = (rand() + rand() - 1) * amount;
    for (let k = 0; k < 3; k++) data.data[i + k] = (data.data[i + k] ?? 0) + v;
  }
  c.putImageData(data, 0, 0);
}
function face(mood: number, flavor: Flavor) {
  const look = baoLook(flavor);
  return texture(384, 384, (c) => {
    c.scale(1.5, 1.5);
    c.fillStyle = look.face;
    c.fillRect(0, 0, 256, 256);
    c.lineCap = "round";
    c.strokeStyle = "#542629";
    for (const side of [-1, 1]) {
      const x = 128 + side * 41;
      const y = 137;
      const blush = x + side * 22;
      c.save();
      c.translate(blush, 156);
      c.scale(1, 0.61);
      disk(
        c,
        0,
        0,
        28,
        28,
        ramp(
          c.createRadialGradient(0, 0, 0, 0, 0, 28),
          "#ff8282",
          "#ff9991",
          "#ffcbc174",
          "#ffefc900",
        ),
      );
      disk(c, -6, -3, 4, 2.6, "#fff4e8d0");
      c.restore();
      if (mood === 1 || mood === 4 || (mood === 5 && side > 0)) {
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(x - 10, y + 2);
        c.quadraticCurveTo(x, y + (mood === 4 ? 13 : -15), x + 10, y + 2);
        c.stroke();
      } else {
        disk(
          c,
          x,
          y,
          9.4,
          12.7,
          ramp(
            c.createLinearGradient(0, y - 10, 0, y + 11),
            "#462533",
            "#361d25",
            "#773520",
          ),
        );
        disk(c, x - 2.6, y - 4.8, 3.7, 3.7, "#ffffff");
        disk(c, x + 3.8, y + 5, 1.75, 1.75, "#ffdeaa");
      }
      if (mood === 2 || mood === 3) {
        c.lineWidth = 3.6;
        c.beginPath();
        c.moveTo(x - 6, 112);
        c.quadraticCurveTo(x, 108, x + 6, 112);
        c.stroke();
      }
    }
    c.lineWidth = 4.5;
    c.beginPath();
    if (mood === 2) {
      disk(c, 128, 155, 7.4, 8.8, "#56252a");
      disk(c, 128, 159, 4, 2.8, "#fa8881");
    } else if (mood === 1 || mood === 3) {
      c.moveTo(116, 149);
      c.bezierCurveTo(116, 172, 140, 172, 140, 149);
      c.closePath();
      c.fillStyle = "#58272e";
      c.fill();
      c.clip();
      disk(c, 128, 165, 11, 7.5, "#ff797d");
    } else {
      c.moveTo(118, 150);
      if (mood === 5 || mood === 4) {
        c.quadraticCurveTo(123, 160, 128, 151);
        c.quadraticCurveTo(133, 160, 138, 150);
      } else c.bezierCurveTo(120, 162, 136, 162, 138, 150);
      c.stroke();
    }
    noise(c, 9);
  });
}

// Hand modelled pleats tighten and spiral towards a pinched top. The facial UVs
// follow the camera projection; the expression stays readable at tablet scale.
function dough(flavor: Flavor) {
  const look = baoLook(flavor);
  const pts: number[] = [],
    uv: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const n = 80,
    m = 42;
  for (let i = 0; i <= m; i++) {
    const angle = (i / m) * Math.PI,
      t = cos(angle);
    for (let j = 0; j <= n; j++) {
      const a = (j / n) * tau;
      const fold = a * 8 + angle * 2.85 + 0.34 * sin(a * 3);
      const pleat = (0.5 + 0.5 * cos(fold)) ** 3;
      const weight = Math.max(0, t) ** 2;
      const r =
        0.447 *
        sin(angle) ** 0.77 *
        (1 - 0.211 * t - 0.24 * pleat * weight + 0.023 * sin(3 * a));
      const x = r * sin(a),
        z = 0.91 * r * cos(a) - 0.111 * t;
      const y =
        0.3 +
        0.33 * t +
        0.133 * weight ** 5 -
        0.07 * weight * pleat * sin(angle * 2) -
        0.075 * Math.exp((-i * i) / 3);
      pts.push(x, y, z);
      uv.push(0.5 + x * 0.91, 0.5 - (z * 0.906 - (y - 0.36) * 0.423) * 0.91);
      const light = sin(angle) * (-0.68 * sin(a) - 0.28 * cos(a)) + 0.67 * t;
      const v = Math.max(0, Math.min(1, (light + 0.78) * 0.65));
      const ao =
        1 -
        0.23 * Math.max(0, -t) ** 2 -
        0.09 * pleat * weight -
        0.11 * Math.exp((-i * i) / 10);
      const color = new T.Color(look.shadow)
        .lerp(new T.Color(look.mid), Math.min(1, v * 2.4))
        .lerp(new T.Color(look.light), Math.max(0, (v - 0.15) * 1.48))
        .lerp(new T.Color(look.highlight), Math.max(0, (v - 0.64) * 2.75))
        .lerp(
          new T.Color(look.pleat),
          0.58 * pleat * weight + 0.52 * Math.exp((-i * i) / 4),
        );
      // warm bounced light at the silhouette
      color.lerp(new T.Color(look.bounce), 0.66 * Math.max(0, -light) ** 3);
      colors.push(...color.multiplyScalar(ao).toArray());
      if (i < m && j < n) {
        const k = i * (n + 1) + j;
        indices.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  return geo;
}
function basic(map: T.Texture, alpha = false) {
  return new T.MeshBasicMaterial({
    map,
    transparent: alpha,
    depthWrite: !alpha,
    side: T.DoubleSide,
  });
}
function plane(
  parent: T.Group,
  w: number,
  h: number,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
) {
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function sprout(flavor: Flavor) {
  const look = baoLook(flavor);
  const g = new T.Group();
  const halo = new T.Mesh(
    new T.CircleGeometry(flavor === "matcha" ? 0.118 : 0.1, 22),
    new T.MeshBasicMaterial({
      color: look.leafRim,
      transparent: true,
      opacity: flavor === "matcha" ? 0.92 : 0.7,
      depthWrite: false,
    }),
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.set(0, -0.018, 0.004);
  halo.renderOrder = 3;
  g.add(halo);
  for (const side of [-1, 1]) {
    const leaf = new T.Shape();
    leaf.moveTo(0, 0);
    leaf.bezierCurveTo(-0.148, 0.03, -0.08, 0.162, 0, 0.218);
    leaf.bezierCurveTo(0.082, 0.16, 0.141, 0.036, 0, 0);
    const rim = new T.Mesh(
      new T.ExtrudeGeometry(leaf, {
        depth: 0.008,
        bevelSize: 0.012,
        bevelThickness: 0.007,
        bevelSegments: 2,
        curveSegments: 12,
      }),
      new T.MeshBasicMaterial({ color: look.leafRim }),
    );
    rim.rotation.order = "YXZ";
    rim.rotation.x = -1.27;
    rim.rotation.y = side * 0.94 + 0.15;
    rim.scale.setScalar(side > 0 ? 0.9 : 1.08);
    rim.position.y = -0.006;
    g.add(rim);
    const geo = new T.ExtrudeGeometry(leaf, {
      depth: 0.012,
      bevelSize: 0.008,
      bevelThickness: 0.006,
      bevelSegments: 3,
      curveSegments: 12,
    });
    const colors = [];
    const pos = geo.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i);
      const color = new T.Color(x > 0 ? look.leafDark : look.leafLight).lerp(
        new T.Color(look.leafVein),
        y * (flavor === "matcha" ? 1.35 : 2.1),
      );
      if (pos.getZ(i) < 0.01) color.set(look.leafDark);
      colors.push(...color.toArray());
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true }));
    m.rotation.order = "YXZ";
    m.rotation.x = -1.27;
    m.rotation.y = side * 0.94 + 0.15;
    if (side > 0) m.scale.setScalar(0.81);
    const vein = new T.Mesh(
      new T.CapsuleGeometry(0.005, 0.143, 3, 6),
      new T.MeshBasicMaterial({ color: look.leafVein }),
    );
    vein.position.set(0, 0.092, 0.021);
    m.add(vein);
    g.add(m);
  }
  g.position.set(0, 0.753, -0.054);
  g.scale.setScalar(flavor === "matcha" ? 1.16 : 1.08);
  return g;
}
function glazeMap(flavor: Flavor) {
  const paint = baoLook(flavor);
  return texture(256, 256, (c) => {
    disk(
      c,
      128,
      118,
      78,
      52,
      ramp(
        c.createRadialGradient(128, 110, 8, 128, 118, 80),
        paint.glaze,
        paint.glaze,
        "#ffffff00",
      ),
    );
    for (const [x, y, r] of [
      [108, 108, 7],
      [142, 102, 6],
      [126, 128, 5.5],
      [154, 124, 4.5],
    ] as const) {
      disk(c, x, y, r, r * 0.82, paint.topping);
      disk(c, x - 1.4, y - 1.6, r * 0.35, r * 0.28, paint.speck);
    }
    if (flavor === "berry") {
      for (const [x, y, r] of [
        [96, 132, 3.2],
        [148, 136, 2.8],
        [118, 96, 2.6],
        [160, 112, 2.4],
      ] as const)
        disk(c, x, y, r, r * 0.9, "#6a4aa8aa");
    }
  });
}
export function characters(pieces: readonly Bao[], flavor: Flavor = "mango") {
  const glaze = glazeMap(flavor);
  const geo = dough(flavor),
    leaves = sprout(flavor);
  const faces = Array.from(
    { length: 6 },
    (_, i) =>
      new T.MeshBasicMaterial({
        map: face(i, flavor),
        vertexColors: true,
        side: T.DoubleSide,
      }),
  );
  const ao = texture(160, 160, (c) =>
    disk(
      c,
      80,
      80,
      80,
      80,
      ramp(
        c.createRadialGradient(80, 80, 32, 80, 80, 80),
        "#55200fff",
        "#6e240ec4",
        "#88281642",
        "#9e411000",
      ),
    ),
  );
  const shadowMat = basic(ao, true);
  const moods = [0, 1, 3, 4, 0, 5, 0, 2, 3, 0, 1, 0, 5];
  return pieces.map(({ id: i, kind }) => {
    const mood = moods[i] ?? 0;
    const idle = faces[mood],
      happyFace = faces[1];
    if (!idle || !happyFace) throw new Error("Missing bao expression");
    const root = new T.Group(),
      bun = new T.Group();
    root.add(bun);
    const body = new T.Mesh(geo, idle);
    bun.add(body);
    const topping = plane(
      bun,
      0.42,
      0.28,
      basic(glaze, true),
      0.02,
      0.62,
      0.08,
    );
    topping.renderOrder = 3;
    if (kind === "leaf") bun.add(leaves.clone());
    bun.rotation.y =
      [
        -0.06, 0.08, -0.09, 0.04, 0.1, 0.08, 0, -0.07, 0.07, -0.09, 0.06, -0.1,
        0.08,
      ][i] ?? 0;
    const shadow = plane(root, 1.27, 1.26, shadowMat, 0.052, 0.018, 0.068);
    shadow.renderOrder = 2;
    return {
      id: i,
      root,
      bun,
      shadow,
      emote: (happy: boolean) => (body.material = happy ? happyFace : idle),
    };
  });
}

// Rounded perimeter swept through a layered profile, with inset shadow,
// highlights and bamboo grain baked into the vertex colors.
type Band = [number, number, string];
function frame(
  parent: T.Group,
  w: number,
  h: number,
  r: number,
  profile: Band[],
  wood: boolean,
) {
  const vertices: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const n = 144;
  for (const [i, [offset, y, color]] of profile.entries()) {
    for (let k = 0; k < n; k++) {
      const side = Math.floor(k / 36),
        t = k % 36;
      const a = (side * Math.PI) / 2 + (Math.min(1, t / 12) * Math.PI) / 2;
      const sx = side === 0 || side === 3 ? 1 : -1,
        sz = side < 2 ? 1 : -1;
      let x = sx * (w / 2 - r),
        z = sz * (h / 2 - r);
      if (t > 12) {
        if (side % 2 === 0) x *= 1 - (2 * (t - 12)) / 24;
        else z *= 1 - (2 * (t - 12)) / 24;
      }
      x += cos(a) * (r + offset);
      z += sin(a) * (r + offset);
      const grain = wood
        ? 0.034 * sin(22 * x + 9 * z + i * 1.1) + 0.03 * sin(31 * z + 4 * x)
        : 0;
      const light = 1 - 0.18 * cos(a) - 0.13 * sin(a) + grain;
      vertices.push(x, y + grain * 0.018, z);
      colors.push(...new T.Color(color).multiplyScalar(light).toArray());
      const v = i * n + k,
        l = i * n + ((k + 1) % n);
      if (i) indices.push(v - n, l - n, v, v, l - n, l);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  parent.add(
    new T.Mesh(
      geo,
      new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
    ),
  );
}
function floor(w: number, h: number, wood: boolean, lid = false) {
  return texture(Math.round(w * 200), Math.round(h * 200), (c) => {
    const width = c.canvas.width,
      height = c.canvas.height;
    c.beginPath();
    c.roundRect(0, 0, width, height, 82);
    c.clip();
    c.fillStyle = wood ? "#c47b40" : "#90e4c6";
    c.fillRect(0, 0, width, height);
    if (wood) {
      c.save();
      c.translate(width / 2, height / 2);
      c.rotate(Math.PI / 4);
      const n = lid ? 38 : 28;
      for (let i = -32; i <= 32; i++)
        for (let j = -32; j <= 32; j++) {
          c.save();
          c.translate(i * n, j * n);
          if ((i + j) % 2) c.rotate(Math.PI / 2);
          c.fillStyle = ramp(
            c.createLinearGradient(0, 0, n, 0),
            "#a75724",
            "#f2b967",
            "#ffd182",
            "#df9946",
          );
          c.fillRect(-0.4, -0.4, n + 1, n + 1);
          c.fillStyle = ramp(
            c.createLinearGradient(0, 0, 0, n),
            "#a65422ae",
            "#ffa13900",
            "#99512c39",
          );
          c.fillRect(0, 0, n, n);
          for (let k = 2; k < n; k += 6) {
            c.fillStyle = "#ac49173e";
            c.fillRect(k, 0, 1.5, n);
          }
          c.restore();
        }
      c.restore();
    } else {
      c.fillStyle = ramp(
        c.createLinearGradient(0, 0, width, height),
        "#cbffdf",
        "#8ee1c0",
        "#58c1ac",
      );
      c.fillRect(0, 0, width, height);
      for (let j = 0; j < 27; j++)
        for (let i = 0; i < 32; i++) {
          c.strokeStyle = "#ffffdb38";
          c.lineWidth = 2;
          c.beginPath();
          c.arc(i * 32 + (j % 2) * 16, j * 21, 15, Math.PI, Math.PI * 2);
          c.stroke();
        }
    }
    c.lineWidth = 22;
    c.shadowColor = wood ? "#7d280f" : "#18756b";
    c.shadowBlur = 32;
    c.strokeStyle = wood ? "#a9542a" : "#3e9384";
    c.stroke();
    c.shadowBlur = 0;
    if (wood && !lid) {
      for (let i = 0; i < BASKET; i++) {
        const x = width / 2 + ((i % 5) - 2) * 200,
          y = height / 2 + (i < 5 ? -109 : 109);
        disk(
          c,
          x,
          y,
          96,
          96,
          ramp(
            c.createLinearGradient(x, y - 96, x, y + 96),
            "#ab5929",
            "#efa354",
            "#ffdb8c",
          ),
        );
        disk(
          c,
          x,
          y,
          89,
          89,
          ramp(
            c.createLinearGradient(x, y - 89, x, y + 89),
            "#7d3215",
            "#aa5326",
            "#ffc171",
          ),
        );
        disk(
          c,
          x,
          y + 8,
          81,
          80,
          ramp(
            c.createRadialGradient(x - 14, y + 37, 8, x, y + 9, 87),
            "#ffc371",
            "#eea154",
            "#c57130",
            "#883a16",
          ),
        );
        for (let j = 0; j < 12; j++) {
          const a = (j * tau) / 12;
          disk(c, x + sin(a) * 53, y + 9 + cos(a) * 51, 4.6, 4.6, "#a95125aa");
        }
        c.beginPath();
        c.arc(x, y + 8, 69, 0, tau);
        c.setLineDash([10, 10]);
        c.strokeStyle = "#ffe8a8d9";
        c.lineWidth = 4;
        c.stroke();
        c.setLineDash([]);
      }
    }
    noise(c, 16);
  });
}
function badge(parent: T.Group, z: number) {
  const plaque = texture(256, 108, (c) => {
    c.beginPath();
    c.roundRect(3, 6, 250, 101, 34);
    c.fillStyle = "#72341e";
    c.fill();
    c.beginPath();
    c.roundRect(3, 0, 250, 99, 34);
    c.fillStyle = ramp(
      c.createLinearGradient(0, 0, 0, 99),
      "#ffed96",
      "#d9882d",
      "#ffc951",
    );
    c.fill();
    c.beginPath();
    c.roundRect(12, 8, 232, 82, 26);
    c.fillStyle = ramp(
      c.createLinearGradient(0, 8, 0, 90),
      "#8b1e24",
      "#d83b2b",
      "#f76833",
    );
    c.fill();
    for (const x of [35, 221]) disk(c, x, 49, 6, 6, "#ffcf6c");
    c.beginPath();
    c.moveTo(91, 71);
    c.bezierCurveTo(47, 71, 62, 30, 98, 39);
    c.bezierCurveTo(101, 5, 155, 5, 158, 39);
    c.bezierCurveTo(194, 30, 209, 71, 165, 71);
    c.fillStyle = "#fff6c6";
    c.fill();
  });
  const m = plane(
    parent,
    0.86,
    0.363,
    basic(plaque, true),
    0,
    0.042,
    z + 0.115,
  );
  m.rotation.x = -1.13;
  m.renderOrder = 5;
}
export function vessel(wood: boolean, lid = false) {
  const g = new T.Group();
  const w = wood ? 5.55 : 3.47,
    h = wood ? 2.79 : 2.68;
  const mat = basic(floor(w - 0.21, h - 0.21, wood, lid));
  mat.alphaTest = 0.5;
  plane(g, w - 0.21, h - 0.21, mat, 0, 0, 0);
  if (wood) {
    const profile: Band[] = [
      [-0.07, -0.37, "#873016"],
      [-0.01, -0.33, "#b64d1a"],
      [0.006, -0.29, "#f7983d"],
      [0.006, -0.257, "#ffc057"],
      [-0.018, -0.235, "#9d401b"],
      [-0.018, -0.2, "#b65a20"],
      [-0.018, -0.12, "#e58332"],
      [-0.018, -0.093, "#ffb952"],
      [-0.018, -0.08, "#ad431a"],
      [-0.018, -0.059, "#f99937"],
      [-0.018, 0.045, "#ffb54a"],
      [-0.018, 0.06, "#ae4b18"],
      [0.017, 0.074, "#ed8230"],
      [0.024, 0.115, "#ffc359"],
      [0.014, 0.145, "#ffe185"],
      [-0.014, 0.161, "#fff0ac"],
      [-0.044, 0.16, "#ffcf64"],
      [-0.062, 0.16, "#d7832b"],
      [-0.078, 0.161, "#ffd879"],
      [-0.12, 0.157, "#ffca54"],
      [-0.14, 0.134, "#e88630"],
      [-0.15, 0.095, "#ac481e"],
      [-0.15, 0.022, "#9b431c"],
      [-0.15, -0.03, "#773014"],
    ];
    frame(g, w, h, 0.46, profile, true);
    const wrap = new T.MeshStandardMaterial({
      color: "#ffbc60",
      roughness: 0.98,
    });
    const box = new RoundedBoxGeometry(0.052, 0.55, 0.197, 2, 0.023);
    for (const x of [-2.096, 2.096]) {
      for (const z of [-1, 1]) {
        for (let i = -2; i <= 2; i++) {
          const tie = new T.Mesh(box, wrap);
          tie.position.set(x + i * 0.052, -0.091, z * (h / 2 - 0.05));
          tie.rotation.z = 0.1;
          g.add(tie);
        }
      }
    }
    badge(g, h / 2 + 0.09);
    if (lid) {
      const handle = new T.Mesh(
        new RoundedBoxGeometry(1.25, 0.28, 0.48, 6, 0.13),
        new T.MeshStandardMaterial({ color: "#983523" }),
      );
      handle.position.y = 0.16;
      g.add(handle);
      const mount = new T.Group();
      mount.position.y = 0.36;
      g.add(mount);
      badge(mount, -0.115);
    }
  } else {
    frame(
      g,
      w,
      h,
      0.55,
      [
        [-0.12, -0.33, "#116f66"],
        [-0.026, -0.245, "#1f8c7a"],
        [0.016, -0.024, "#4ec9b1"],
        [0.018, 0.071, "#9ff7d2"],
        [0.005, 0.086, "#fff9c1"],
        [-0.024, 0.092, "#ffe793"],
        [-0.044, 0.095, "#fffbcb"],
        [-0.066, 0.082, "#68dbb8"],
        [-0.118, 0.064, "#39ad9b"],
        [-0.143, 0.032, "#289186"],
        [-0.16, -0.01, "#4eae9c"],
      ],
      false,
    );
  }
  const shadow = texture(740, 410, (c) => {
    c.shadowColor = "#742e21bf";
    c.shadowBlur = 37;
    c.fillStyle = "#6b251cbd";
    c.beginPath();
    c.roundRect(70, 53, 600, wood ? 309 : 293, 59);
    c.fill();
    c.shadowBlur = 27;
    c.fill();
  });
  if (!lid)
    plane(g, w * 1.16, h * 1.26, basic(shadow, true), 0.07, -0.39, 0.078);
  return g;
}
