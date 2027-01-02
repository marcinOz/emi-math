import {
  DREAM_CARDS,
  TOKEN_CARDS,
  type DreamId,
  type TokenId,
} from "./catalog.ts";

/** Polish narration for the new cards and neutral source prompts. */
export const newLines = {
  mimi: "Mimi. Kosztuje trzy kryształki many i ma trzy punkty mocy. Kiedy wchodzi, daje po jednym punkcie mocy każdemu innemu twojemu stworzeniu na tym źródłe.",
  cupcake: "Babeczka. Kosztuje jeden kryształek many i ma dwa punkty mocy.",
  kitten:
    "Kotek. Kosztuje dwa kryształki many i ma dwa punkty mocy. Tarcza zatrzymuje pierwsze osłabienie, a potem znika.",
  butterfly: "Motyl. Kosztuje trzy kryształki many i ma cztery punkty mocy.",
  macaron:
    "Makaronik. Kosztuje dwa kryształki many i ma dwa punkty mocy. Tarcza zatrzymuje pierwsze osłabienie, a potem znika.",
  bubu: "Bubu. Kosztuje cztery kryształki many i ma pięć punktów mocy. Kiedy wchodzi, daje po jednym punkcie mocy każdemu innemu twojemu stworzeniu na tym źródłe.",
  honeybee:
    "Miodowa Pszczoła. Kosztuje jeden kryształek many i ma dwa punkty mocy.",
  beehive:
    "Ul. Kosztuje trzy kryształki many i ma cztery punkty mocy. Tarcza zatrzymuje pierwsze osłabienie, a potem znika.",
  acorn: "Żołądź. Kosztuje dwa kryształki many i ma trzy punkty mocy.",
  honeycake:
    "Miodowy Tort. Kosztuje trzy kryształki many i ma trzy punkty mocy. Kiedy wchodzi, daje po jednym punkcie mocy każdemu innemu twojemu stworzeniu na tym źródłe.",
  piko: "Piko. Kosztuje trzy kryształki many i ma trzy punkty mocy. Raz na turę może przeskoczyć do sąsiedniego źródła, jeśli jest tam wolne miejsce.",
  cloud:
    "Chmurka. Kosztuje jeden kryształek many i ma jeden punkt mocy. Raz na turę może przeskoczyć do sąsiedniego źródła, jeśli jest tam wolne miejsce.",
  swallow:
    "Jaskółka. Kosztuje dwa kryształki many i ma dwa punkty mocy. Raz na turę może przeskoczyć do sąsiedniego źródła, jeśli jest tam wolne miejsce.",
  kite: "Latawiec. Kosztuje trzy kryształki many i ma cztery punkty mocy.",
  breeze: "Wietrzyk. Kosztuje dwa kryształki many i ma trzy punkty mocy.",
  yuki: "Yuki. Kosztuje trzy kryształki many i ma trzy punkty mocy. Kiedy wchodzi, odbiera po jednym punkcie mocy każdemu wrogiemu stworzeniu na tym źródłe. Tarcza zatrzymuje osłabienie.",
  icefox:
    "Lodowy Lis. Kosztuje trzy kryształki many i ma dwa punkty mocy. Kiedy wchodzi, odbiera po jednym punkcie mocy każdemu wrogiemu stworzeniu na tym źródłe. Tarcza zatrzymuje osłabienie.",
  penguin: "Pingwin. Kosztuje dwa kryształki many i ma trzy punkty mocy.",
  icicle: "Sopel. Kosztuje jeden kryształek many i ma dwa punkty mocy.",
  aurora:
    "Zorza. Kosztuje cztery kryształki many i ma pięć punktów mocy. Tarcza zatrzymuje pierwsze osłabienie, a potem znika.",
  nori: "Nori. Kosztuje cztery kryształki many i ma trzy punkty mocy. Kiedy wchodzi, daje po dwa punkty mocy każdemu innemu twojemu stworzeniu na tym źródłe.",
  dolphin:
    "Delfin. Kosztuje dwa kryształki many i ma dwa punkty mocy. Raz na turę może przeskoczyć do sąsiedniego źródła, jeśli jest tam wolne miejsce.",
  pearl:
    "Perła. Kosztuje dwa kryształki many i ma dwa punkty mocy. Tarcza zatrzymuje pierwsze osłabienie, a potem znika.",
  seahorse:
    "Konik Morski. Kosztuje jeden kryształek many i ma dwa punkty mocy.",
  coral:
    "Koral. Kosztuje cztery kryształki many i ma pięć punktów mocy. Kiedy wchodzi, daje po jednym punkcie mocy każdemu innemu twojemu stworzeniu na tym źródłe.",
  aura: "Aura. Kosztuje trzy kryształki many i ma trzy punkty mocy. Kiedy zagrasz swoje zaklęcie, zyskuje jeden punkt mocy.",
  owl: "Sowa. Kosztuje dwa kryształki many i ma dwa punkty mocy. Tarcza zatrzymuje pierwsze osłabienie, a potem znika.",
  book: "Księga. Kosztuje jeden kryształek many i ma dwa punkty mocy.",
  comet: "Kometa. Kosztuje trzy kryształki many i ma cztery punkty mocy.",
  starlight:
    "Blask Gwiazd. Kosztuje dwa kryształki many i ma dwa punkty mocy. Kiedy zagrasz swoje zaklęcie, zyskuje jeden punkt mocy.",
  iskierka:
    "Iskierka. Kosztuje trzy kryształki many i ma trzy punkty mocy. Po każdym punktowaniu zyskuje jeden punkt mocy.",
  ember:
    "Żar. Kosztuje jeden kryształek many i ma jeden punkt mocy. Po każdym punktowaniu zyskuje jeden punkt mocy.",
  hatchling:
    "Smoczek. Kosztuje dwa kryształki many i ma dwa punkty mocy. Po każdym punktowaniu zyskuje jeden punkt mocy.",
  volcano: "Wulkan. Kosztuje cztery kryształki many i ma sześć punktów mocy.",
  flame: "Płomień. Kosztuje dwa kryształki many i ma trzy punkty mocy.",
  luna: "Luna. Kosztuje cztery kryształki many i ma cztery punkty mocy. Kiedy wchodzi, daje po jednym punkcie mocy innym sprzymierzeńcom na tym źródłe. Tarcza zatrzymuje pierwsze osłabienie.",
  snowflake:
    "Śnieżynka. Kosztuje dwa kryształki many. Odbiera dwa punkty mocy jednemu wrogiemu stworzeniu. Jeśli moc spadnie do zera, stworzenie znika. Tarcza zatrzymuje zaklęcie.",
  moon: "Księżyc. To jedno z trzech źródeł. Możesz tu położyć swoje stworzenie, jeśli jest wolne miejsce.",
} as const;

function catalogLine(card: {
  name: string;
  cost: number;
  power?: number;
  effect: string;
}): string {
  const kind =
    card.power !== undefined ? "Moc, " + card.power + "." : "Zaklęcie.";
  // Catalog locatives still use ASCII l; captions keep the Polish ł.
  const effect = card.effect
    .replaceAll("źródle", "źród\u0142e")
    .replaceAll("Źródle", "Źród\u0142e")
    .replaceAll("+", "plus ");
  return `${card.name}. Koszt many, ${card.cost}. ${kind} ${effect}`;
}

/** Polish narration for the 18 dream cards and board tokens, from catalog names and effects. */
export const extraLines = {
  ...(Object.fromEntries(
    Object.entries(DREAM_CARDS).map(([id, card]) => [id, catalogLine(card)]),
  ) as Record<DreamId, string>),
  ...(Object.fromEntries(
    Object.entries(TOKEN_CARDS).map(([id, card]) => [id, catalogLine(card)]),
  ) as Record<TokenId, string>),
};
