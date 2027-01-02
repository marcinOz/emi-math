// Usage:
//   node tools/dreambound/pack-art.mjs [--src <dir>] [--out <dir>] [--prefix dreambound-] [--ids a,b] [--size 512] [--quality 85] [--max-kb 60] [--sheet <path>]
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createCanvas, loadImage } from '@napi-rs/canvas';

export const NEW_CARD_ART_IDS = [
  // 8 new spells
  'lodek',
  'banka',
  'most',
  'zyczko',
  'kakao',
  'wicher',
  'latarnia',
  'kolysanka',
  // 10 new creatures
  'chomik',
  'biedronka',
  'balwanek',
  'plaszczka',
  'feniks',
  'zolwik',
  'jelonek',
  'sowka',
  'myszka',
  'lisek',
  // 1 evolution form
  'biedronka-gold',
  // 3 tokens
  'mini-apple',
  'kropelka',
  'odbicie',
];

function parseArgs(argv) {
  const opts = {
    src: '/opt/cursor/artifacts/assets',
    out: 'public/dreambound',
    prefix: 'dreambound-',
    ids: NEW_CARD_ART_IDS,
    size: 512,
    quality: 85,
    maxKb: 60,
    sheet: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === '--src' && next) { opts.src = next; i++; }
    else if (arg === '--out' && next) { opts.out = next; i++; }
    else if (arg === '--prefix' && next !== undefined) { opts.prefix = next; i++; }
    else if (arg === '--ids' && next) { opts.ids = next.split(',').map(s => s.trim()).filter(Boolean); i++; }
    else if (arg === '--size' && next) { opts.size = Number(next); i++; }
    else if (arg === '--quality' && next) { opts.quality = Number(next); i++; }
    else if (arg === '--max-kb' && next) { opts.maxKb = Number(next); i++; }
    else if (arg === '--sheet' && next) { opts.sheet = next; i++; }
    else throw new Error(`Unknown or incomplete argument: ${arg}`);
  }
  return opts;
}

function findSource(srcDir, prefix, id) {
  for (const ext of ['.png', '.jpg', '.jpeg', '.webp']) {
    const candidate = join(srcDir, `${prefix}${id}${ext}`);
    if (existsSync(candidate)) return candidate;
  }
  if (prefix) {
    for (const ext of ['.png', '.jpg', '.jpeg', '.webp']) {
      const candidate = join(srcDir, `${id}${ext}`);
      if (existsSync(candidate)) return candidate;
    }
  }
  return null;
}

async function packOne(inputPath, outPath, size, quality, maxBytes) {
  const img = await loadImage(inputPath);
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  // Centered square cover crop so aspect ratios slightly off 1:1 never distort.
  const side = Math.min(img.width, img.height);
  const sx = Math.floor((img.width - side) / 2);
  const sy = Math.floor((img.height - side) / 2);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
  const buffer = await canvas.encode('webp', quality);
  if (buffer.length > maxBytes) {
    throw new Error(`${outPath} is ${(buffer.length / 1024).toFixed(1)} KB at q=${quality} (limit ${maxBytes / 1024} KB)`);
  }
  writeFileSync(outPath, buffer);
  return { bytes: buffer.length, image: img, srcSize: `${img.width}x${img.height}` };
}

async function writeContactSheet(outDir, ids, sheetPath) {
  const cols = 6;
  const rows = Math.ceil(ids.length / cols);
  const tile = 256;
  const labelH = 34;
  const pad = 16;
  const width = pad + cols * (tile + pad);
  const height = pad + 44 + rows * (tile + labelH + pad);
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#12152b';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#f6dfb2';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`Dreambound P4.2 — ${ids.length} new card illustrations (512x512 WebP)`, pad, 34);

  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = pad + col * (tile + pad);
    const y = pad + 44 + row * (tile + labelH + pad);
    const file = join(outDir, `${id}.webp`);
    const img = await loadImage(file);
    const kb = (statSync(file).size / 1024).toFixed(1);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, tile, tile, 14);
    ctx.clip();
    ctx.drawImage(img, x, y, tile, tile);
    ctx.restore();
    ctx.strokeStyle = 'rgba(246, 223, 178, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, tile, tile, 14);
    ctx.stroke();
    ctx.fillStyle = '#eef1ff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(id, x + 6, y + tile + 21);
    ctx.fillStyle = '#a8b8e0';
    ctx.font = '14px sans-serif';
    ctx.fillText(`${kb} KB`, x + tile - 62, y + tile + 21);
  }
  const png = await canvas.encode('png');
  writeFileSync(sheetPath, png);
  return { width, height, bytes: png.length };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const outDir = resolve(opts.out);
  const srcDir = resolve(opts.src);
  mkdirSync(outDir, { recursive: true });
  const maxBytes = opts.maxKb * 1024;
  let totalBytes = 0;

  for (const id of opts.ids) {
    const inputPath = findSource(srcDir, opts.prefix, id);
    if (!inputPath) throw new Error(`Missing source image for "${id}" in ${srcDir}`);
    const outPath = join(outDir, `${id}.webp`);
    const { bytes, srcSize } = await packOne(inputPath, outPath, opts.size, opts.quality, maxBytes);
    totalBytes += bytes;
    console.log(`packed ${id}.webp  ${srcSize} -> ${opts.size}x${opts.size}  ${(bytes / 1024).toFixed(1)} KB (q=${opts.quality})`);
  }

  console.log(`Total: ${opts.ids.length} files, ${(totalBytes / 1024).toFixed(1)} KB (${(totalBytes / (1024 * 1024)).toFixed(2)} MB)`);
  if (opts.sheet) {
    const sheetPath = resolve(opts.sheet);
    const info = await writeContactSheet(outDir, opts.ids, sheetPath);
    console.log(`Contact sheet: ${sheetPath} (${info.width}x${info.height}, ${(info.bytes / 1024).toFixed(1)} KB)`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(err => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
