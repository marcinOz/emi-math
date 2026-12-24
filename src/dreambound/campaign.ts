import {
  CARDS,
  STARTER_DECK,
  OPPONENT_IDS,
  type CardId,
  type OpponentId,
  type State,
} from "./engine.ts";
import { EXPANSION } from "./catalog.ts";

export const STARTER_PATTERNS = [...new Set(STARTER_DECK)];
export const FIRST_CHOICES: CardId[] = ["cupcake", "kitten", "butterfly"];
export const SIGNATURES: CardId[] = [...OPPONENT_IDS];
export const REGULAR_PATTERNS: CardId[] = [
  ...FIRST_CHOICES,
  ...(Object.keys(EXPANSION).filter(
    (id) => !SIGNATURES.includes(id as CardId),
  ) as CardId[]),
];
export interface Reward {
  id: string;
  opponent: OpponentId | null;
  seed: number;
  cards?: CardId[];
  gold?: boolean;
  signature?: boolean;
}
export interface Campaign {
  version: 1;
  owned: CardId[];
  golden: CardId[];
  newCards: CardId[];
  defeated: OpponentId[];
  fragment: number;
  settled: string[];
  pending: Reward[];
}
export function newCampaign(): Campaign {
  return {
    version: 1,
    owned: [...STARTER_PATTERNS],
    golden: [],
    newCards: [],
    defeated: [],
    fragment: 0,
    settled: [],
    pending: [],
  };
}
export const FIRST_REALMS: readonly OpponentId[] = ["bubu", "piko", "yuki"];
export const SECOND_REALMS: readonly OpponentId[] = [
  "nori",
  "aura",
  "iskierka",
];
export function sealCount(c: Campaign): number {
  return c.defeated.filter((id) =>
    [...FIRST_REALMS, ...SECOND_REALMS].includes(id),
  ).length;
}
export function missingSeals(c: Campaign, id: OpponentId): number {
  if (id === "mimi") return 0;
  if (FIRST_REALMS.includes(id)) return c.defeated.includes("mimi") ? 0 : 1;
  if (SECOND_REALMS.includes(id))
    return Math.max(
      0,
      2 - c.defeated.filter((x) => FIRST_REALMS.includes(x)).length,
    );
  return Math.max(0, 4 - sealCount(c));
}
export function isOpen(c: Campaign, id: OpponentId): boolean {
  return missingSeals(c, id) === 0;
}
export function regionOf(id: CardId): OpponentId | null {
  if (FIRST_CHOICES.includes(id)) return "mimi";
  return Object.hasOwn(EXPANSION, id)
    ? EXPANSION[id as keyof typeof EXPANSION].source
    : null;
}
function shuffled<T>(items: T[], seed: number): T[] {
  const result = [...items];
  let rng = seed >>> 0;
  for (let i = result.length - 1; i > 0; i--) {
    rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
    const j = rng % (i + 1);
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}
/** Only the head offer is fixed. Later choices are generated after the previous selection. */
export function materialize(c: Campaign): Campaign {
  if (!c.pending.length || c.pending[0]!.cards?.length) return c;
  const head = c.pending[0]!;
  const pool = REGULAR_PATTERNS.filter((id) => !c.owned.includes(id));
  let cards: CardId[],
    gold = false;
  if (pool.length) {
    const local = shuffled(
      pool.filter((id) => regionOf(id) === head.opponent),
      head.seed,
    ).slice(0, 2);
    cards = [
      ...local,
      ...shuffled(
        pool.filter((id) => !local.includes(id)),
        head.seed ^ 0x9e3779b9,
      ),
    ].slice(0, 3);
  } else {
    gold = true;
    cards = shuffled(
      c.owned.filter((id) => !c.golden.includes(id)),
      head.seed,
    ).slice(0, 3);
  }
  if (!cards.length) return materialize({ ...c, pending: c.pending.slice(1) });
  if (cards.length === 1) {
    const card = cards[0]!;
    return materialize({
      ...c,
      ...(gold
        ? {
            golden: [...c.golden, card],
            newCards: [...new Set([...c.newCards, card])],
          }
        : { owned: [...c.owned, card], newCards: [...c.newCards, card] }),
      pending: c.pending.slice(1),
    });
  }
  return { ...c, pending: [{ ...head, cards, gold }, ...c.pending.slice(1)] };
}
export function parseCampaign(value: unknown): Campaign {
  if (!value || typeof value !== "object" || (value as Campaign).version !== 1)
    return newCampaign();
  const c = value as Campaign;
  const cards = (a: unknown): CardId[] =>
    Array.isArray(a)
      ? [
          ...new Set(
            a.filter(
              (x): x is CardId =>
                typeof x === "string" && Object.hasOwn(CARDS, x),
            ),
          ),
        ]
      : [];
  const owned = [...new Set([...STARTER_PATTERNS, ...cards(c.owned)])];
  const pending: Reward[] = Array.isArray(c.pending)
    ? c.pending
        .filter((p) => p && typeof p.id === "string")
        .map((p) => ({
          id: p.id,
          opponent: OPPONENT_IDS.includes(p.opponent as OpponentId)
            ? p.opponent
            : null,
          seed: Number.isInteger(p.seed) ? p.seed >>> 0 : 1,
          ...(cards(p.cards).length ? { cards: cards(p.cards) } : {}),
          ...(p.gold === true ? { gold: true } : {}),
          ...(p.signature === true ? { signature: true } : {}),
        }))
    : [];
  return materialize({
    version: 1,
    owned,
    golden: cards(c.golden).filter((id) => owned.includes(id)),
    newCards: cards(c.newCards).filter((id) => owned.includes(id)),
    defeated: Array.isArray(c.defeated)
      ? [
          ...new Set(
            c.defeated.filter((x): x is OpponentId => OPPONENT_IDS.includes(x)),
          ),
        ]
      : [],
    fragment:
      Number.isSafeInteger(c.fragment) && c.fragment >= 0
        ? Math.min(c.fragment, 1)
        : 0,
    settled: Array.isArray(c.settled)
      ? [
          ...new Set(
            c.settled.filter((x): x is string => typeof x === "string"),
          ),
        ]
      : [],
    pending,
  });
}
export function settleDuel(c: Campaign, state: State): Campaign {
  if (
    state.tutorial ||
    state.phase !== "finished" ||
    !state.duelId ||
    c.settled.includes(state.duelId)
  )
    return c;
  const next = structuredClone(c),
    opponent = state.opponent ?? "mimi";
  next.settled.push(state.duelId);
  if (state.winner === "emi") {
    const first = !next.defeated.includes(opponent);
    if (first) {
      next.defeated.push(opponent);
      if (!next.owned.includes(opponent)) {
        next.owned.push(opponent);
        next.newCards.push(opponent);
      }
    }
    next.pending.push({
      id: state.duelId,
      opponent,
      seed: state.rng,
      signature: first,
    });
  } else if (state.winner === "shared")
    next.pending.push({ id: state.duelId, opponent: null, seed: state.rng });
  else if (state.winner === "mimi") {
    next.fragment++;
    if (next.fragment >= 2) {
      next.fragment -= 2;
      next.pending.push({ id: state.duelId, opponent: null, seed: state.rng });
    }
  }
  return materialize(next);
}
export function chooseReward(
  c: Campaign,
  rewardId: string,
  card: CardId,
): Campaign {
  const reward = c.pending[0];
  if (!reward || reward.id !== rewardId || !reward.cards?.includes(card))
    return c;
  if (
    reward.gold
      ? !c.owned.includes(card) || c.golden.includes(card)
      : c.owned.includes(card)
  )
    return c;
  return materialize({
    ...c,
    ...(reward.gold
      ? {
          golden: [...c.golden, card],
          newCards: [...new Set([...c.newCards, card])],
        }
      : { owned: [...c.owned, card], newCards: [...c.newCards, card] }),
    pending: c.pending.slice(1),
  });
}
