import { EXPANSION, NIGHT_CARDS } from './catalog.ts';
import type { CardId, OpponentId } from './engine.ts';

// Standalone card illustrations override the expansion's original SVGs.
const EXTRA_CARDS: readonly CardId[] = ['mimi', 'cupcake', 'kitten', 'butterfly'];
/** Tokens that can appear on the live board before P5.1 registers them in CARDS. */
const TOKEN_ART = new Set(['odbicie', 'kropelka', 'mini-apple', 'zyczko']);
export function cardArt(id: string, base: string): string | null {
  if (
    Object.hasOwn(NIGHT_CARDS, id) ||
    Object.hasOwn(EXPANSION, id) ||
    EXTRA_CARDS.includes(id as CardId) ||
    TOKEN_ART.has(id)
  )
    return `${base}dreambound/${id}.webp`;
  return null;
}
export function opponentArt(id: OpponentId, base: string): string {
  return `${base}dreambound/${id}-portrait.webp`;
}

// The spell atlas rows are 558 and 696 pixels tall, respectively.
export function spellAtlasSize(index: number): string {
  return `200% ${1254 / (index < 2 ? 558 : 696) * 100}%`;
}
