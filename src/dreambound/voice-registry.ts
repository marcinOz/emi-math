import { CARDS, EXTRA_CARDS, type CardId, type ExtraCardId } from "./engine.ts";
/** All card recordings are bundled with the offline game. */
export const hasCardVoice = (id: CardId | ExtraCardId | string): boolean =>
  Object.hasOwn(CARDS, id) || Object.hasOwn(EXTRA_CARDS, id);
