import { DREAM_CARDS, EXPANSION, NIGHT_CARDS, TOKEN_CARDS } from './catalog.ts';
import type { CardId, OpponentId } from './engine.ts';

// Standalone card illustrations override the expansion's original SVGs.
const EXTRA_CARDS: readonly CardId[] = ['mimi', 'cupcake', 'kitten', 'butterfly'];
const EVOLUTION_ART = new Set(['biedronka-gold']);
export function cardArt(id: string, base: string): string | null {
  if (
    Object.hasOwn(NIGHT_CARDS, id) ||
    Object.hasOwn(EXPANSION, id) ||
    Object.hasOwn(DREAM_CARDS, id) ||
    Object.hasOwn(TOKEN_CARDS, id) ||
    EXTRA_CARDS.includes(id as CardId) ||
    EVOLUTION_ART.has(id)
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
