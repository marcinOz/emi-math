import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { cardArt, opponentArt } from '../src/dreambound/art.ts';
import { EXPANSION, NIGHT_CARDS } from '../src/dreambound/catalog.ts';
import { CARDS, OPPONENT_IDS, type CardId } from '../src/dreambound/engine.ts';

test('all cards and opponents use their intended art at both base paths', () => {
  const standalone = [...Object.keys(NIGHT_CARDS), ...Object.keys(EXPANSION), 'mimi', 'cupcake', 'kitten', 'butterfly'];
  const legacy = ['bee', 'chicken', 'rabbit', 'frog', 'dragon', 'panda', 'fox', 'bear', 'apple', 'snowflake', 'cake', 'mirror'];
  assert.equal(standalone.length, 66);
  assert.deepEqual(new Set(Object.keys(CARDS)), new Set([...legacy, ...standalone]));
  for (const base of ['/', '/emi-math/']) {
    for (const id of standalone) assert.equal(cardArt(id as CardId, base), `${base}dreambound/${id}.webp`);
    for (const id of legacy) assert.equal(cardArt(id as CardId, base), null);
    for (const id of OPPONENT_IDS) assert.equal(opponentArt(id, base), `${base}dreambound/${id}-portrait.webp`);
  }
});
