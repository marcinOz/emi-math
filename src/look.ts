import type {
  Character,
  Companion,
  EyeColor,
  Hair,
  HairColor,
  Keepsake,
  Outfit,
} from "./festival";

const art = (name: string) => `${import.meta.env.BASE_URL}art/${name}.webp`;

function img(name: string, className: string, extra = "") {
  return `<img class="${className}" src="${art(name)}" alt="" draggable="false"${extra} />`;
}

export function companionArt(kind: Companion) {
  return img(`pal-${kind}`, "pal-art");
}

const wearOrder = ["apron", "pin", "hat", "steamer"] as const

export function characterArt(
  look: Character,
  wearing: readonly Keepsake[] = [],
) {
  const layers = wearOrder
    .filter((item) => wearing.includes(item))
    .map((item) => img(`keep-${item}`, `wear wear-${item}`))
    .join("");
  return `<span class="emi-figure" data-hair="${look.hair}">${img(
    `emi-${look.hair}-${look.outfit}`,
    "emi-art",
    ` data-look="body" data-hair="${look.hair}" data-outfit="${look.outfit}" data-src="${art(`emi-${look.hair}-${look.outfit}`)}"`,
  )}${layers}</span>`;
}

export function hairChoiceArt(hair: Hair) {
  return img(
    `hair-${hair}`,
    "choice-img",
    ` data-look="preview" data-hair="${hair}" data-src="${art(`hair-${hair}`)}"`,
  );
}

export function outfitChoiceArt(outfit: Outfit) {
  return img(`outfit-${outfit}`, "choice-img");
}

export function keepsakeArt(kind: Keepsake) {
  return img(`keep-${kind}`, "keep-img");
}

type Point = readonly [number, number];

const bodyEyes: Record<Hair, readonly Point[]> = {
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
const previewEyes: Record<Hair, readonly Point[]> = {
  buns: [
    [104, 114],
    [158, 114],
  ],
  braid: [
    [102, 110],
    [158, 110],
  ],
  waves: [
    [104, 110],
    [156, 110],
  ],
};

const hairPaint: Record<
  Exclude<HairColor, "chestnut">,
  { h: number; s: number; lScale: number; lAdd: number }
> = {
  blonde: { h: 43, s: 0.5, lScale: 1.42, lAdd: 0.11 },
  auburn: { h: 12, s: 0.7, lScale: 1.02, lAdd: 0.02 },
  espresso: { h: 24, s: 0.32, lScale: 0.5, lAdd: 0 },
};

const eyePaint: Record<Exclude<EyeColor, "brown">, { h: number; s: number }> = {
  blue: { h: 206, s: 0.62 },
  green: { h: 132, s: 0.55 },
  hazel: { h: 34, s: 0.62 },
};

const imageCache = new Map<string, Promise<HTMLImageElement>>();
const tintCache = new Map<string, Promise<string>>();
let tintSerial = 0;

function loadBitmap(src: string) {
  const cached = imageCache.get(src);
  if (cached) return cached;
  const pending = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(src));
    image.src = src;
  });
  imageCache.set(src, pending);
  return pending;
}

function rgbToHsl(r: number, g: number, b: number) {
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
  return [h * 360, s, l] as const;
}

function hslToRgb(h: number, s: number, l: number) {
  h = (((h % 360) + 360) % 360) / 360;
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v] as const;
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue = (t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [
    Math.round(hue(h + 1 / 3) * 255),
    Math.round(hue(h) * 255),
    Math.round(hue(h - 1 / 3) * 255),
  ] as const;
}

function isSkin(r: number, g: number, b: number) {
  const [H, S, L] = rgbToHsl(r, g, b);
  return H >= 6 && H <= 44 && S >= 0.2 && L >= 0.5 && r > 160 && g > 100;
}

function isIris(r: number, g: number, b: number) {
  const [H, S, L] = rgbToHsl(r, g, b);
  return (
    H >= 8 &&
    H <= 38 &&
    S >= 0.28 &&
    L >= 0.12 &&
    L <= 0.48 &&
    r > g &&
    g >= b - 8 &&
    r < 190
  );
}

async function paintLook(
  src: string,
  maskSrc: string,
  look: Character,
  kind: "body" | "preview",
) {
  if (look.hairColor === "chestnut" && look.eyeColor === "brown") return src;
  const key = `${src}|${look.hairColor}|${look.eyeColor}`;
  const cached = tintCache.get(key);
  if (cached) return cached;
  const pending = (async () => {
    const [sprite, maskImage] = await Promise.all([
      loadBitmap(src),
      loadBitmap(maskSrc),
    ]);
    const canvas = document.createElement("canvas");
    canvas.width = sprite.naturalWidth;
    canvas.height = sprite.naturalHeight;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return src;
    ctx.drawImage(sprite, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    ctx.drawImage(maskImage, 0, 0, canvas.width, canvas.height);
    const mask = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const data = pixels.data;
    if (look.hairColor !== "chestnut") {
      const pal = hairPaint[look.hairColor];
      for (let i = 0; i < canvas.width * canvas.height; i++) {
        if ((mask[i * 4] ?? 0) < 128) continue;
        const p = i * 4;
        const r = data[p] ?? 0,
          g = data[p + 1] ?? 0,
          b = data[p + 2] ?? 0,
          a = data[p + 3] ?? 0;
        if (a < 8 || isSkin(r, g, b)) continue;
        const [, S, L] = rgbToHsl(r, g, b);
        const nL = Math.max(0.04, Math.min(0.92, L * pal.lScale + pal.lAdd));
        const nS = Math.max(0.12, Math.min(0.85, pal.s * (0.55 + S * 0.7)));
        const [nr, ng, nb] = hslToRgb(pal.h, nS, nL);
        data[p] = nr;
        data[p + 1] = ng;
        data[p + 2] = nb;
      }
    }
    if (look.eyeColor !== "brown") {
      const pal = eyePaint[look.eyeColor];
      const eyes = kind === "body" ? bodyEyes[look.hair] : previewEyes[look.hair];
      const radius = kind === "body" ? 13 : 9;
      for (const [cx, cy] of eyes) {
        for (let y = cy - radius; y <= cy + radius; y++)
          for (let x = cx - radius; x <= cx + radius; x++) {
            if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height)
              continue;
            if ((x - cx) ** 2 + (y - cy) ** 2 > radius * radius) continue;
            const p = (y * canvas.width + x) * 4;
            const r = data[p] ?? 0,
              g = data[p + 1] ?? 0,
              b = data[p + 2] ?? 0,
              a = data[p + 3] ?? 0;
            if (a < 20 || !isIris(r, g, b)) continue;
            const [, , L] = rgbToHsl(r, g, b);
            const nL = Math.max(0.16, Math.min(0.58, L * 1.05));
            const [nr, ng, nb] = hslToRgb(pal.h, pal.s, nL);
            data[p] = nr;
            data[p + 1] = ng;
            data[p + 2] = nb;
          }
      }
    }
    ctx.putImageData(pixels, 0, 0);
    return canvas.toDataURL("image/webp", 0.92);
  })();
  tintCache.set(key, pending);
  return pending;
}

export async function tintFigures(root: HTMLElement, look: Character) {
  const serial = String(++tintSerial);
  root.dataset["tint"] = serial;
  const images = [
    ...root.querySelectorAll<HTMLImageElement>(
      "img.emi-art[data-src], img.choice-img[data-src]",
    ),
  ];
  await Promise.all(
    images.map(async (image) => {
      const src = image.dataset["src"];
      const hair = image.dataset["hair"] as Hair | undefined;
      const kind = image.dataset["look"] === "preview" ? "preview" : "body";
      if (!src || !hair) return;
      const outfit = image.dataset["outfit"];
      const maskSrc =
        kind === "preview"
          ? art(`mask-hair-${hair}`)
          : art(`mask-emi-${hair}-${outfit ?? look.outfit}`);
      const painted = await paintLook(src, maskSrc, { ...look, hair }, kind);
      if (root.dataset["tint"] !== serial) return;
      image.src = painted;
    }),
  );
}
