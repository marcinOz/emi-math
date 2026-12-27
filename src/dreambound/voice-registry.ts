import { CARDS, type CardId } from "./engine.ts";
/** All card recordings are bundled with the offline game. */
export const hasCardVoice = (id: CardId): boolean => Object.hasOwn(CARDS, id);
