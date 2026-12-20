import type { Prompt } from "./missions";

export const creatorLines = {
  intro: {
    caption:
      "Wybierz fryzurę, kolor włosów, kolor oczu, kolor stroju i przyjaciela.",
    recording: "atelier.mp3",
  },
  hair: { caption: "Wybierz fryzurę.", recording: "hair.mp3" },
  hairColor: { caption: "Wybierz kolor włosów.", recording: "haircolor.mp3" },
  eyeColor: { caption: "Wybierz kolor oczu.", recording: "eyecolor.mp3" },
  outfit: { caption: "Wybierz kolor stroju.", recording: "outfit.mp3" },
  friend: { caption: "Wybierz przyjaciela.", recording: "friend.mp3" },
} as const satisfies Record<string, Prompt>;

export const islandIntro = {
  caption:
    "Jesteś na Festiwalu na Wyspach Pary. Festiwal się szykuje i budzi. Pomagaj na wyspach, najpierw w Kuchni Obłoczków. Tak obudzisz festiwal i zbierzesz pamiątki.",
  recording: "island.mp3",
} as const satisfies Prompt;

export const islandAwake = {
  caption:
    "Festiwal budzi się, bo pomogłaś. Możesz znowu pomóc w Kuchni Obłoczków i założyć pamiątki.",
  recording: "awake.mp3",
} as const satisfies Prompt;

export const kitchenIntro = {
  caption:
    "Tu jest Kuchnia Obłoczków. Pomóż kucharzowi, czerwonej pandzie, przygotować i spakować ciepłe bao dla gości festiwalu. Każdy czeka na swoje zamówienie! Ukończ trzy różne zamówienia, a dostaniesz pamiątki kucharza.",
  recording: "kitchenland.mp3",
} as const satisfies Prompt;

export const predictChoices = {
  caption: "Wybierz liczbę albo nie wiem.",
  recording: "predictchoices.mp3",
} as const satisfies Prompt;

export const kitchenPick = {
  caption:
    "Wybierz zabawę. Możesz pakować zamówienia albo układać piętra parowara.",
  recording: "kitchenpick.mp3",
} as const satisfies Prompt;

export const steamerIntro = {
  caption:
    "Tu układamy piętrowe parowary. Pełne piętro mieści dziesięć bao.",
  recording: "steamerintro.mp3",
} as const satisfies Prompt;

export const titleWelcome = {
  caption:
    "Witaj na Festiwalu na Wyspach Pary. Możesz kontynuować przygodę albo otworzyć zapisy gry.",
  recording: "island.mp3",
} as const satisfies Prompt;

export const titleNewAdventure = {
  caption: "Festiwal na Wyspach Pary czeka. Zacznij nową przygodę.",
  recording: "island.mp3",
} as const satisfies Prompt;

export function islandLine(awake: boolean): Prompt {
  return awake ? islandAwake : islandIntro;
}

export function titleLine(hasSave: boolean): Prompt {
  return hasSave ? titleWelcome : titleNewAdventure;
}
