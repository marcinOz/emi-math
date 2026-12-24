export const EXPANSION = {
  macaron: {
    name: "Makaronik",
    source: "mimi",
    cost: 2,
    power: 2,
    ability: "shield",
  },
  bubu: { name: "Bubu", source: "bubu", cost: 4, power: 5, ability: "boost" },
  honeybee: {
    name: "Miodowa Pszczoła",
    source: "bubu",
    cost: 1,
    power: 2,
    ability: "plain",
  },
  beehive: { name: "Ul", source: "bubu", cost: 3, power: 4, ability: "shield" },
  acorn: {
    name: "Żołądź",
    source: "bubu",
    cost: 2,
    power: 3,
    ability: "plain",
  },
  honeycake: {
    name: "Miodowy Tort",
    source: "bubu",
    cost: 3,
    power: 3,
    ability: "boost",
  },
  piko: { name: "Piko", source: "piko", cost: 3, power: 3, ability: "move" },
  cloud: {
    name: "Chmurka",
    source: "piko",
    cost: 1,
    power: 1,
    ability: "move",
  },
  swallow: {
    name: "Jaskółka",
    source: "piko",
    cost: 2,
    power: 2,
    ability: "move",
  },
  kite: {
    name: "Latawiec",
    source: "piko",
    cost: 3,
    power: 4,
    ability: "plain",
  },
  breeze: {
    name: "Wietrzyk",
    source: "piko",
    cost: 2,
    power: 3,
    ability: "plain",
  },
  yuki: { name: "Yuki", source: "yuki", cost: 3, power: 3, ability: "weaken" },
  icefox: {
    name: "Lodowy Lis",
    source: "yuki",
    cost: 3,
    power: 2,
    ability: "weaken",
  },
  penguin: {
    name: "Pingwin",
    source: "yuki",
    cost: 2,
    power: 3,
    ability: "plain",
  },
  icicle: {
    name: "Sopel",
    source: "yuki",
    cost: 1,
    power: 2,
    ability: "plain",
  },
  aurora: {
    name: "Zorza",
    source: "yuki",
    cost: 4,
    power: 5,
    ability: "shield",
  },
  nori: { name: "Nori", source: "nori", cost: 4, power: 3, ability: "boost2" },
  dolphin: {
    name: "Delfin",
    source: "nori",
    cost: 2,
    power: 2,
    ability: "move",
  },
  pearl: {
    name: "Perła",
    source: "nori",
    cost: 2,
    power: 2,
    ability: "shield",
  },
  seahorse: {
    name: "Konik Morski",
    source: "nori",
    cost: 1,
    power: 2,
    ability: "plain",
  },
  coral: { name: "Koral", source: "nori", cost: 4, power: 5, ability: "boost" },
  aura: { name: "Aura", source: "aura", cost: 3, power: 3, ability: "magic" },
  owl: { name: "Sowa", source: "aura", cost: 2, power: 2, ability: "shield" },
  book: { name: "Księga", source: "aura", cost: 1, power: 2, ability: "plain" },
  comet: {
    name: "Kometa",
    source: "aura",
    cost: 3,
    power: 4,
    ability: "plain",
  },
  starlight: {
    name: "Blask Gwiazd",
    source: "aura",
    cost: 2,
    power: 2,
    ability: "magic",
  },
  iskierka: {
    name: "Iskierka",
    source: "iskierka",
    cost: 3,
    power: 3,
    ability: "grow",
  },
  ember: {
    name: "Żar",
    source: "iskierka",
    cost: 1,
    power: 1,
    ability: "grow",
  },
  hatchling: {
    name: "Smoczek",
    source: "iskierka",
    cost: 2,
    power: 2,
    ability: "grow",
  },
  volcano: {
    name: "Wulkan",
    source: "iskierka",
    cost: 4,
    power: 6,
    ability: "plain",
  },
  flame: {
    name: "Płomień",
    source: "iskierka",
    cost: 2,
    power: 3,
    ability: "plain",
  },
  luna: { name: "Luna", source: "luna", cost: 4, power: 4, ability: "royal" },
} as const;
export type ExpansionId = keyof typeof EXPANSION;
export type Ability =
  | "plain"
  | "boost"
  | "shield"
  | "move"
  | "grow"
  | "weaken"
  | "magic"
  | "boost2"
  | "royal";
export const ABILITY_TEXT: Record<Ability, string> = {
  plain: "Bez dodatkowej umiejętności.",
  boost:
    "Przy wejściu daje +1 mocy każdemu innemu twojemu stworzeniu na tym źródle.",
  shield: "Tarcza zatrzymuje pierwszą Śnieżynkę, a potem znika.",
  move: "Raz na turę może przeskoczyć do sąsiedniego źródła z wolnym miejscem.",
  grow: "Po każdym punktowaniu zyskuje 1 mocy.",
  weaken:
    "Przy wejściu odbiera 1 mocy każdemu przeciwnikowi na tym źródle; tarcza zatrzymuje osłabienie.",
  magic: "Po zagraniu twojego zaklęcia zyskuje 1 mocy.",
  boost2:
    "Przy wejściu daje +2 mocy każdemu innemu twojemu stworzeniu na tym źródle.",
  royal:
    "Przy wejściu daje +1 mocy innym sprzymierzeńcom na tym źródle i ma tarczę przed pierwszym osłabieniem.",
};
