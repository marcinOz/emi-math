import { NIGHT_CARDS, type NightId } from "./catalog.ts";

export const nightLines = Object.fromEntries(
  Object.entries(NIGHT_CARDS).map(([id, card]) => [
    id,
    `${card.name}. Koszt many, ${card.cost}. ${"power" in card ? "Moc, " + card.power + "." : "Zaklęcie."} ${card.effect.replaceAll("+", "plus ")}`,
  ]),
) as Record<NightId, string>;

export const nightCues = {
  "intent-blocked": "Plan udaremniony! Rywal musi zmienić ruch.",
  "intent-play": "Rywal planuje zagrać kartę.",
  "intent-move": "Rywal planuje skok.",
  "intent-0": "Cel to Księżyc.",
  "intent-1": "Cel to Gwiazda.",
  "intent-2": "Cel to Słońce.",
  "night-win": "Wygrywasz pojedynek! Twoja latarnia świeci.",
  "night-loss": "Tym razem wygrywa rywal. Możesz spróbować innego planu.",
  "night-shared": "Remis! Wspólne zwycięstwo!",
  "night-light": "W świetle każde stworzenie daje dodatkowy punkt mocy.",
  "night-spark": "Czeka tu twoja iskra.",
};
