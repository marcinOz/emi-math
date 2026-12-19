import { loadImage, createCanvas } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(root, "public/art");
mkdirSync(outDir, { recursive: true });

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s = 0,
    l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
    }
    h /= 6;
  }
  return [h * 360, s, l];
}

function isSkin(r, g, b) {
  const [H, S, L] = rgbToHsl(r, g, b);
  return H >= 6 && H <= 44 && S >= 0.2 && L >= 0.5 && r > 160 && g > 100;
}
function isFlower(r, g, b) {
  const [H, S, L] = rgbToHsl(r, g, b);
  return (H >= 328 || H <= 10) && S >= 0.26 && L >= 0.36 && r > 145 && b > 75;
}
function isCollar(r, g, b) {
  const [, S, L] = rgbToHsl(r, g, b);
  return L >= 0.74 && S <= 0.42;
}
function isHoneyDress(r, g, b) {
  const [H, S, L] = rgbToHsl(r, g, b);
  return H >= 22 && H <= 44 && S >= 0.38 && L >= 0.4 && r >= 168 && g >= 88;
}
function hairCandidate(r, g, b, a, honey) {
  if (a < 16) return false;
  if (isSkin(r, g, b) || isCollar(r, g, b)) return false;
  if (honey && isHoneyDress(r, g, b)) return false;
  const [H, S, L] = rgbToHsl(r, g, b);
  const maxL = honey ? 0.44 : 0.5;
  const brown =
    H >= 3 &&
    H <= 40 &&
    S >= 0.14 &&
    L >= 0.04 &&
    L <= maxL &&
    r >= g - 4 &&
    g >= b - 14;
  const dark = L <= 0.2 && r + 4 >= g && a > 30;
  return brown || dark;
}

function build(data, w, h, maxY, honey, extraSeeds) {
  const cand = new Uint8Array(w * h);
  const bridge = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4,
        r = data[i],
        g = data[i + 1],
        b = data[i + 2],
        a = data[i + 3];
      if (isFlower(r, g, b)) bridge[y * w + x] = 1;
      if (hairCandidate(r, g, b, a, honey)) cand[y * w + x] = 1;
    }
  const mask = new Uint8Array(w * h);
  const seen = new Uint8Array(w * h);
  const qx = [],
    qy = [];
  const seed = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const idx = y * w + x;
    if (seen[idx]) return;
    if (cand[idx] || bridge[idx]) {
      seen[idx] = 1;
      if (cand[idx]) mask[idx] = 1;
      qx.push(x);
      qy.push(y);
    }
  };
  for (let y = 0; y < Math.round(h * 0.28); y++)
    for (let x = 0; x < w; x++) if (cand[y * w + x]) seed(x, y);
  for (const [x, y] of extraSeeds) seed(x, y);
  while (qx.length) {
    const x = qx.pop(),
      y = qy.pop();
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = x + dx,
          ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || ny > maxY) continue;
        const idx = ny * w + nx;
        if (seen[idx]) continue;
        if (!cand[idx] && !bridge[idx]) continue;
        seen[idx] = 1;
        if (cand[idx]) mask[idx] = 1;
        qx.push(nx);
        qy.push(ny);
      }
  }
  for (let pass = 0; pass < 3; pass++) {
    const extra = [];
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        if (y > maxY + 4) continue;
        const idx = y * w + x;
        if (mask[idx]) continue;
        let near = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++)
            if (mask[(y + dy) * w + x + dx]) near++;
        if (near < 1) continue;
        const i = idx * 4,
          r = data[i],
          g = data[i + 1],
          b = data[i + 2],
          a = data[i + 3];
        if (a < 10 || isSkin(r, g, b) || isFlower(r, g, b) || isCollar(r, g, b))
          continue;
        if (honey && isHoneyDress(r, g, b)) continue;
        const [H, S, L] = rgbToHsl(r, g, b);
        const fringeL = honey ? 0.48 : 0.58;
        if (
          (H >= 3 && H <= 42 && r >= g - 8 && L < fringeL && S > 0.1) ||
          (L < 0.3 && a > 20) ||
          (a < 220 && L < fringeL && r > g)
        )
          extra.push(idx);
      }
    for (const idx of extra) mask[idx] = 1;
  }
  if (honey) {
    for (let i = 0; i < mask.length; i++) {
      if (!mask[i]) continue;
      const p = i * 4;
      if (isHoneyDress(data[p], data[p + 1], data[p + 2])) mask[i] = 0;
    }
  }
  return mask;
}

function punch(mask, w, h, eyes, r) {
  for (const [cx, cy] of eyes) {
    for (let y = cy - r - 4; y <= cy + r + 4; y++)
      for (let x = cx - r - 4; x <= cx + r + 4; x++) {
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        if ((x - cx) ** 2 + (y - cy) ** 2 <= (r + 3) ** 2) mask[y * w + x] = 0;
      }
  }
}

const eyesBody = {
  buns: [
    [149, 143],
    [214, 141],
  ],
  braid: [
    [146, 134],
    [211, 133],
  ],
  waves: [
    [148, 132],
    [212, 132],
  ],
};
const maxYBody = { buns: 260, braid: 390, waves: 330 };
const braidSeeds = {
  peach: [
    [112, 250],
    [110, 310],
  ],
  mint: [
    [112, 250],
    [110, 310],
  ],
  lilac: [
    [118, 250],
    [112, 310],
  ],
  honey: [
    [116, 250],
    [112, 310],
  ],
};

const jobs = [];
for (const hair of ["buns", "braid", "waves"]) {
  for (const outfit of ["peach", "mint", "lilac", "honey"]) {
    jobs.push({
      src: `emi-${hair}-${outfit}`,
      name: `mask-emi-${hair}-${outfit}`,
      maxY: maxYBody[hair],
      eyes: eyesBody[hair],
      eyeR: 16,
      honey: outfit === "honey",
      seeds: hair === "braid" ? braidSeeds[outfit] : [],
    });
  }
}
jobs.push(
  {
    src: "hair-buns",
    name: "mask-hair-buns",
    maxY: 210,
    eyes: [
      [104, 114],
      [158, 114],
    ],
    eyeR: 12,
    honey: false,
    seeds: [],
  },
  {
    src: "hair-braid",
    name: "mask-hair-braid",
    maxY: 250,
    eyes: [
      [102, 110],
      [158, 110],
    ],
    eyeR: 12,
    honey: false,
    seeds: [
      [70, 180],
      [78, 210],
    ],
  },
  {
    src: "hair-waves",
    name: "mask-hair-waves",
    maxY: 252,
    eyes: [
      [104, 110],
      [156, 110],
    ],
    eyeR: 12,
    honey: false,
    seeds: [
      [48, 190],
      [200, 190],
    ],
  },
);

for (const job of jobs) {
  const img = await loadImage(resolve(root, `public/art/${job.src}.webp`));
  const canvas = createCanvas(img.width, img.height);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const image = ctx.getImageData(0, 0, img.width, img.height);
  const mask = build(
    image.data,
    img.width,
    img.height,
    job.maxY,
    job.honey,
    job.seeds,
  );
  punch(mask, img.width, img.height, job.eyes, job.eyeR);
  const out = ctx.createImageData(img.width, img.height);
  for (let i = 0; i < mask.length; i++) {
    const v = mask[i] ? 255 : 0;
    out.data[i * 4] = v;
    out.data[i * 4 + 1] = v;
    out.data[i * 4 + 2] = v;
    out.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(out, 0, 0);
  const file = resolve(outDir, `${job.name}.webp`);
  writeFileSync(file, canvas.toBuffer("image/webp"));
  console.log(job.name, mask.reduce((sum, bit) => sum + bit, 0));
}
