// The physical ten-frame and tray are shared by all delivery missions.
export const BASKET = 10;
export const SLOTS = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14,
] as const;
export type Slot = (typeof SLOTS)[number];
export type Counts = Readonly<{ basket: number; tray: number; total: number }>;

export type Cue =
  | "ask"
  | "pick"
  | "place"
  | "space"
  | "where"
  | "try"
  | "check"
  | "found"
  | "show"
  | "done"
  | "close"
  | "back";
export type Prompt = Readonly<{ caption: string; recording: `${string}.mp3` }>;
export type Mission = Readonly<{
  initial: 5 | 6 | 7 | 8 | 9;
  delivery: 1 | 2 | 3 | 4 | 5;
  ready: (counts: Counts) => boolean;
  prompts: Readonly<Record<Cue, Prompt>>;
}>;

export const fillBasket: Mission["ready"] = ({ basket }) => basket === BASKET;
export const eightPlusFive = {
  initial: 8,
  delivery: 5,
  ready: fillBasket,
  prompts: {
    ask: { caption: "Czy wszystkie bao się zmieszczą?", recording: "ask.mp3" },
    pick: {
      caption: "Dotknij bułki z listkiem. Teraz wybierz miejsce w koszyku.",
      recording: "pick.mp3",
    },
    place: { caption: "Teraz wybierz wolne miejsce.", recording: "place.mp3" },
    space: { caption: "Tu jest jeszcze miejsce.", recording: "space.mp3" },
    where: { caption: "Gdzie są wolne miejsca?", recording: "where.mp3" },
    try: {
      caption: "Spróbuj przenieść jedną bułkę z listkiem.",
      recording: "try.mp3",
    },
    check: {
      caption: "Koszyk jest pełny! Sprawdźmy, co się zmieniło.",
      recording: "check.mp3",
    },
    found: {
      caption: "Pokaż, gdzie teraz jest ta piątka.",
      recording: "found.mp3",
    },
    show: {
      caption: "Pokaż, gdzie teraz jest ta piątka.",
      recording: "show.mp3",
    },
    done: { caption: "5 = 2 + 3. To wciąż pięć!", recording: "done.mp3" },
    close: {
      caption: "Gotowe! Teraz możesz otworzyć koszyk.",
      recording: "close.mp3",
    },
    back: { caption: "Jeszcze raz?", recording: "back.mp3" },
  },
} as const satisfies Mission;
