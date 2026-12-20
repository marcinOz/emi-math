// The physical ten-frame and tray are shared by all delivery missions.
export const BASKET = 10;
export const TRAY = 6;
export const SLOTS = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
] as const;
export type Slot = (typeof SLOTS)[number];
export type Counts = Readonly<{ basket: number; tray: number; total: number }>;

export type Cue =
  | "ticket"
  | "predict"
  | "together"
  | "pick"
  | "place"
  | "remain"
  | "full"
  | "exact"
  | "space"
  | "where"
  | "try"
  | "wrong"
  | "empty"
  | "demo"
  | "check"
  | "found"
  | "seek"
  | "done"
  | "pack"
  | "ready"
  | "choice"
  | "end"
  | "back"
  | "stay";
export type Prompt = Readonly<{ caption: string; recording: `${string}.mp3` }>;
export type OrderId = "85" | "93" | "73" | "64" | "95" | "96";
export type Flavor = "mango" | "berry" | "matcha";
export type Mission = Readonly<{
  id: OrderId;
  initial: 5 | 6 | 7 | 8 | 9;
  delivery: 1 | 2 | 3 | 4 | 5 | 6;
  flavor: Flavor;
  flavorName: string;
  guest: string;
  ready: (counts: Counts) => boolean;
  prompts: Readonly<Record<Cue, Prompt>>;
}>;

export const fillBasket: Mission["ready"] = ({ basket }) => basket === BASKET;

export function orderTotal(mission: Mission): number {
  return mission.initial + mission.delivery;
}

export function traySlotOffset(
  trayIndex: number,
  delivery: number,
): { x: number; z: number } {
  if (delivery >= TRAY) {
    return {
      x: (trayIndex % 3) - 1,
      z: trayIndex < 3 ? -0.52 : 0.52,
    };
  }
  return {
    x: trayIndex < 3 ? trayIndex - 1 : trayIndex - 3.5,
    z: trayIndex < 3 ? -0.52 : 0.52,
  };
}

export function guessNumbers(mission: Mission): readonly number[] {
  const total = orderTotal(mission);
  const slot = kitchenOrders.findIndex((order) => order.id === mission.id);
  const window = ((slot % 3) + 3) % 3;
  if (window === 0) return [total, total + 1, total + 2];
  if (window === 1) return [total - 1, total, total + 1];
  return [Math.max(1, total - 2), total - 1, total];
}

export function guessSlot(mission: Mission): 0 | 1 | 2 {
  const total = orderTotal(mission);
  const index = guessNumbers(mission).indexOf(total);
  return (index === 0 || index === 1 || index === 2 ? index : 1) as 0 | 1 | 2;
}

const shared = {
  predict: {
    caption: "Ile bao będzie razem?",
    recording: "predict.mp3",
  },
  together: {
    caption: "Sprawdźmy razem! Weź bao z listkiem i połóż w wolnym miejscu.",
    recording: "together.mp3",
  },
  pick: { caption: "Weź bao z listkiem.", recording: "pick.mp3" },
  place: { caption: "Połóż je w wolnym miejscu.", recording: "place.mp3" },
  remain: {
    caption: "Zostało jeszcze jedno wolne miejsce!",
    recording: "remain.mp3",
  },
  space: { caption: "Tu jest jeszcze miejsce.", recording: "space.mp3" },
  where: { caption: "Gdzie są wolne miejsca?", recording: "where.mp3" },
  try: {
    caption: "Spróbuj przenieść jedno bao z listkiem.",
    recording: "try.mp3",
  },
  wrong: {
    caption: "Te już są w koszyku. Weź bao z listkiem.",
    recording: "wrong.mp3",
  },
  empty: {
    caption: "Najpierw weź bao z listkiem.",
    recording: "empty.mp3",
  },
  demo: {
    caption: "Patrz, kładę jedno bao. Teraz spróbuj Ty.",
    recording: "demo.mp3",
  },
  check: {
    caption: "Koszyk jest pełny! Sprawdźmy, co się zmieniło.",
    recording: "check.mp3",
  },
  seek: {
    caption: "Tak! Szukaj dalej bao z listkiem.",
    recording: "seek.mp3",
  },
  pack: { caption: "Możesz zapakować koszyk.", recording: "pack.mp3" },
  ready: { caption: "Zamówienie gotowe!", recording: "ready.mp3" },
  choice: {
    caption: "Chcesz nowe zamówienie, jeszcze raz, czy koniec?",
    recording: "choice.mp3",
  },
  end: {
    caption: "Dziękuję, że pomogłaś w kuchni!",
    recording: "end.mp3",
  },
  back: {
    caption: "Zaczynamy od nowa? Możesz też wrócić do pakowania.",
    recording: "back.mp3",
  },
  stay: { caption: "Dobrze, pakujemy dalej.", recording: "stay.mp3" },
  done: {
    caption: "Świetnie! Razem odkryliśmy poprawną odpowiedź!",
    recording: "doneunknown.mp3",
  },
} as const satisfies Partial<Record<Cue, Prompt>>;

export const doneHit = {
  caption: "Gratulacje! Podałaś poprawną odpowiedź!",
  recording: "donehit.mp3",
} as const satisfies Prompt;

export const doneMiss = {
  caption: "Prawie! Teraz już znamy wynik!",
  recording: "donemiss.mp3",
} as const satisfies Prompt;

export const doneUnknown = {
  caption: "Świetnie! Razem odkryliśmy poprawną odpowiedź!",
  recording: "doneunknown.mp3",
} as const satisfies Prompt;

export const eightPlusFive = {
  id: "85",
  initial: 8,
  delivery: 5,
  flavor: "mango",
  flavorName: "Bao z mango",
  guest: "Gość festiwalu marzy o bao z mango!",
  ready: fillBasket,
  prompts: {
    ...shared,
    ticket: {
      caption:
        "Pełny koszyk mieści 10 bao. W środku jest już 8 zwykłych bao. Na tacce czeka 5 bao z listkiem.",
      recording: "ticket85.mp3",
    },
    full: {
      caption: "Koszyk pełny! Zostały trzy bao na tacce.",
      recording: "full.mp3",
    },
    exact: {
      caption: "Koszyk pełny! Wszystkie się zmieściły!",
      recording: "exact.mp3",
    },
    found: {
      caption: "Pokaż, gdzie teraz jest ta piątka.",
      recording: "found85.mp3",
    },
  },
} as const satisfies Mission;

export const ninePlusThree = {
  id: "93",
  initial: 9,
  delivery: 3,
  flavor: "berry",
  flavorName: "Bao z jagodami",
  guest: "Ktoś czeka na ciepłe bao z jagodami!",
  ready: fillBasket,
  prompts: {
    ...shared,
    ticket: {
      caption:
        "Pełny koszyk mieści 10 bao. W środku jest już 9 zwykłych bao. Na tacce czeka 3 bao z listkiem.",
      recording: "ticket93.mp3",
    },
    full: {
      caption: "Koszyk pełny! Zostały dwa bao na tacce.",
      recording: "full93.mp3",
    },
    exact: {
      caption: "Koszyk pełny! Wszystkie się zmieściły!",
      recording: "exact.mp3",
    },
    found: {
      caption: "Pokaż, gdzie teraz jest ta trójka.",
      recording: "found93.mp3",
    },
  },
} as const satisfies Mission;

export const sevenPlusThree = {
  id: "73",
  initial: 7,
  delivery: 3,
  flavor: "matcha",
  flavorName: "Bao z matchą",
  guest: "Ktoś czeka na ciepłe bao z matchą!",
  ready: fillBasket,
  prompts: {
    ...shared,
    ticket: {
      caption:
        "Pełny koszyk mieści 10 bao. W środku jest już 7 zwykłych bao. Na tacce czeka 3 bao z listkiem.",
      recording: "ticket73.mp3",
    },
    full: {
      caption: "Koszyk pełny! Wszystkie się zmieściły!",
      recording: "exact.mp3",
    },
    exact: {
      caption: "Koszyk pełny! Wszystkie się zmieściły!",
      recording: "exact.mp3",
    },
    found: {
      caption: "Wszystkie trzy weszły do koszyka! Stuknij bao z listkiem.",
      recording: "found73.mp3",
    },
  },
} as const satisfies Mission;

export const sixPlusFour = {
  id: "64",
  initial: 6,
  delivery: 4,
  flavor: "mango",
  flavorName: "Bao z mango",
  guest: "Ktoś prosi o pełny koszyk bao z mango!",
  ready: fillBasket,
  prompts: {
    ...shared,
    ticket: {
      caption:
        "Pełny koszyk mieści 10 bao. W środku jest już 6 zwykłych bao. Na tacce czeka 4 bao z listkiem.",
      recording: "ticket64.mp3",
    },
    full: {
      caption: "Koszyk pełny! Wszystkie się zmieściły!",
      recording: "exact.mp3",
    },
    exact: {
      caption: "Koszyk pełny! Wszystkie się zmieściły!",
      recording: "exact.mp3",
    },
    found: {
      caption: "Wszystkie cztery weszły do koszyka! Stuknij bao z listkiem.",
      recording: "found64.mp3",
    },
  },
} as const satisfies Mission;

export const ninePlusFive = {
  id: "95",
  initial: 9,
  delivery: 5,
  flavor: "berry",
  flavorName: "Bao z jagodami",
  guest: "Gość festiwalu czeka na bao z jagodami!",
  ready: fillBasket,
  prompts: {
    ...shared,
    ticket: {
      caption:
        "Pełny koszyk mieści 10 bao. W środku jest już 9 zwykłych bao. Na tacce czeka 5 bao z listkiem.",
      recording: "ticket95.mp3",
    },
    full: {
      caption: "Koszyk pełny! Zostały cztery bao na tacce.",
      recording: "full95.mp3",
    },
    exact: {
      caption: "Koszyk pełny! Wszystkie się zmieściły!",
      recording: "exact.mp3",
    },
    found: {
      caption: "Pokaż, gdzie teraz jest ta piątka.",
      recording: "found85.mp3",
    },
  },
} as const satisfies Mission;

export const ninePlusSix = {
  id: "96",
  initial: 9,
  delivery: 6,
  flavor: "matcha",
  flavorName: "Bao z matchą",
  guest: "Na tacce czeka duża dostawa bao z matchą!",
  ready: fillBasket,
  prompts: {
    ...shared,
    ticket: {
      caption:
        "Pełny koszyk mieści 10 bao. W środku jest już 9 zwykłych bao. Na tacce czeka 6 bao z listkiem.",
      recording: "ticket96.mp3",
    },
    full: {
      caption: "Koszyk pełny! Zostało pięć bao na tacce.",
      recording: "full96.mp3",
    },
    exact: {
      caption: "Koszyk pełny! Wszystkie się zmieściły!",
      recording: "exact.mp3",
    },
    found: {
      caption: "Pokaż, gdzie teraz jest ta szóstka.",
      recording: "found76.mp3",
    },
  },
} as const satisfies Mission;

export const kitchenOrders = [
  eightPlusFive,
  ninePlusThree,
  sevenPlusThree,
  sixPlusFour,
  ninePlusFive,
  ninePlusSix,
] as const;

export function nextOrder(mission: Mission): Mission {
  const index = kitchenOrders.findIndex((order) => order.id === mission.id);
  return kitchenOrders[(index + 1) % kitchenOrders.length] ?? eightPlusFive;
}

export function orderById(id: string | null): Mission {
  return kitchenOrders.find((order) => order.id === id) ?? eightPlusFive;
}
