import { DREAM_CARDS, NIGHT_CARDS } from "./catalog.ts";
import {
  CARDS,
  STARTER_DECK,
  ability,
  isValidDeck,
  type CardId,
} from "./engine.ts";

export type DeckPresetId = "sparks" | "shields" | "magic" | "fresh";

export interface DeckPresetMeta {
  id: DeckPresetId;
  label: string;
  shortHint: string;
  icon: string;
}

export const DECK_PRESETS: readonly DeckPresetMeta[] = [
  {
    id: "sparks",
    label: "Talia Świetlików",
    shortHint: "Iskry i świetliki",
    icon: "✨",
  },
  {
    id: "shields",
    label: "Talia Złotych Baniek",
    shortHint: "Tarcze i ochrona",
    icon: "🫧",
  },
  {
    id: "magic",
    label: "Talia Magii",
    shortHint: "Zaklęcia i czary",
    icon: "🪄",
  },
  {
    id: "fresh",
    label: "Włóż moje nowe karty!",
    shortHint: "Zamień na nowe",
    icon: "🌟",
  },
] as const;

const STARTER_SET: ReadonlySet<CardId> = new Set(STARTER_DECK);

const SPARK_CARDS: Readonly<Partial<Record<CardId, number>>> = {
  swietlik: 100,
  cma: 96,
  salamandra: 94,
  latarenka: 92,
  jezyk: 90,
  gruszka: 90,
  wydra: 88,
  pliszka: 86,
  rosiczka: 86,
  pancernik: 84,
  kalamarz: 84,
  nenufar: 84,
  wazka: 82,
  strazniczka: 95,
  jutrzenka: 88,
  senek: 82,
  kruk: 80,
  labedz: 80,
  latarnia: 93,
  jelonek: 78,
};

const SHIELD_CARDS: Readonly<Partial<Record<CardId, number>>> = {
  piorko: 100,
  borsuk: 98,
  kasztanek: 94,
  pancernik: 92,
  salamandra: 92,
  strazniczka: 95,
  luna: 90,
  panda: 86,
  kitten: 86,
  macaron: 85,
  beehive: 88,
  aurora: 88,
  pearl: 84,
  owl: 84,
  banka: 97,
  zolwik: 96,
  kakao: 70,
};

const MAGIC_SYNERGY_CARDS: Readonly<Partial<Record<CardId, number>>> = {
  aura: 100,
  starlight: 98,
  kruk: 98,
  kalamarz: 82,
  swietlik: 72,
  cma: 70,
  sowka: 88,
  zyczko: 86,
  kolysanka: 84,
  wicher: 80,
  lodek: 78,
  most: 76,
  kakao: 76,
  latarnia: 74,
  banka: 72,
};

const PURE_VANILLA: ReadonlySet<CardId> = new Set(
  (Object.keys(CARDS) as CardId[]).filter(
    (id) =>
      CARDS[id].power !== undefined &&
      ability(id) === "plain" &&
      !Object.hasOwn(NIGHT_CARDS, id) &&
      !Object.hasOwn(DREAM_CARDS, id) &&
      id !== "dragon",
  ),
);

const isCreature = (id: CardId): boolean => CARDS[id].power !== undefined;
const isLowCostCreature = (id: CardId): boolean =>
  isCreature(id) && CARDS[id].cost <= 2;
const isSpell = (id: CardId): boolean => CARDS[id].power === undefined;
const isNightCard = (id: CardId): boolean =>
  Object.hasOwn(NIGHT_CARDS, id) || Object.hasOwn(DREAM_CARDS, id);

function uniqueOwned(owned: readonly CardId[]): CardId[] {
  const seen = new Set<CardId>();
  const out: CardId[] = [];
  for (const id of owned) {
    if (Object.hasOwn(CARDS, id) && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

function scoreCard(preset: Exclude<DeckPresetId, "fresh">, id: CardId): number {
  const ab = ability(id);
  const power = CARDS[id].power ?? 0;
  const cost = CARDS[id].cost;

  if (preset === "sparks") {
    const spark = SPARK_CARDS[id];
    if (spark !== undefined) return spark;
    if (ab === "move") return 58;
    if (ab === "boost2") return 56;
    if (ab === "boost" || ab === "royal") return 54;
    if (ab === "grow") return 50;
    if (ab === "shield") return 46;
    if (id === "piorko" || id === "apple" || id === "cake") return 42;
    if (isSpell(id)) return 38;
    if (ab === "magic" || ab === "weaken") return 44;
    if (isNightCard(id)) return 48;
    return 20 + power - cost * 0.5;
  }

  if (preset === "shields") {
    const shield = SHIELD_CARDS[id];
    if (shield !== undefined) return shield;
    if (ab === "shield" || ab === "royal") return 84;
    if (id === "apple" || id === "cake") return 58;
    if (ab === "boost2") return 56;
    if (ab === "boost") return 54;
    if (id === "swietlik") return 52;
    if (ab === "grow") return 46;
    if (ab === "weaken") return 44;
    if (ab === "move") return 40;
    if (id === "snowflake") return 42;
    if (isSpell(id)) return 36;
    if (isNightCard(id)) return 42;
    return 20 + power - cost * 0.5;
  }

  // "magic": maximize spells and spell-synergy creatures.
  if (isSpell(id)) return 120 - cost;
  const magic = MAGIC_SYNERGY_CARDS[id];
  if (magic !== undefined) return magic;
  if (ab === "magic") return 96;
  if (ab === "boost2" || ab === "royal") return 52;
  if (ab === "boost") return 48;
  if (ab === "shield") return 46;
  if (ab === "grow") return 44;
  if (ab === "weaken") return 42;
  if (ab === "move") return 40;
  if (isNightCard(id)) return 45;
  return 20 + power - cost * 0.5;
}

function compareByScore(
  preset: Exclude<DeckPresetId, "fresh">,
  a: CardId,
  b: CardId,
): number {
  const diff = scoreCard(preset, b) - scoreCard(preset, a);
  if (diff !== 0) return diff;
  const costDiff = CARDS[a].cost - CARDS[b].cost;
  if (costDiff !== 0) return costDiff;
  return a < b ? -1 : a > b ? 1 : 0;
}

function buildScoredDeck(
  preset: Exclude<DeckPresetId, "fresh">,
  pool: readonly CardId[],
): CardId[] {
  const sorted = [...pool].sort((a, b) => compareByScore(preset, a, b));
  const counts = new Map<CardId, number>();
  const deck: CardId[] = [];

  const canAdd = (id: CardId): boolean => (counts.get(id) ?? 0) < 2;
  const add = (id: CardId): boolean => {
    if (deck.length >= 16 || !canAdd(id)) return false;
    deck.push(id);
    counts.set(id, (counts.get(id) ?? 0) + 1);
    return true;
  };

  // Phase 1: guarantee at least 4 low-cost creatures (cost <= 2).
  // Take distinct cards first for variety, then second copies if needed.
  for (const pass of [0, 1]) {
    for (const id of sorted) {
      if (deck.filter(isLowCostCreature).length >= 4) break;
      if (isLowCostCreature(id) && (counts.get(id) ?? 0) === pass) add(id);
    }
  }

  // Phase 2: guarantee at least 8 total creatures.
  // For "magic", pick strictly the top 8 creatures so up to 8 spells can fit.
  // For "sparks"/"shields", spread across distinct high-score creatures first.
  const targetCreatures = preset === "magic" ? 8 : 10;
  const creaturePool = sorted.filter(isCreature);
  for (const pass of [0, 1]) {
    for (const id of creaturePool) {
      if (deck.filter(isCreature).length >= targetCreatures) break;
      if ((counts.get(id) ?? 0) === pass) add(id);
    }
  }

  // Phase 3: fill remaining slots up to 16 with highest-scoring available cards.
  // Second copies of top-synergy cards are preferred here.
  while (deck.length < 16) {
    let added = false;
    for (const id of sorted) {
      if (canAdd(id)) {
        add(id);
        added = true;
        break;
      }
    }
    if (!added) break;
  }

  return repairDeck(deck, pool);
}

function vanillaRank(id: CardId, deckCounts: ReadonlyMap<CardId, number>): number {
  const count = deckCounts.get(id) ?? 0;
  if (PURE_VANILLA.has(id)) return 0 - (count >= 2 ? 1 : 0);
  if (STARTER_SET.has(id) && count >= 2) return 10 + CARDS[id].cost * 0.1;
  if (STARTER_SET.has(id)) return 20 + (isSpell(id) ? 5 : 0);
  if (isNightCard(id)) return 50;
  return 40;
}

function freshScore(id: CardId): number {
  let score = 0;
  if (!STARTER_SET.has(id)) score += 60;
  if (isNightCard(id)) score += 25;
  if (isSpell(id) && !STARTER_SET.has(id)) score += 20;
  if (ability(id) !== "plain") score += 15;
  if (!PURE_VANILLA.has(id)) score += 10;
  score += Math.max(0, 4 - CARDS[id].cost);
  return score;
}

function buildFreshDeck(
  pool: readonly CardId[],
  currentDeck: readonly CardId[],
): CardId[] {
  const poolSet = new Set(pool);
  const deck: CardId[] = [];
  const counts = new Map<CardId, number>();

  for (const id of currentDeck) {
    if (
      deck.length < 16 &&
      poolSet.has(id) &&
      (counts.get(id) ?? 0) < 2
    ) {
      deck.push(id);
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }

  // Ensure starting point is valid before swapping.
  const base = repairDeck(deck, pool);
  const baseCounts = new Map<CardId, number>();
  for (const id of base) baseCounts.set(id, (baseCounts.get(id) ?? 0) + 1);

  const candidates = pool
    .filter((id) => !STARTER_SET.has(id) && (baseCounts.get(id) ?? 0) === 0)
    .sort((a, b) => {
      const diff = freshScore(b) - freshScore(a);
      if (diff !== 0) return diff;
      return a < b ? -1 : a > b ? 1 : 0;
    });

  for (const incoming of candidates) {
    if ((baseCounts.get(incoming) ?? 0) >= 2) continue;

    // Pick the weakest card in `base` whose replacement keeps the deck valid.
    const removableIndices = base
      .map((card, index) => ({
        card,
        index,
        rank: vanillaRank(card, baseCounts),
      }))
      .filter((entry) => entry.rank < 30)
      .sort((a, b) => a.rank - b.rank || a.index - b.index);

    for (const entry of removableIndices) {
      const trial = [...base];
      trial[entry.index] = incoming;
      if (isValidDeck(trial)) {
        baseCounts.set(entry.card, (baseCounts.get(entry.card) ?? 1) - 1);
        baseCounts.set(incoming, (baseCounts.get(incoming) ?? 0) + 1);
        base[entry.index] = incoming;
        break;
      }
    }
  }

  return repairDeck(base, pool);
}

function repairDeck(initial: readonly CardId[], pool: readonly CardId[]): CardId[] {
  const poolSet = new Set(pool);
  const counts = new Map<CardId, number>();
  const deck: CardId[] = [];

  for (const id of initial) {
    if (deck.length < 16 && poolSet.has(id) && (counts.get(id) ?? 0) < 2) {
      deck.push(id);
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }

  const addOne = (predicate: (id: CardId) => boolean): boolean => {
    for (const id of pool) {
      if ((counts.get(id) ?? 0) < 2 && predicate(id)) {
        deck.push(id);
        counts.set(id, (counts.get(id) ?? 0) + 1);
        return true;
      }
    }
    return false;
  };

  while (deck.length < 16) {
    if (deck.filter(isLowCostCreature).length < 4 && addOne(isLowCostCreature))
      continue;
    if (deck.filter(isCreature).length < 8 && addOne(isCreature)) continue;
    if (!addOne(() => true)) break;
  }

  // Replace non-creatures if creature requirements are not yet met.
  while (deck.filter(isLowCostCreature).length < 4) {
    const replacement = pool.find(
      (id) => isLowCostCreature(id) && (counts.get(id) ?? 0) < 2,
    );
    const victimIdx = deck.findIndex((id) => !isLowCostCreature(id));
    if (!replacement || victimIdx === -1) break;
    const victim = deck[victimIdx]!;
    counts.set(victim, (counts.get(victim) ?? 1) - 1);
    deck[victimIdx] = replacement;
    counts.set(replacement, (counts.get(replacement) ?? 0) + 1);
  }

  while (deck.filter(isCreature).length < 8) {
    const replacement = pool.find(
      (id) => isCreature(id) && (counts.get(id) ?? 0) < 2,
    );
    const victimIdx = deck.findIndex(isSpell);
    if (!replacement || victimIdx === -1) break;
    const victim = deck[victimIdx]!;
    counts.set(victim, (counts.get(victim) ?? 1) - 1);
    deck[victimIdx] = replacement;
    counts.set(replacement, (counts.get(replacement) ?? 0) + 1);
  }

  if (isValidDeck(deck)) return deck;
  return [...STARTER_DECK];
}

/**
 * Builds a valid 16-card deck using only cards from `owned`.
 */
export function buildPresetDeck(
  preset: DeckPresetId,
  owned: readonly CardId[],
  currentDeck: readonly CardId[],
): CardId[] {
  const pool = uniqueOwned(owned);
  if (pool.length < 8) return [...STARTER_DECK];
  if (preset === "fresh") return buildFreshDeck(pool, currentDeck);
  return buildScoredDeck(preset, pool);
}
