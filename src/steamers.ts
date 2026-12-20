import type { Flavor, Prompt } from "./missions.ts";

export const TIER = 10;
export const BASKET_SLOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export type BasketSlot = (typeof BASKET_SLOTS)[number];

export type SteamerId = "16" | "12" | "20";
export type SteamerTotal = 12 | 16 | 20;
export type SteamerCue =
  | "ticket"
  | "predict"
  | "pack"
  | "place"
  | "full"
  | "seal"
  | "packed"
  | "unpack"
  | "same"
  | "choice"
  | "end"
  | "back"
  | "stay"
  | "help"
  | "demo"
  | "empty"
  | "space"
  | "done";

export type SteamerMission = Readonly<{
  id: SteamerId;
  total: SteamerTotal;
  flavor: Flavor;
  flavorName: string;
  guest: string;
  prompts: Readonly<Record<SteamerCue, Prompt>>;
}>;

export function steamerTens(total: SteamerTotal): number {
  return Math.floor(total / TIER);
}

export function steamerOnes(total: SteamerTotal): number {
  return total % TIER;
}

export function steamerGuesses(mission: SteamerMission): readonly number[] {
  const tens = steamerTens(mission.total);
  if (mission.id === "16") return [tens, tens + 1, tens + 2];
  if (mission.id === "12") return [Math.max(0, tens - 1), tens, tens + 1];
  return [Math.max(0, tens - 2), tens - 1, tens];
}

const shared = {
  predict: {
    caption: "Ile pełnych pięter ułożysz?",
    recording: "steamerpredict.mp3",
  },
  pack: {
    caption: "Włóż dziesięć bao do koszyka.",
    recording: "steamerpack.mp3",
  },
  place: {
    caption: "Połóż bao w wolnym miejscu.",
    recording: "steamerplace.mp3",
  },
  full: {
    caption: "Koszyk jest pełny! Zamknij piętro parowara.",
    recording: "steamerfull.mp3",
  },
  seal: {
    caption: "Piętro zamknięte! Dziesięć bao to jedna dziesiątka.",
    recording: "steamerseal.mp3",
  },
  unpack: {
    caption: "Stuknij piętro, żeby rozpakować. Sprawdź, czy bao jest tyle samo.",
    recording: "steamerunpack.mp3",
  },
  choice: {
    caption: "Chcesz ułożyć kolejne parowary, jeszcze raz, czy wrócić?",
    recording: "steamerchoice.mp3",
  },
  end: {
    caption: "Dziękuję, że ułożyłaś piętra parowara!",
    recording: "steamerend.mp3",
  },
  back: {
    caption: "Zaczynamy od nowa? Możesz też wrócić do układania.",
    recording: "steamerback.mp3",
  },
  stay: { caption: "Dobrze, układamy dalej.", recording: "steamerstay.mp3" },
  help: { caption: "Weź luźne bao.", recording: "steamerhelp.mp3" },
  demo: {
    caption: "Patrz, kładę jedno bao. Teraz spróbuj Ty.",
    recording: "steamerdemo.mp3",
  },
  empty: {
    caption: "Najpierw weź luźne bao.",
    recording: "steamerempty.mp3",
  },
  space: {
    caption: "W koszyku jest jeszcze miejsce.",
    recording: "steamerspace.mp3",
  },
  done: {
    caption: "Piętra gotowe!",
    recording: "steamerdone.mp3",
  },
} as const satisfies Partial<Record<SteamerCue, Prompt>>;

export const sixteenBao = {
  id: "16",
  total: 16,
  flavor: "mango",
  flavorName: "Bao z mango",
  guest: "Ułóż szesnaście bao w piętrowy parowar!",
  prompts: {
    ...shared,
    ticket: {
      caption:
        "Na blacie jest szesnaście bao. Ułóż pełne piętra po dziesięć i zostaw resztę luźno.",
      recording: "ticket16.mp3",
    },
    packed: {
      caption: "Jedno pełne piętro i sześć luźnych bao.",
      recording: "packed16.mp3",
    },
    same: {
      caption: "Nadal jest szesnaście bao! Liczba się nie zmieniła.",
      recording: "same16.mp3",
    },
  },
} as const satisfies SteamerMission;

export const twelveBao = {
  id: "12",
  total: 12,
  flavor: "berry",
  flavorName: "Bao z jagodami",
  guest: "Ułóż dwanaście bao w piętrowy parowar!",
  prompts: {
    ...shared,
    ticket: {
      caption:
        "Na blacie jest dwanaście bao. Ułóż pełne piętro po dziesięć i zostaw resztę luźno.",
      recording: "ticket12.mp3",
    },
    packed: {
      caption: "Jedno pełne piętro i dwa luźne bao.",
      recording: "packed12.mp3",
    },
    same: {
      caption: "Nadal jest dwanaście bao! Liczba się nie zmieniła.",
      recording: "same12.mp3",
    },
  },
} as const satisfies SteamerMission;

export const twentyBao = {
  id: "20",
  total: 20,
  flavor: "matcha",
  flavorName: "Bao z matchą",
  guest: "Ułóż dwadzieścia bao w dwa pełne piętra!",
  prompts: {
    ...shared,
    ticket: {
      caption:
        "Na blacie jest dwadzieścia bao. Ułóż pełne piętra po dziesięć.",
      recording: "ticket20.mp3",
    },
    packed: {
      caption: "Dwa pełne piętra i zero luźnych bao.",
      recording: "packed20.mp3",
    },
    same: {
      caption: "Nadal jest dwadzieścia bao! Liczba się nie zmieniła.",
      recording: "same20.mp3",
    },
  },
} as const satisfies SteamerMission;

export const steamerMissions = [sixteenBao, twelveBao, twentyBao] as const;

export function steamerById(id: string | null): SteamerMission {
  return steamerMissions.find((mission) => mission.id === id) ?? sixteenBao;
}

export function nextSteamer(mission: SteamerMission): SteamerMission {
  const index = steamerMissions.findIndex((item) => item.id === mission.id);
  return steamerMissions[(index + 1) % steamerMissions.length] ?? sixteenBao;
}
