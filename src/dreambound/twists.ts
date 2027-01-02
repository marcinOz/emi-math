import type { OpponentId } from "./engine.ts";

// Type-only import keeps twists.ts free of a runtime cycle with engine.ts.

export type TwistId =
  | "honey-hive"
  | "tailwind"
  | "snow-gust"
  | "pearl-tide"
  | "magic-current"
  | "dragon-ember"
  | "golden-moon"
  | "tide-chest"
  | "firefly-swarm"
  | "dancing-glow"
  | "river-current"
  | "blooming-dew"
  | "golden-fortress"
  | "spellbook"
  | "mirror-lake"
  | "nimble-paws"
  | "three-lantern-phases";

export interface IslandTwist {
  readonly id: TwistId;
  readonly opponent: OpponentId;
  readonly chapter: 1 | 2;
  readonly name: string;
  readonly icon: string;
  readonly summary: string;
  readonly voiceId: `twist-${TwistId}`;
}

export const ISLAND_TWISTS: Readonly<Partial<Record<OpponentId, IslandTwist>>> =
  {
    bubu: {
      id: "honey-hive",
      opponent: "bubu",
      chapter: 1,
      name: "Miodowy Ul",
      icon: "🍯",
      summary:
        "Źródło z 3 stworzeniami jednego gracza dostaje bonus +1 miodowej mocy.",
      voiceId: "twist-honey-hive",
    },
    piko: {
      id: "tailwind",
      opponent: "piko",
      chapter: 1,
      name: "Pomyślny Wiatr",
      icon: "🍃",
      summary: "Pierwszy skok stworzenia w turze daje mu +1 mocy.",
      voiceId: "twist-tailwind",
    },
    yuki: {
      id: "snow-gust",
      opponent: "yuki",
      chapter: 1,
      name: "Śnieżny Podmuch",
      icon: "❄️",
      summary:
        "Po rundzie 3 i 6 lekka śnieżka spada na najsilniejsze stworzenie każdego gracza (−1 mocy; Złota Bańka ją zatrzymuje).",
      voiceId: "twist-snow-gust",
    },
    nori: {
      id: "pearl-tide",
      opponent: "nori",
      chapter: 1,
      name: "Perłowy Przypływ",
      icon: "🦪",
      summary:
        "W każdej tercji jedno źródło mieni się perłowo i daje +2 do sumy temu, kto ma tam co najmniej 2 stworzenia.",
      voiceId: "twist-pearl-tide",
    },
    aura: {
      id: "magic-current",
      opponent: "aura",
      chapter: 1,
      name: "Magiczny Prąd",
      icon: "✨",
      summary:
        "Pierwsze zaklęcie w każdej turze kosztuje o 1 manę mniej (minimum 1).",
      voiceId: "twist-magic-current",
    },
    iskierka: {
      id: "dragon-ember",
      opponent: "iskierka",
      chapter: 1,
      name: "Smoczy Żar",
      icon: "🔥",
      summary:
        "Na początku rundy 7 wszystkie stworzenia na planszy dostają +1 mocy.",
      voiceId: "twist-dragon-ember",
    },
    luna: {
      id: "golden-moon",
      opponent: "luna",
      chapter: 1,
      name: "Złoty Księżyc",
      icon: "🌕",
      summary: "W rundzie 9 źródło Księżyca jest warte aż 3 punkty zamiast 2.",
      voiceId: "twist-golden-moon",
    },
    rudek: {
      id: "tide-chest",
      opponent: "rudek",
      chapter: 2,
      name: "Skrzynia Przypływu",
      icon: "🎁",
      summary:
        "W rundzie 4 obie strony dostają do ręki darmowe zaklęcie za 1–2 many.",
      voiceId: "twist-tide-chest",
    },
    salamandra: {
      id: "firefly-swarm",
      opponent: "salamandra",
      chapter: 2,
      name: "Rój Świetlików",
      icon: "⚡",
      summary:
        "Na początku rund 2, 5 i 8 na jednym źródle zapala się złota Iskra dla obu graczy.",
      voiceId: "twist-firefly-swarm",
    },
    lunetka: {
      id: "dancing-glow",
      opponent: "lunetka",
      chapter: 2,
      name: "Tańczący Blask",
      icon: "🌙",
      summary:
        "Wędrujące Światło daje aż +2 mocy, a po rundzie 6 przeskakuje w przeciwnym kierunku.",
      voiceId: "twist-dancing-glow",
    },
    wydra: {
      id: "river-current",
      opponent: "wydra",
      chapter: 2,
      name: "Rzeczny Prąd",
      icon: "🌊",
      summary:
        "Po punktowaniu w rundach 3 i 6 jedno stworzenie każdego gracza z wolnym miejscem po prawej spływa o źródło w prawo.",
      voiceId: "twist-river-current",
    },
    rosiczka: {
      id: "blooming-dew",
      opponent: "rosiczka",
      chapter: 2,
      name: "Kwitnąca Rosa",
      icon: "💧",
      summary:
        "Pierwsze stworzenie położone w rundzie na oświetlonym źródle dostaje Złotą Bańkę (Tarczę).",
      voiceId: "twist-blooming-dew",
    },
    borsuk: {
      id: "golden-fortress",
      opponent: "borsuk",
      chapter: 2,
      name: "Złota Twierdza",
      icon: "🛡️",
      summary:
        "Każde stworzenie o koszcie 3 lub więcej wchodzi od razu ze Złotą Bańką.",
      voiceId: "twist-golden-fortress",
    },
    kruk: {
      id: "spellbook",
      opponent: "kruk",
      chapter: 2,
      name: "Księga Czarów",
      icon: "📖",
      summary:
        "Na starcie meczu i w rundzie 6 obaj gracze dostają do ręki losowe zaklęcie.",
      voiceId: "twist-spellbook",
    },
    labedz: {
      id: "mirror-lake",
      opponent: "labedz",
      chapter: 2,
      name: "Lustrzana Tafla",
      icon: "🪞",
      summary:
        "Pierwsze stworzenie zagrane w rundzie 5 przez każdego gracza przywołuje obok siebie Lustrzane Odbicie o mocy 1.",
      voiceId: "twist-mirror-lake",
    },
    rys: {
      id: "nimble-paws",
      opponent: "rys",
      chapter: 2,
      name: "Zwinne Łapy",
      icon: "🐾",
      summary:
        "Stworzenia za 1–2 many mogą raz w turze skoczyć na sąsiednie źródło.",
      voiceId: "twist-nimble-paws",
    },
    strazniczka: {
      id: "three-lantern-phases",
      opponent: "strazniczka",
      chapter: 2,
      name: "Trzy Fazy Latarni",
      icon: "🏮",
      summary:
        "Rundy 1–3: Rój Świetlików; rundy 4–6: Kwitnąca Rosa; rundy 7–9: Blask Latarni na wszystkich trzech źródłach.",
      voiceId: "twist-three-lantern-phases",
    },
  };

export const ALL_TWISTS: readonly IslandTwist[] = Object.values(
  ISLAND_TWISTS,
).filter((twist): twist is IslandTwist => twist !== undefined);

/** Mimi's Sweet Hills stays classic (null); all other 17 islands have a unique twist. */
export function getIslandTwist(
  opponent: OpponentId | undefined,
): IslandTwist | null {
  if (!opponent) return null;
  return ISLAND_TWISTS[opponent] ?? null;
}

export function twistActive(
  opponent: OpponentId | undefined,
  phase: "duel" | "tiebreak" | "finished",
  tutorial: boolean,
  id: TwistId,
): boolean {
  if (tutorial || phase !== "duel") return false;
  return getIslandTwist(opponent)?.id === id;
}

/** Active pearl lane on Nori's island (0 in rounds 1-3, 1 in 4-6, 2 in 7-9). */
export function pearlLaneForRound(
  opponent: OpponentId | undefined,
  phase: "duel" | "tiebreak" | "finished",
  round: number,
  tutorial: boolean,
): number | null {
  if (tutorial || phase !== "duel" || opponent !== "nori") return null;
  return Math.min(2, Math.floor((round - 1) / 3));
}

/** Current phase (1, 2, or 3) of the finale's Three Lantern Phases twist. */
export function lanternPhaseForRound(round: number): 1 | 2 | 3 {
  if (round <= 3) return 1;
  if (round <= 6) return 2;
  return 3;
}

/** True when the finale's Phase 3 illuminates all three lanes at once. */
export function isAllLanesLit(
  opponent: OpponentId | undefined,
  phase: "duel" | "tiebreak" | "finished",
  round: number,
  tutorial: boolean,
): boolean {
  return (
    !tutorial &&
    phase === "duel" &&
    opponent === "strazniczka" &&
    lanternPhaseForRound(round) === 3
  );
}

/** Natural (non-custom) light lane sequence per moonlit island. */
export function naturalLightLane(
  opponent: OpponentId | undefined,
  phase: "duel" | "tiebreak" | "finished",
  round: number,
): number | null {
  if (
    phase !== "duel" ||
    !opponent ||
    !["lunetka", "rosiczka", "rys", "strazniczka"].includes(opponent)
  )
    return null;
  const step = Math.min(2, Math.floor((round - 1) / 3));
  if (opponent === "rosiczka") return [0, 2, 0][step]!;
  // Lunetka's Dancing Glow reverses direction after round 6: 0 -> 1 -> 0.
  if (opponent === "lunetka") return [0, 1, 0][step]!;
  return [0, 1, 2][step]!;
}

/** Power bonus granted to each creature on a lit lane (+2 on Lunetka's Dancing Glow). */
export function lightBonusForOpponent(
  opponent: OpponentId | undefined,
  phase: "duel" | "tiebreak" | "finished",
  tutorial: boolean,
): number {
  if (!tutorial && phase === "duel" && opponent === "lunetka") return 2;
  return 1;
}

/** True when Blooming Dew is active this round. */
export function isBloomingDewActive(
  opponent: OpponentId | undefined,
  phase: "duel" | "tiebreak" | "finished",
  round: number,
  tutorial: boolean,
): boolean {
  if (tutorial || phase !== "duel") return false;
  if (opponent === "rosiczka") return true;
  if (opponent === "strazniczka") return lanternPhaseForRound(round) === 2;
  return false;
}

/** True when Firefly Swarm should ignite a golden spark at the start of this round. */
export function isFireflySwarmRound(
  opponent: OpponentId | undefined,
  phase: "duel" | "tiebreak" | "finished",
  round: number,
  tutorial: boolean,
): boolean {
  if (tutorial || phase !== "duel") return false;
  if (opponent === "salamandra")
    return round === 2 || round === 5 || round === 8;
  if (opponent === "strazniczka") return round === 2 || round === 3;
  return false;
}
