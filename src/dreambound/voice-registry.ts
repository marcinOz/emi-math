import { EXPANSION } from "./catalog.ts";
import type { CardId } from "./engine.ts";
/** These cards have written descriptions; recordings are not bundled yet. */
export const UNVOICED_CARDS: readonly CardId[] = [
  "mimi",
  "cupcake",
  "kitten",
  "butterfly",
  ...(Object.keys(EXPANSION) as (keyof typeof EXPANSION)[]),
];
export const hasCardVoice = (id: CardId): boolean =>
  !UNVOICED_CARDS.includes(id);
