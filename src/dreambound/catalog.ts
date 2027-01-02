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
/** Cards earned in the second chapter. Effects are resolved by the duel engine. */
export const NIGHT_CARDS = {
  rudek: {
    name: "Rudek",
    source: "rudek",
    cost: 2,
    power: 2,
    effect: "Jeśli przegrywasz na tym źródle, dostaje +1.",
  },
  swietlik: {
    name: "Świetlik",
    source: "rudek",
    cost: 1,
    power: 1,
    effect: "Zostawia iskrę.",
  },
  cma: {
    name: "Ćma",
    source: "rudek",
    cost: 1,
    power: 1,
    effect: "Zużywa iskrę i dostaje +1.",
  },
  salamandra: {
    name: "Salamandra",
    source: "salamandra",
    cost: 3,
    power: 3,
    effect: "Zużywa iskrę i osłania twoje stworzenia tutaj.",
  },
  latarenka: {
    name: "Latarenka",
    source: "salamandra",
    cost: 2,
    power: 2,
    effect: "Po pierwszym punktowaniu zostawia iskrę.",
  },
  jezyk: {
    name: "Jeżyk",
    source: "salamandra",
    cost: 2,
    power: 2,
    effect: "Ma +1, dopóki leży tu twoja iskra.",
  },
  lunetka: {
    name: "Lunetka",
    source: "lunetka",
    cost: 2,
    power: 2,
    effect: "Może skoczyć na dowolne oświetlone źródło.",
  },
  spioszek: {
    name: "Śpioszek",
    source: "lunetka",
    cost: 1,
    power: 1,
    effect: "Ma +1 w cieniu.",
  },
  promyk: {
    name: "Promyk",
    source: "lunetka",
    cost: 2,
    power: 2,
    effect: "W świetle daje +1 innemu sojusznikowi tutaj.",
  },
  wydra: {
    name: "Wydra",
    source: "wydra",
    cost: 3,
    power: 3,
    effect: "Po skoku zostawia iskrę w miejscu startu.",
  },
  pliszka: {
    name: "Pliszka",
    source: "wydra",
    cost: 1,
    power: 1,
    effect: "Skacze na sąsiednie źródło z twoją iskrą.",
  },
  bobr: {
    name: "Bóbr",
    source: "wydra",
    cost: 2,
    power: 2,
    effect: "Pierwszy skok sojusznika tutaj daje mu +1.",
  },
  rosiczka: {
    name: "Rosiczka",
    source: "rosiczka",
    cost: 2,
    power: 2,
    effect: "Po punktowaniu w świetle tworzy iskrę.",
  },
  gruszka: {
    name: "Gruszka",
    source: "rosiczka",
    cost: 1,
    power: 1,
    effect: "Zużywa iskrę i daje +2 innemu sojusznikowi tutaj.",
  },
  kret: {
    name: "Kret",
    source: "rosiczka",
    cost: 2,
    power: 2,
    effect: "Po punktowaniu w cieniu dostaje +1.",
  },
  borsuk: {
    name: "Borsuk",
    source: "borsuk",
    cost: 3,
    power: 3,
    effect: "Daje tarczę innemu sojusznikowi tutaj.",
  },
  kasztanek: {
    name: "Kasztanek",
    source: "borsuk",
    cost: 1,
    power: 1,
    effect: "Po utracie tarczy dostaje +1.",
  },
  pancernik: {
    name: "Pancernik",
    source: "borsuk",
    cost: 2,
    power: 2,
    effect: "Zużywa iskrę, by zyskać tarczę i +1.",
  },
  kruk: {
    name: "Kruk",
    source: "kruk",
    cost: 3,
    power: 3,
    effect: "Po pierwszym własnym zaklęciu w turze zostawia iskrę.",
  },
  kalamarz: {
    name: "Kałamarz",
    source: "kruk",
    cost: 2,
    power: 2,
    effect: "Zużywa iskrę, by dobrać kartę.",
  },
  piorko: {
    name: "Piórko",
    source: "kruk",
    cost: 1,
    effect: "Daje tarczę twojemu stworzeniu bez tarczy.",
  },
  labedz: {
    name: "Łabędź",
    source: "labedz",
    cost: 3,
    power: 3,
    effect: "Przy skoku zabiera iskrę, jeśli na celu nie ma twojej iskry.",
  },
  wazka: {
    name: "Ważka",
    source: "labedz",
    cost: 2,
    power: 2,
    effect: "Kopiuje twoją iskrę na sąsiednie źródło.",
  },
  nenufar: {
    name: "Nenufar",
    source: "labedz",
    cost: 2,
    power: 2,
    effect: "Zużywa iskrę i daje +1 innym sojusznikom tutaj.",
  },
  rys: {
    name: "Ryś",
    source: "rys",
    cost: 3,
    power: 3,
    effect: "W świetle daje +1 innym sojusznikom tutaj.",
  },
  kozica: {
    name: "Kozica",
    source: "rys",
    cost: 2,
    power: 2,
    effect: "Skacze na sąsiednie źródło w cieniu.",
  },
  swistak: {
    name: "Świstak",
    source: "rys",
    cost: 1,
    power: 1,
    effect: "Dostaje +1, jeśli jest sam przy wejściu.",
  },
  strazniczka: {
    name: "Strażniczka",
    source: "strazniczka",
    cost: 4,
    power: 3,
    effect: "Zużywa iskrę i daje +1 oraz tarczę twoim stworzeniom tutaj.",
  },
  jutrzenka: {
    name: "Jutrzenka",
    source: "strazniczka",
    cost: 1,
    power: 1,
    effect: "Tworzy twoją iskrę na oświetlonym źródle.",
  },
  senek: {
    name: "Senek",
    source: "strazniczka",
    cost: 3,
    power: 2,
    effect:
      "Po pierwszym punktowaniu dostaje +1 za każde źródło z twoją iskrą.",
  },
} as const;
export type NightId = keyof typeof NIGHT_CARDS;
/** Collectible cards introduced with the new duel magic. Tokens stay out of this atlas. */
export const DREAM_CARDS = {
  banka: {
    name: "Złota Bańka",
    source: "mimi",
    cost: 2,
    effect: "Daje twojemu stworzeniu Złotą Bańkę i +1 mocy.",
  },
  chomik: {
    name: "Chomik Skarbnik",
    source: "bubu",
    cost: 2,
    power: 2,
    effect: "Przy wejściu daje ci do ręki Mini-Jabłuszko.",
  },
  most: {
    name: "Tęczowy Most",
    source: "piko",
    cost: 1,
    effect:
      "Przesuwa twoje stworzenie na sąsiednie wolne źródło i daje mu +1 mocy.",
  },
  lodek: {
    name: "Kryształek Lodu",
    source: "yuki",
    cost: 2,
    effect:
      "Odbiera 1 mocy wrogiemu stworzeniu i zamraża je na turę. Tarcza zatrzymuje lód i pęka.",
  },
  plaszczka: {
    name: "Płaszczka Snów",
    source: "nori",
    cost: 3,
    power: 3,
    effect: "Przy wejściu przywołuje obok siebie małą Kropelkę, jeśli jest miejsce.",
  },
  zyczko: {
    name: "Gwiazdka Życzeń",
    source: "aura",
    cost: 2,
    effect: "Wybierz: daj +2 mocy swojemu stworzeniu albo dobierz 2 karty.",
  },
  feniks: {
    name: "Feniks Pisklak",
    source: "iskierka",
    cost: 3,
    power: 2,
    effect: "Gdy jego moc spadnie do zera, wraca do ręki z +1 mocy.",
  },
  kolysanka: {
    name: "Księżycowa Kołysanka",
    source: "luna",
    cost: 3,
    effect: "Daje +1 mocy wszystkim twoim stworzeniom na planszy.",
  },
  biedronka: {
    name: "Biedronka Szczęściara",
    source: "rudek",
    cost: 1,
    power: 1,
    effect:
      "Gdy na źródle stoją 3 twoje stworzenia, zmienia się w Złotą Biedronkę i dostaje +3 mocy.",
  },
  latarnia: {
    name: "Latarnia Świetlików",
    source: "salamandra",
    cost: 1,
    effect:
      "Zapala twoją Iskrę na wybranym źródle. Jeśli iskra już świeci, dobierasz kartę i dajesz +1 stworzeniu tutaj.",
  },
  jelonek: {
    name: "Świetlny Jelonek",
    source: "lunetka",
    cost: 4,
    power: 4,
    effect: "Zapala Światło na swoim źródle aż do następnego punktowania.",
  },
  lisek: {
    name: "Lisek Zamieniacz",
    source: "wydra",
    cost: 3,
    power: 3,
    effect:
      "Przy wejściu zamienia miejscami dwa twoje stworzenia na różnych źródłach i daje im po +1 mocy.",
  },
  myszka: {
    name: "Myszka Cukierniczka",
    source: "rosiczka",
    cost: 2,
    power: 1,
    effect:
      "Na początku twojej tury daje +1 mocy innemu przyjacielowi na tym źródle.",
  },
  zolwik: {
    name: "Żółwik Kryształowy",
    source: "borsuk",
    cost: 3,
    power: 3,
    effect: "Wchodzi ze Złotą Bańką i odnawia ją po punktowaniu.",
  },
  sowka: {
    name: "Sówka Mądrala",
    source: "kruk",
    cost: 2,
    power: 2,
    effect: "Przy wejściu dobierasz kartę i widzisz jedną kartę z ręki rywala.",
  },
  wicher: {
    name: "Wicher Chmurek",
    source: "labedz",
    cost: 3,
    effect:
      "Przesuwa wrogie stworzenie na sąsiednie wolne źródło i odbiera mu 1 mocy. Tarcza chroni.",
  },
  balwanek: {
    name: "Śnieżny Bałwanek",
    source: "rys",
    cost: 2,
    power: 2,
    effect: "Przy wejściu zamraża losowe wrogie stworzenie na tym źródle.",
  },
  kakao: {
    name: "Ciepłe Kakao",
    source: "strazniczka",
    cost: 2,
    effect:
      "Odmraża twoje stworzenie, daje mu +2 mocy i +1 mocy jego sąsiadom.",
  },
} as const;
export type DreamId = keyof typeof DREAM_CARDS;
export const DREAM_SPELLS = [
  "banka",
  "most",
  "lodek",
  "zyczko",
  "kolysanka",
  "latarnia",
  "wicher",
  "kakao",
] as const satisfies readonly DreamId[];
/** Board tokens created during a duel. They are never collected or added to a deck. */
export const TOKEN_CARDS = {
  "mini-apple": {
    name: "Mini-Jabłuszko",
    cost: 0,
    effect: "Daje +1 mocy jednemu twojemu stworzeniu.",
  },
  kropelka: {
    name: "Kropelka",
    cost: 0,
    power: 1,
    effect: "Mała kropelka o mocy 1.",
  },
  odbicie: {
    name: "Lustrzane Odbicie",
    cost: 0,
    power: 1,
    effect: "Słodkie lustrzane odbicie o mocy 1.",
  },
} as const;
export type TokenId = keyof typeof TOKEN_CARDS;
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
