import { strict as assert } from 'node:assert';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { cardArt, opponentArt } from '../src/dreambound/art.ts';
import { DREAM_CARDS, EXPANSION, NIGHT_CARDS, TOKEN_CARDS } from '../src/dreambound/catalog.ts';
import { CARDS, OPPONENT_IDS, type CardId } from '../src/dreambound/engine.ts';

const P42_NEW_ART_IDS = [
  // 8 new spells
  'lodek', 'banka', 'most', 'zyczko', 'kakao', 'wicher', 'latarnia', 'kolysanka',
  // 10 new creatures
  'chomik', 'biedronka', 'balwanek', 'plaszczka', 'feniks', 'zolwik', 'jelonek', 'sowka', 'myszka', 'lisek',
  // 1 evolution form
  'biedronka-gold',
  // 3 tokens
  'mini-apple', 'kropelka', 'odbicie',
] as const;

function webpDimensions(buf: Buffer): [number, number] {
  assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF', 'WebP RIFF header');
  assert.equal(buf.subarray(8, 12).toString('ascii'), 'WEBP', 'WebP signature');
  const chunk = buf.subarray(12, 16).toString('ascii');
  if (chunk === 'VP8X') {
    const w = 1 + buf.readUIntLE(24, 3);
    const h = 1 + buf.readUIntLE(27, 3);
    return [w, h];
  }
  if (chunk === 'VP8 ') {
    // Lossy VP8 bitstream frame tag starts at byte 20, signature 0x9d 0x01 0x2a at byte 23.
    assert.equal(buf[23], 0x9d, 'VP8 keyframe signature byte 0');
    assert.equal(buf[24], 0x01, 'VP8 keyframe signature byte 1');
    assert.equal(buf[25], 0x2a, 'VP8 keyframe signature byte 2');
    const w = buf.readUInt16LE(26) & 0x3fff;
    const h = buf.readUInt16LE(28) & 0x3fff;
    return [w, h];
  }
  if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    const w = (bits & 0x3fff) + 1;
    const h = ((bits >> 14) & 0x3fff) + 1;
    return [w, h];
  }
  throw new Error(`Unsupported WebP chunk: ${chunk}`);
}

test('all cards and opponents use their intended art at both base paths', () => {
  const standalone = [...Object.keys(NIGHT_CARDS), ...Object.keys(EXPANSION), ...Object.keys(DREAM_CARDS), 'mimi', 'cupcake', 'kitten', 'butterfly'];
  const legacy = ['bee', 'chicken', 'rabbit', 'frog', 'dragon', 'panda', 'fox', 'bear', 'apple', 'snowflake', 'cake', 'mirror'];
  assert.equal(standalone.length, 84);
  assert.equal(Object.keys(CARDS).length, 96);
  assert.deepEqual(new Set(Object.keys(CARDS)), new Set([...legacy, ...standalone]));
  for (const base of ['/', '/emi-math/']) {
    for (const id of standalone) assert.equal(cardArt(id as CardId, base), `${base}dreambound/${id}.webp`);
    for (const id of [...Object.keys(TOKEN_CARDS), 'biedronka-gold'])
      assert.equal(cardArt(id, base), `${base}dreambound/${id}.webp`);
    for (const id of legacy) assert.equal(cardArt(id as CardId, base), null);
    for (const id of OPPONENT_IDS) assert.equal(opponentArt(id, base), `${base}dreambound/${id}-portrait.webp`);
  }
});

test('all 22 P4.2 card illustrations exist at 512x512 WebP under 60 KB each and < 1 MB total', () => {
  assert.equal(P42_NEW_ART_IDS.length, 22);
  let totalBytes = 0;
  for (const id of P42_NEW_ART_IDS) {
    const file = resolve('public/dreambound', `${id}.webp`);
    const size = statSync(file).size;
    assert.ok(size > 0, `${id}.webp should be non-empty`);
    assert.ok(size < 60 * 1024, `${id}.webp is ${(size / 1024).toFixed(1)} KB (limit 60 KB)`);
    const [w, h] = webpDimensions(readFileSync(file));
    assert.deepEqual([w, h], [512, 512], `${id}.webp should be 512x512`);
    totalBytes += size;
  }
  assert.ok(totalBytes < 1024 * 1024, `Total P4.2 art is ${(totalBytes / 1024).toFixed(1)} KB (limit 1024 KB)`);
});
