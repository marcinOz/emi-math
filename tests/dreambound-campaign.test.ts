import { test } from "node:test";
import assert from "node:assert/strict";
import { createDuel, reduceDuel } from "../src/dreambound/engine.ts";
import {
  newCampaign,
  chooseReward,
  settleDuel,
  materialize,
  REGULAR_PATTERNS,
  CHAPTER1_DREAM_PATTERNS,
  DREAM_PATTERNS,
  isOpen,
  regionOf,
} from "../src/dreambound/campaign.ts";
import { DREAM_CARDS, DREAM_SPELLS } from "../src/dreambound/catalog.ts";
import { CARDS } from "../src/dreambound/engine.ts";
import {
  emptyBook,
  writeActiveDuel,
  writeActiveCampaign,
  loadBook,
  claimEmptySlot,
  type SaveStorage,
} from "../src/saves.ts";
import { emptySave } from "../src/festival.ts";

function memory(): SaveStorage {
  const values = new Map<string, string>();
  return {
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => {
      values.set(k, v);
    },
  };
}
test("Mimi victory is saved with reward, survives reload and can be claimed once", () => {
  const storage = memory(),
    save = emptySave();
  let book = claimEmptySlot(emptyBook(), 0, storage)!;
  const duel = {
    ...createDuel(1),
    duelId: "duel-1",
    phase: "finished" as const,
    winner: "emi" as const,
  };
  book = writeActiveDuel(book, save, duel, storage);
  book = loadBook(storage);
  let c = book.slots[0]!.dreamboundCampaign!;
  assert.equal(c.owned.length, 13);
  assert.deepEqual(c.defeated, ["mimi"]);
  assert.equal(c.pending.length, 1);
  assert.deepEqual(settleDuel(c, duel), c);
  const reward = c.pending[0]!;
  const selected = reward.cards![0]!;
  c = chooseReward(c, reward.id, selected);
  book = writeActiveCampaign(book, save, c, storage);
  book = loadBook(storage);
  c = book.slots[0]!.dreamboundCampaign!;
  assert.equal(c.owned.length, 14);
  assert.equal(c.pending.length, 0);
  assert.equal(chooseReward(c, reward.id, selected), c);
  book = writeActiveDuel(book, save, duel, storage);
  assert.equal(book.slots[0]!.dreamboundCampaign!.pending.length, 0);
  book = claimEmptySlot(book, 1, storage)!;
  assert.equal(
    loadBook(storage).slots[1]!.dreamboundCampaign!.owned.length,
    12,
  );
});
test("first chapter rewards quickly offer new spells and every dream card is reachable", () => {
  assert.equal(Object.keys(CARDS).length, 96);
  assert.equal(DREAM_PATTERNS.length, 18);
  assert.equal(CHAPTER1_DREAM_PATTERNS.length, 8);
  const first = settleDuel(newCampaign(), {
    ...createDuel(7),
    duelId: "mimi-dream",
    phase: "finished",
    winner: "emi",
  });
  assert.ok(first.pending[0]?.cards?.some((id) => (DREAM_SPELLS as readonly string[]).includes(id)));
  for (const id of DREAM_PATTERNS) {
    assert.ok(Object.hasOwn(DREAM_CARDS, id), id);
    assert.ok(regionOf(id), id);
    assert.ok(CARDS[id].cost >= 1, id);
  }
});
test("legacy finished and training do not manufacture rewards", () => {
  const c = newCampaign(),
    state = createDuel(5);
  assert.equal(
    settleDuel(c, { ...state, phase: "finished", winner: "emi" }),
    c,
  );
  assert.equal(
    settleDuel(c, {
      ...state,
      duelId: "training",
      tutorial: true,
      phase: "finished",
      winner: "emi",
    }),
    c,
  );
});
test("Mimi buffs existing allies and undo restores them; kitten shield blocks snowflake", () => {
  let state = createDuel(7);
  state.players.emi.hand = ["mimi"];
  state.energy = 3;
  state.players.emi.lanes[0] = [
    { card: "bee", power: 1, shield: false, moved: false },
  ];
  state = reduceDuel(state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
  }).state;
  assert.equal(state.players.emi.lanes[0]![0]!.power, 2);
  state = reduceDuel(state, { type: "undo", player: "emi" }).state;
  assert.equal(state.players.emi.lanes[0]![0]!.power, 1);
  state.players.emi.hand = ["kitten"];
  state.energy = 2;
  state = reduceDuel(state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 1,
  }).state;
  assert.equal(state.players.emi.lanes[1]![0]!.shield, true);
  state.currentPlayer = "mimi";
  state.players.mimi.hand = ["snowflake"];
  state.energy = 2;
  state = reduceDuel(state, {
    type: "play",
    player: "mimi",
    cardIndex: 0,
    lane: 1,
    target: { player: "emi", lane: 1, index: 0 },
  }).state;
  assert.equal(state.players.emi.lanes[1]![0]!.power, 2);
  assert.equal(state.players.emi.lanes[1]![0]!.shield, false);
});
test("failed writes retain the previous offer and deck in memory", async () => {
  const { writeActiveDeck } = await import("../src/saves.ts");
  const storage = memory(),
    save = emptySave();
  let book = claimEmptySlot(emptyBook(), 0, storage)!;
  book = writeActiveDuel(
    book,
    save,
    { ...createDuel(1), duelId: "save-full", phase: "finished", winner: "emi" },
    storage,
  );
  const c = book.slots[0]!.dreamboundCampaign!;
  const failing: SaveStorage = {
    getItem: storage.getItem,
    setItem: () => {
      throw new Error("full");
    },
  };
  assert.equal(
    writeActiveCampaign(
      book,
      save,
      chooseReward(c, c.pending[0]!.id, c.pending[0]!.cards![0]!),
      failing,
    ),
    book,
  );
  const deck = [...(await import("../src/dreambound/engine.ts")).STARTER_DECK];
  deck[0] = "kitten";
  assert.equal(writeActiveDeck(book, save, deck, failing), book);
  assert.equal(
    loadBook(storage).slots[0]!.dreamboundCampaign!.pending.length,
    1,
  );
});

test("loss fragments, queued offers and shared success are settled once", () => {
  const base = createDuel(1);
  let c = newCampaign();
  const finished = (id: string, winner: "emi" | "mimi" | "shared") => ({
    ...base,
    duelId: id,
    phase: "finished" as const,
    winner,
  });
  c = settleDuel(c, finished("loss1", "mimi"));
  assert.equal(c.fragment, 1);
  assert.equal(c.pending.length, 0);
  c = settleDuel(c, finished("win", "emi"));
  assert.equal(c.pending.length, 1);
  assert.equal(c.fragment, 1);
  c = settleDuel(c, finished("loss2", "mimi"));
  assert.equal(c.fragment, 0);
  assert.equal(c.pending.length, 2);
  assert.equal(c.pending[1]!.cards, undefined);
  const first = c.pending[0]!;
  c = chooseReward(c, first.id, first.cards![0]!);
  assert.ok(c.pending[0]!.cards);
  assert.ok(!c.pending[0]!.cards!.includes(first.cards![0]!));
  assert.equal(chooseReward(c, first.id, first.cards![0]!), c);
  const shared = settleDuel(newCampaign(), finished("shared", "shared"));
  assert.equal(shared.pending.length, 1);
  assert.equal(shared.defeated.length, 0);
});
test("all pool sizes yield distinct choices and gold fallback; map thresholds use seals", () => {
  for (let remaining = 0; remaining <= REGULAR_PATTERNS.length; remaining++) {
    const base = newCampaign();
    base.owned.push(...REGULAR_PATTERNS.slice(remaining));
    base.pending = [{ id: "offer", opponent: "mimi", seed: 42 }];
    const c = materialize(base);
    if (remaining === 1) {
      assert.equal(c.pending.length, 0);
      assert.ok(c.owned.includes(REGULAR_PATTERNS[0]!));
      continue;
    }
    const offer = c.pending[0]!;
    assert.equal(
      new Set(offer.cards).size,
      Math.min(3, remaining || base.owned.length),
    );
    assert.equal(Boolean(offer.gold), remaining === 0);
    if (remaining) assert.ok(offer.cards!.every((id) => !c.owned.includes(id)));
  }
  const c = newCampaign();
  assert.equal(isOpen(c, "bubu"), false);
  c.defeated.push("mimi");
  assert.equal(isOpen(c, "bubu"), true);
  assert.equal(isOpen(c, "nori"), false);
  c.defeated.push("bubu");
  assert.equal(isOpen(c, "nori"), false);
  assert.equal(isOpen(c, "luna"), false);
  c.defeated.push("piko");
  assert.equal(isOpen(c, "nori"), true);
  c.defeated.push("yuki", "nori");
  assert.equal(isOpen(c, "luna"), true);
  c.owned = [...new Set([...c.owned, ...REGULAR_PATTERNS])];
  c.golden = [...c.owned];
  c.pending = [{ id: "none", opponent: null, seed: 1 }];
  assert.equal(materialize(c).pending.length, 0);
});
test("Yuki weakens once on entry, respects shield, removal and undo", () => {
  const state = createDuel(2);
  state.energy = 3;
  state.players.emi.hand = ["yuki"];
  state.players.mimi.lanes[0] = [
    { card: "bee", power: 1, shield: false, moved: false },
    { card: "panda", power: 4, shield: true, moved: false },
    { card: "rabbit", power: 3, shield: false, moved: false },
  ];
  const action = {
    type: "play" as const,
    player: "emi" as const,
    cardIndex: 0,
    lane: 0,
  };
  const next = reduceDuel(state, action).state;
  assert.deepEqual(
    next.players.mimi.lanes[0]!.map((c) => [c.card, c.power, c.shield]),
    [
      ["panda", 4, false],
      ["rabbit", 2, false],
    ],
  );
  assert.ok(next.players.mimi.discard.includes("bee"));
  assert.deepEqual(
    reduceDuel(next, { type: "undo", player: "emi" }).state.players,
    state.players,
  );
  state.players.emi.lanes[0] = [0, 1, 2].map(() => ({
    card: "bee",
    power: 1,
    shield: false,
    moved: false,
  }));
  assert.equal(reduceDuel(state, action).state, state);
});
test("Aura grows when a legal allied spell is cast and undo restores both effects", () => {
  const state = createDuel(2);
  state.energy = 1;
  state.players.emi.hand = ["apple"];
  state.players.emi.lanes[0] = [
    { card: "aura", power: 3, shield: false, moved: false },
  ];
  const next = reduceDuel(state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
    target: { player: "emi", lane: 0, index: 0 },
  }).state;
  assert.equal(next.players.emi.lanes[0]![0]!.power, 6);
  assert.deepEqual(
    reduceDuel(next, { type: "undo", player: "emi" }).state.players,
    state.players,
  );
});
test("all opponents have legal decks and survive a duel round trip", async () => {
  const { OPPONENT_IDS, opponentDeck, isValidDeck, parseDuel } =
    await import("../src/dreambound/engine.ts");
  for (const id of OPPONENT_IDS) {
    assert.equal(isValidDeck(opponentDeck(id)), true, id);
    const duel = createDuel(123, undefined, id);
    assert.equal(parseDuel(duel)?.opponent, id);
  }
});
test("accelerated campaign reaches 56 patterns and 56 gold without duplicates", async () => {
  const { OPPONENT_IDS } = await import("../src/dreambound/engine.ts");
  let c = newCampaign(),
    index = 0;
  for (const opponent of OPPONENT_IDS.filter((id) => !["rudek", "salamandra", "lunetka", "wydra", "rosiczka", "borsuk", "kruk", "labedz", "rys", "strazniczka"].includes(id))) {
    c = settleDuel(c, {
      ...createDuel(index + 1, undefined, opponent),
      duelId: `first-${index++}`,
      phase: "finished",
      winner: "emi",
    });
    while (c.pending.length) {
      const offer = c.pending[0]!;
      c = chooseReward(c, offer.id, offer.cards![0]!);
    }
  }
  while (c.owned.length < 56) {
    c = settleDuel(c, {
      ...createDuel(index + 1),
      duelId: `pattern-${index++}`,
      phase: "finished",
      winner: "emi",
    });
    const offer = c.pending[0];
    if (offer) {
      assert.equal(Boolean(offer.gold), false);
      c = chooseReward(c, offer.id, offer.cards![0]!);
    }
  }
  assert.equal(new Set(c.owned).size, 56);
  while (c.golden.length < 56) {
    c = settleDuel(c, {
      ...createDuel(index + 1),
      duelId: `gold-${index++}`,
      phase: "finished",
      winner: "emi",
    });
    const offer = c.pending[0];
    if (offer) {
      assert.equal(offer.gold, true);
      c = chooseReward(c, offer.id, offer.cards![0]!);
    }
  }
  assert.equal(new Set(c.golden).size, 56);
  c = settleDuel(c, {
    ...createDuel(index + 1),
    duelId: "exhausted",
    phase: "finished",
    winner: "emi",
  });
  assert.equal(c.pending.length, 0);
});

test("all 720 middle-realm orders enforce first, second and final gates", async () => {
  const { FIRST_REALMS, SECOND_REALMS, sealCount, missingSeals } =
    await import("../src/dreambound/campaign.ts");
  const ids = [...FIRST_REALMS, ...SECOND_REALMS];
  const permutations = (items: typeof ids): (typeof ids)[] =>
    items.length
      ? items.flatMap((id, i) =>
          permutations(items.filter((_, j) => i !== j)).map((t) => [id, ...t]),
        )
      : [[]];
  for (const order of permutations(ids)) {
    const c = newCampaign();
    assert.equal(sealCount(c), 0);
    assert.equal(isOpen(c, "bubu"), false);
    c.defeated.push("mimi");
    let played = 0;
    for (const id of order) {
      const firstCount = c.defeated.filter((x) =>
        FIRST_REALMS.includes(x),
      ).length;
      assert.equal(isOpen(c, id), FIRST_REALMS.includes(id) || firstCount >= 2);
      assert.equal(isOpen(c, "luna"), played >= 4);
      assert.equal(missingSeals(c, "luna"), Math.max(0, 4 - played));
      c.defeated.push(id);
      played++;
      assert.equal(sealCount(c), played);
    }
    c.defeated.push("luna");
    assert.equal(sealCount(c), 6);
  }
});
test("every shortest valid route reaches 24 patterns after Luna", () => {
  const middle = ["bubu", "piko", "yuki", "nori", "aura", "iskierka"] as const;
  let routes = 0;
  function visit(c: ReturnType<typeof newCampaign>, depth: number): void {
    if (depth === 4) {
      assert.equal(isOpen(c, "luna"), true);
      let final = settleDuel(c, {
        ...createDuel(100, undefined, "luna"),
        duelId: `luna-${routes}`,
        phase: "finished",
        winner: "emi",
      });
      const offer = final.pending[0]!;
      final = chooseReward(final, offer.id, offer.cards![0]!);
      assert.equal(final.owned.length, 24);
      routes++;
      return;
    }
    for (const id of middle) {
      if (c.defeated.includes(id) || !isOpen(c, id)) continue;
      let next = settleDuel(c, {
        ...createDuel(depth + 2, undefined, id),
        duelId: `${id}-${depth}`,
        phase: "finished",
        winner: "emi",
      });
      const offer = next.pending[0]!;
      next = chooseReward(next, offer.id, offer.cards![0]!);
      visit(next, depth + 1);
    }
  }
  let c = settleDuel(newCampaign(), {
    ...createDuel(1),
    duelId: "mimi-start",
    phase: "finished",
    winner: "emi",
  });
  const offer = c.pending[0]!;
  c = chooseReward(c, offer.id, offer.cards![0]!);
  visit(c, 0);
  assert.ok(routes > 0);
});
test("Nori boosts allies by two and Luna combines a boost with a shield", () => {
  for (const [id, expected, shield] of [
    ["nori", 3, false],
    ["luna", 2, true],
  ] as const) {
    const s = createDuel(1);
    s.energy = 4;
    s.players.emi.hand = [id];
    s.players.emi.lanes[0] = [
      { card: "bee", power: 1, shield: false, moved: false },
    ];
    const after = reduceDuel(s, {
      type: "play",
      player: "emi",
      cardIndex: 0,
      lane: 0,
    }).state;
    assert.equal(after.players.emi.lanes[0]![0]!.power, expected);
    assert.equal(after.players.emi.lanes[0]![1]!.shield, shield);
  }
});
test("new signature becomes eligible for gold after previous gold pool is exhausted", () => {
  let c = newCampaign();
  c.owned.push(...REGULAR_PATTERNS);
  c.golden = [...c.owned];
  c = settleDuel(c, {
    ...createDuel(1),
    duelId: "new-signature",
    phase: "finished",
    winner: "emi",
  });
  assert.ok(c.owned.includes("mimi"));
  assert.ok(c.golden.includes("mimi"));
  assert.equal(c.pending.length, 0);
});
