import type { Flavor } from "./model.ts";
import { prices } from "./orders.ts";

export type ChapterId = "opening" | "friends" | "savings" | "mystery";
export type Difficulty = 1 | 2 | 3;
export type SpecialRequest = "budget" | "distinct" | "equal";
export type RoundSpec = Readonly<{
  chapter: ChapterId;
  round: 1 | 2 | 3 | 4;
  difficulty: Difficulty;
  title: string;
  orders: readonly Readonly<{
    customer: "panda" | "kitten" | "rabbit" | "fox";
    wanted: Readonly<Record<Flavor, number>>;
    special?: SpecialRequest;
    budget?: number;
    minBuns?: number;
  }>[];
}>;

type Recipe = Readonly<Record<Flavor, number>>;
type RoundLevelRecipes = readonly [RoundRecipes, RoundRecipes, RoundRecipes];
type RoundRecipes = readonly Recipe[];
const r = (mango: number, blueberry: number, matcha = 0): Recipe => ({ mango, blueberry, matcha });

// Each round has three authored ticket sets. Difficulty 3 retains the original two 12-coin tickets.
const recipes: Readonly<Record<ChapterId, readonly [RoundLevelRecipes, RoundLevelRecipes, RoundLevelRecipes, RoundLevelRecipes]>> = {
  opening: [
    [[r(1, 0)], [r(2, 1)], [r(2, 2)]],
    [[r(1, 1)], [r(1, 1, 1)], [r(2, 1, 1)]],
    [[r(1, 1)], [r(2, 0, 1)], [r(2, 0, 2)]],
    [[r(0, 1)], [r(1, 2)], [r(2, 2)]],
  ],
  friends: [
    [[r(1, 0), r(0, 1)], [r(2, 1), r(1, 1, 1)], [r(3, 2), r(2, 1, 1)]],
    [[r(1, 1), r(1, 0)], [r(2, 1), r(1, 2), r(1, 0)], [r(2, 1, 1), r(1, 2, 1), r(2, 1)]],
    [[r(1, 1), r(0, 1)], [r(1, 1, 1), r(2, 1), r(1, 0)], [r(2, 1, 1), r(2, 2), r(1, 2)]],
    [[r(1, 0), r(1, 1)], [r(2, 1), r(1, 1, 1)], [r(2, 2), r(2, 1, 1), r(1, 2)]],
  ],
  savings: [
    [[r(1, 0)], [r(2, 1)], [r(3, 1)]],
    [[r(0, 1)], [r(1, 2)], [r(2, 1, 1)]],
    [[r(2, 0)], [r(1, 1)], [r(2, 2)]],
    [[r(1, 0)], [r(3, 0)], [r(3, 2)]],
  ],
  mystery: [
    [[r(1, 0)], [r(1, 1)], [r(2, 1)]],
    [[r(0, 1)], [r(2, 1)], [r(3, 2)]],
    [[r(1, 1)], [r(2, 2)], [r(3, 3)]],
    [[r(1, 0)], [r(2, 1)], [r(2, 2, 1)]],
  ],
};
const people = ["panda", "kitten", "rabbit", "fox"] as const;
const names: Readonly<Record<ChapterId, readonly string[]>> = {
  opening: ["Pierwszy kęs", "Mieszanka smaków", "Zielona niespodzianka", "Jagodowy finał"],
  friends: ["Wspólny stół", "Pora na dokładkę", "Trzy pudełka", "Uczta przyjaciół"],
  savings: ["Monety do skarbonki", "Drobna reszta", "Pełna kieszeń", "Złota dostawa"],
  mystery: ["Prośba smakosza", "Tajemniczy budżet", "Równe porcje", "Ostatnia zagadka"],
};
export const caps: Readonly<Record<Difficulty, number>> = { 1: 5, 2: 10, 3: 20 };
const customerFor = (index: number) => people[index % people.length]!;
const priceOf = (wanted: Recipe) => (Object.keys(prices) as Flavor[]).reduce((n, flavor) => n + prices[flavor] * wanted[flavor], 0);
const mysteryRequests: readonly SpecialRequest[] = ["budget", "distinct", "equal", "budget"];

export const chapters = [
  { id: "opening", title: "Wielkie otwarcie", gift: "Szyld", symbol: "sign", description: "Panda zaprasza na pierwsze zamówienia." },
  { id: "friends", title: "Przyjaciele na obiedzie", gift: "Chorągiewki", symbol: "bunting", description: "Połącz zamówienia nawet trójki gości." },
  { id: "savings", title: "Pełna skarbonka", gift: "Skarbonka", symbol: "piggy", description: "Po dostawie policz i wydaj resztę." },
  { id: "mystery", title: "Tajemniczy smakosz", gift: "Złote bao", symbol: "gold-bao", description: "Odczytaj prośbę i zaproponuj smakowity zestaw." },
] as const;

export function getRound(chapter: ChapterId, round: 1 | 2 | 3 | 4, difficulty: Difficulty): RoundSpec {
  const authored = recipes[chapter][round - 1]![difficulty - 1]!;
  const special = chapter === "mystery"
    ? difficulty === 1 ? "budget" : mysteryRequests[(round - 1) % mysteryRequests.length]!
    : undefined;
  const mysteryBudget = difficulty === 1 ? ([3, 5, 5, 5] as const)[round - 1]! : caps[difficulty];
  const minBuns = chapter === "mystery" ? ([
    [1, 2, 1, 2], [1, 3, 2, 2], [1, 3, 2, 2],
  ] as const)[difficulty - 1]![round - 1]! : undefined;
  const orders = authored.map((wanted, index) => ({
    customer: chapter === "mystery" ? "fox" : chapter === "opening" || chapter === "savings" ? "panda" : customerFor(index),
    // Mystery requests begin empty so the player invents the recipe; the brief is never an answer key.
    wanted: special ? r(0, 0) : wanted,
    ...(special ? { special, budget: mysteryBudget, minBuns: minBuns! } : {}),
  }));
  const spec = { chapter, round, difficulty, title: names[chapter][round - 1]!, orders } as const;
  for (const order of spec.orders) {
    if (priceOf(order.wanted) > caps[difficulty]) throw new Error(`${chapter}/${round}/${difficulty}: transaction exceeds ${caps[difficulty]}`);
  }
  return spec;
}

export const allRoundVariants: readonly RoundSpec[] = chapters.flatMap((c) =>
  [1, 2, 3, 4].flatMap((round) => ([1, 2, 3] as const).map((difficulty) => getRound(c.id, round as 1 | 2 | 3 | 4, difficulty))),
);

export function validateCatalog(): readonly string[] {
  const errors: string[] = [];
  if (allRoundVariants.length !== 48) errors.push(`expected 48 variants, got ${allRoundVariants.length}`);
  for (const spec of allRoundVariants) {
    if (spec.chapter === "savings" && spec.orders.some((order) => priceOf(order.wanted) >= caps[spec.difficulty])) errors.push(`${spec.chapter}/${spec.round}/${spec.difficulty}: change must be positive`);
    if (!spec.orders.length || spec.orders.length > 3) errors.push(`${spec.chapter}/${spec.round}/${spec.difficulty}: guest count`);
    for (const order of spec.orders) {
      if (priceOf(order.wanted) > caps[spec.difficulty]) errors.push(`${spec.chapter}/${spec.round}/${spec.difficulty}: price cap`);
      if (spec.chapter === "mystery" && !order.special) errors.push(`${spec.chapter}/${spec.round}/${spec.difficulty}: missing request`);
      if (spec.chapter === "mystery" && Object.values(order.wanted).some(Boolean)) errors.push(`${spec.chapter}/${spec.round}/${spec.difficulty}: proposal answer leaked`);
      if (spec.chapter === "mystery" && countProposals(order) < 2) errors.push(`${spec.chapter}/${spec.round}/${spec.difficulty}: fewer than two proposals`);
    }
  }
  return errors;
}

export function countProposals(order: RoundSpec["orders"][number]): number {
  if (!order.special || order.budget === undefined) return 0;
  let count = 0;
  for (let mango = 0; mango <= 10; mango++) for (let blueberry = 0; blueberry <= 10; blueberry++) for (let matcha = 0; matcha <= 10; matcha++) {
    if (mango + blueberry + matcha < (order.minBuns ?? 1)) continue;
    if (mango * prices.mango + blueberry * prices.blueberry + matcha * prices.matcha > order.budget) continue;
    if (order.special === "distinct" && [mango, blueberry, matcha].filter((n) => n > 0).length < 2) continue;
    if (order.special === "equal" && (!mango || mango !== blueberry)) continue;
    count++;
  }
  return count;
}
