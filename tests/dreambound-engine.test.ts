import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  createDuel,
  createTutorial,
  legalActions,
  reduceDuel,
  chooseAiAction,
  parseDuel,
  manaLimit,
  type Action,
  type State,
  type CreatureId,
} from "../src/dreambound/engine.ts";
const play = (s: State, card: string, extra: Record<string, unknown> = {}) => {
  const a = legalActions(s, s.currentPlayer).find(
    (a) =>
      a.type === "play" &&
      s.players[a.player].hand[a.cardIndex] === card &&
      Object.entries(extra).every(
        ([k, v]) =>
          JSON.stringify((a as unknown as Record<string, unknown>)[k]) ===
          JSON.stringify(v),
      ),
  );
  assert.ok(a, `no legal ${card}`);
  return reduceDuel(s, a).state;
};
const c = (card: CreatureId, power: number, shield = false) => ({
  card,
  power,
  shield,
  moved: false,
});
test("seeded setup, save validation and illegal actions", () => {
  const a = createDuel(42);
  assert.deepEqual(a, createDuel(42));
  assert.notDeepEqual(a, createDuel(43));
  assert.equal(a.players.emi.hand.length, 5);
  assert.equal(a.players.mimi.hand.length, 4);
  assert.deepEqual(parseDuel(JSON.parse(JSON.stringify(a))), a);
  assert.equal(parseDuel({ ...a, version: 2 }), null);
  assert.equal(reduceDuel(a, { type: "end", player: "mimi" }).state, a);
});
test("card effects, shield, cake distribution and undo", () => {
  let s = createDuel(1);
  s.energy = 10;
  s.players.emi.hand = ["fox", "cake", "mirror", "snowflake"];
  s.players.emi.lanes[0] = [c("bee", 1), c("rabbit", 3)];
  s.players.mimi.lanes[0] = [c("panda", 4, true)];
  s = play(s, "fox");
  assert.deepEqual(
    s.players.emi.lanes[0]!.map((x) => x.power),
    [2, 4, 2],
  );
  const cake = legalActions(s, "emi").find(
    (a) =>
      a.type === "play" &&
      s.players.emi.hand[a.cardIndex] === "cake" &&
      a.targets?.map((t) => t.index).join(",") === "0,0,0,1",
  );
  assert.ok(cake);
  const before = structuredClone(s);
  s = reduceDuel(s, cake).state;
  assert.deepEqual(
    s.players.emi.lanes[0]!.map((x) => x.power),
    [5, 5, 2],
  );
  s = reduceDuel(s, { type: "undo", player: "emi" }).state;
  assert.deepEqual(s.players, before.players);
  assert.equal(s.energy, before.energy);
  s = play(s, "mirror", { target: { player: "emi", lane: 0, index: 1 } });
  assert.equal(s.players.emi.lanes[0]![1]!.power, 7);
  s = play(s, "snowflake");
  assert.equal(s.players.mimi.lanes[0]![0]!.power, 4);
  assert.equal(s.players.mimi.lanes[0]![0]!.shield, false);
});
test("frog moves once, retreat and undo boundaries", () => {
  let s = createDuel(2);
  s.players.emi.lanes[0] = [c("frog", 2)];
  s = reduceDuel(s, {
    type: "move",
    player: "emi",
    fromLane: 0,
    index: 0,
    toLane: 1,
  }).state;
  assert.equal(
    legalActions(s, "emi").some((a) => a.type === "move"),
    false,
  );
  s = reduceDuel(s, {
    type: "retreat",
    player: "emi",
    lane: 1,
    index: 0,
  }).state;
  assert.equal(s.players.emi.discard.at(-1), "frog");
  s = reduceDuel(s, { type: "end", player: "emi" }).state;
  assert.equal(s.history.length, 0);
  assert.equal(s.currentPlayer, "mimi");
});
test("complete deterministic AI games and tutorial terminate", () => {
  for (const initial of [createDuel(12), createTutorial()]) {
    let s = initial;
    let steps = 0;
    while (s.phase !== "finished" && steps++ < 500) {
      const a = chooseAiAction(s, steps);
      assert.ok(a);
      assert.deepEqual(a, chooseAiAction(s, steps));
      s = reduceDuel(s, a as Action).state;
      assert.ok(parseDuel(s));
    }
    assert.equal(s.phase, "finished");
    assert.ok(steps < 500);
  }
});

test("all creature powers, apple, snowflake removal, and shuffled cake taps", () => {
  for (const [card, power] of [
    ["bee", 1],
    ["chicken", 1],
    ["rabbit", 3],
    ["frog", 2],
    ["dragon", 2],
    ["panda", 4],
    ["fox", 2],
    ["bear", 6],
  ] as const) {
    let s = createDuel(1);
    s.energy = 10;
    s.players.emi.hand = [card];
    s = play(s, card);
    assert.equal(s.players.emi.lanes[0]![0]!.power, power);
  }
  let s = createDuel(1);
  s.energy = 10;
  s.players.emi.hand = ["apple", "snowflake", "cake"];
  s.players.emi.lanes[0] = [c("bee", 1)];
  s.players.emi.lanes[1] = [c("rabbit", 3)];
  s.players.mimi.lanes[0] = [c("bee", 1)];
  s = play(s, "apple");
  assert.equal(s.players.emi.lanes[0]![0]!.power, 3);
  s = play(s, "snowflake");
  assert.equal(s.players.mimi.lanes[0]!.length, 0);
  assert.deepEqual(s.players.mimi.discard, ["bee"]);
  const targets = [
    { player: "emi" as const, lane: 1, index: 0 },
    { player: "emi" as const, lane: 0, index: 0 },
    { player: "emi" as const, lane: 1, index: 0 },
    { player: "emi" as const, lane: 0, index: 0 },
  ];
  s = reduceDuel(s, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 1,
    targets,
  }).state;
  assert.equal(s.players.emi.lanes[0]![0]!.power, 5);
  assert.equal(s.players.emi.lanes[1]![0]!.power, 5);
});
test("act scoring grows chicken and tied regulation starts fixed tiebreak", () => {
  let s = createDuel(1);
  s.round = 3;
  s.turnsThisRound = 1;
  s.currentPlayer = "mimi";
  s.initiative = "emi";
  s.players.emi.lanes[0] = [c("chicken", 1)];
  s.players.mimi.lanes[1] = [c("bear", 6)];
  s = reduceDuel(s, { type: "end", player: "mimi" }).state;
  assert.deepEqual(s.scores, { emi: 1, mimi: 1 });
  assert.equal(s.players.emi.lanes[0]![0]!.power, 2);
  assert.equal(s.round, 4);
  s.round = 9;
  s.turnsThisRound = 1;
  s.initiative = "emi";
  s.currentPlayer = "mimi";
  s.players.emi.lanes = [[], [], []];
  s.players.mimi.lanes = [[], [], []];
  s = reduceDuel(s, { type: "end", player: "mimi" }).state;
  assert.equal(s.phase, "tiebreak");
  assert.equal(s.currentPlayer, "emi");
  assert.equal(s.energy, 5);
  assert.deepEqual(s.players.emi.hand, [
    "bee",
    "rabbit",
    "apple",
    "snowflake",
    "bear",
  ]);
  assert.equal(s.players.emi.lanes.length, 1);
  s = reduceDuel(s, { type: "end", player: "emi" }).state;
  s = reduceDuel(s, { type: "end", player: "mimi" }).state;
  assert.equal(s.winner, "shared");
  assert.equal(s.phase, "finished");
  assert.ok(parseDuel(s));
});

test("both players can deploy on their first turn across opening seeds", () => {
  for (let seed = 0; seed < 1000; seed++) {
    let state = createDuel(seed);
    for (const player of ["emi", "mimi"] as const) {
      assert.equal(state.currentPlayer, player);
      assert.ok(
        legalActions(state, player).some(
          (a) =>
            a.type === "play" &&
            ["bee", "chicken", "rabbit", "frog", "dragon"].includes(
              state.players[player].hand[a.cardIndex]!,
            ),
        ),
        `seed ${seed}, ${player}`,
      );
      assert.equal(
        state.players[player].deck.length + state.players[player].hand.length,
        16,
      );
      state = reduceDuel(state, { type: "end", player }).state;
    }
  }
});

test("guided training uses the full duel rules and a deterministic opening", () => {
  let s = createTutorial();
  assert.deepEqual(s, createTutorial());
  assert.deepEqual(s.players.emi.hand, [
    "bee",
    "apple",
    "rabbit",
    "frog",
    "chicken",
  ]);
  assert.equal(s.players.emi.lanes.length, 3);
  assert.equal(s.energy, 2);
  s = play(s, "bee", { lane: 0 });
  s = play(s, "apple", { target: { player: "emi", lane: 0, index: 0 } });
  assert.equal(s.players.emi.lanes[0]![0]!.power, 3);
  const rounds = new Set<number>();
  let steps = 0;
  while (s.phase !== "finished" && steps++ < 500) {
    if (s.phase === "duel") rounds.add(s.round);
    assert.equal(manaLimit(s), s.phase === "tiebreak" ? 5 : s.round + 1);
    const action = chooseAiAction(s, steps);
    assert.ok(action);
    s = reduceDuel(s, action).state;
    assert.ok(parseDuel(s));
  }
  assert.deepEqual([...rounds], [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(s.phase, "finished");
});

test("training draws normally and tied training reaches the standard tiebreak", () => {
  let s = createTutorial();
  s = reduceDuel(s, { type: "end", player: "emi" }).state;
  assert.equal(s.players.mimi.hand.length, 5);
  s = reduceDuel(s, { type: "end", player: "mimi" }).state;
  assert.equal(s.round, 2);
  assert.equal(s.currentPlayer, "emi");
  assert.equal(s.players.emi.hand.at(-1), "dragon");
  assert.equal(s.energy, 3);
  while (s.phase === "duel")
    s = reduceDuel(s, { type: "end", player: s.currentPlayer }).state;
  assert.equal(s.phase, "tiebreak");
  assert.equal(manaLimit(s), 5);
  assert.equal(s.players.emi.lanes.length, 1);
  s = reduceDuel(s, { type: "end", player: s.currentPlayer }).state;
  s = reduceDuel(s, { type: "end", player: s.currentPlayer }).state;
  assert.equal(s.phase, "finished");
  assert.equal(manaLimit(s), 5);
  assert.ok(parseDuel(s));
});

test("Emi starts every new round and Mimi follows, including overtime", () => {
  let s = createDuel(42);
  for (let round = 1; round <= 9; round++) {
    assert.equal(s.round, round);
    assert.equal(s.currentPlayer, "emi");
    s = reduceDuel(s, { type: "end", player: "emi" }).state;
    assert.equal(s.currentPlayer, "mimi");
    s = reduceDuel(s, { type: "end", player: "mimi" }).state;
  }
  assert.equal(s.phase, "tiebreak");
  assert.equal(s.currentPlayer, "emi");
  s = reduceDuel(s, { type: "end", player: "emi" }).state;
  assert.equal(s.currentPlayer, "mimi");
  s = reduceDuel(s, { type: "end", player: "mimi" }).state;
  assert.equal(s.winner, "shared");
});

test("legacy Mimi-first rounds finish in their saved order before switching", () => {
  for (const turns of [0, 1]) {
    let s = createDuel(42);
    s.round = 2;
    s.initiative = "mimi";
    s.turnsThisRound = turns;
    s.currentPlayer = turns === 0 ? "mimi" : "emi";
    s = parseDuel(s)!;
    if (turns === 0) {
      s = reduceDuel(s, { type: "end", player: "mimi" }).state;
      assert.equal(s.currentPlayer, "emi");
    }
    s = reduceDuel(s, { type: "end", player: "emi" }).state;
    assert.equal(s.round, 3);
    assert.equal(s.currentPlayer, "emi");
    assert.equal(s.initiative, "emi");
  }
  let s = createDuel(42);
  s.phase = "tiebreak";
  s.initiative = "mimi";
  s.currentPlayer = "mimi";
  s.players.emi.lanes = [[]];
  s.players.mimi.lanes = [[]];
  s = parseDuel(s)!;
  s = reduceDuel(s, { type: "end", player: "mimi" }).state;
  assert.equal(s.currentPlayer, "emi");
  s = reduceDuel(s, { type: "end", player: "emi" }).state;
  assert.equal(s.phase, "finished");
});

test("Bubu groups creatures in the fullest friendly source, falling back when it fills", () => {
  const s = createDuel(42, undefined, "bubu");
  s.currentPlayer = "mimi";
  s.energy = 5;
  s.players.mimi.hand = ["bee"];
  s.players.mimi.lanes = [[c("bee", 1)], [c("bear", 6), c("bee", 1)], []];
  let action = chooseAiAction(s, 0);
  assert.ok(action && action.type === "play");
  assert.equal(action.lane, 1);
  assert.ok(
    legalActions(s, "mimi").some(
      (legal) => JSON.stringify(legal) === JSON.stringify(action),
    ),
  );
  s.players.mimi.lanes[1]!.push(c("bee", 1));
  action = chooseAiAction(s, 0);
  assert.ok(action && action.type === "play");
  assert.equal(action.lane, 0);
  s.players.mimi.lanes = [[c("bee", 1)], [c("bear", 6)], []];
  action = chooseAiAction(s, 0);
  assert.ok(action && action.type === "play");
  assert.equal(
    action.lane,
    1,
    "equal-sized hives prefer greater friendly power",
  );
});

test("Bubu can still choose spell targets normally", () => {
  const s = createDuel(42, undefined, "bubu");
  s.currentPlayer = "mimi";
  s.energy = 5;
  s.players.mimi.hand = ["snowflake"];
  s.players.mimi.lanes = [[c("bee", 1), c("bee", 1)], [], []];
  s.players.emi.lanes = [[], [c("bear", 6)], []];
  const action = chooseAiAction(s, 0);
  assert.ok(action && action.type === "play");
  assert.equal(action.lane, 1);
});

test("Piko makes a productive move before playing and never moves without gaining a lead", () => {
  const s = createDuel(1, undefined, "piko");
  s.currentPlayer = "mimi";
  s.energy = 3;
  s.players.mimi.hand = ["bee"];
  s.players.mimi.lanes = [[c("piko", 3)], [], []];
  s.players.emi.lanes = [[c("bear", 6)], [c("bee", 1)], []];
  const action = chooseAiAction(s, 0);
  assert.ok(action && action.type === "move");
  assert.equal(action.fromLane, 0);
  assert.equal(action.toLane, 1);
  s.players.emi.lanes = [[], [], []];
  assert.equal(chooseAiAction(s, 0)?.type, "play");
});

test("all opponent profiles produce deterministic legal actions and finish", () => {
  for (const opponent of [
    "bubu",
    "piko",
    "yuki",
    "nori",
    "aura",
    "iskierka",
    "luna",
  ] as const) {
    let s = createDuel(42, undefined, opponent);
    let steps = 0;
    while (s.phase !== "finished" && steps++ < 500) {
      const action = chooseAiAction(s, 3);
      assert.deepEqual(action, chooseAiAction(s, 3));
      assert.ok(action);
      assert.ok(
        legalActions(s, s.currentPlayer).some(
          (legal) => JSON.stringify(legal) === JSON.stringify(action),
        ),
      );
      s = reduceDuel(s, action).state;
    }
    assert.equal(s.phase, "finished", opponent);
  }
});

test("realm profiles change choices using cards in their real decks and legal targets", () => {
  const cases = [
    {
      opponent: "yuki",
      hand: ["rabbit", "yuki"],
      own: 2,
      enemy: 1,
      expected: 1,
    },
    { opponent: "nori", hand: ["nori", "bear"], own: 2, enemy: 0, expected: 0 },
    {
      opponent: "aura",
      hand: ["rabbit", "aura"],
      own: 0,
      enemy: 0,
      expected: 1,
    },
    {
      opponent: "aura",
      hand: ["cake", "panda"],
      own: 1,
      enemy: 0,
      expected: 0,
    },
    {
      opponent: "iskierka",
      hand: ["rabbit", "iskierka"],
      own: 0,
      enemy: 0,
      expected: 1,
    },
    { opponent: "luna", hand: ["fox", "frog"], own: 0, enemy: 0, expected: 0 },
  ] as const;
  for (const fixture of cases) {
    const s = createDuel(1, undefined, fixture.opponent);
    const deck = [...s.players.mimi.hand, ...s.players.mimi.deck];
    assert.ok(fixture.hand.every((id) => deck.includes(id)));
    s.currentPlayer = "mimi";
    s.energy = 5;
    s.players.mimi.hand = [...fixture.hand];
    s.players.mimi.lanes = [
      Array.from({ length: fixture.own }, () => c("bee", 2)),
      [],
      [],
    ];
    s.players.emi.lanes = [
      Array.from({ length: fixture.enemy }, () => c("bee", 2)),
      [],
      [],
    ];
    const action = chooseAiAction(s, 0);
    assert.ok(action && action.type === "play");
    assert.equal(action.cardIndex, fixture.expected, fixture.opponent);
    assert.ok(
      legalActions(s, "mimi").some(
        (legal) => JSON.stringify(legal) === JSON.stringify(action),
      ),
    );
    s.opponent = "mimi";
    assert.notDeepEqual(action, chooseAiAction(s, 0), fixture.opponent);
  }
});

test("difficulty changes the opponent's choice and survives a saved duel", () => {
  const s = createDuel(42, undefined, "mimi", "easy");
  s.currentPlayer = "mimi";
  s.energy = 5;
  s.players.mimi.hand = ["bee", "bear"];
  s.players.mimi.lanes = [[], [], []];
  s.players.emi.lanes = [[], [], []];
  const easy = chooseAiAction(s, 0);
  assert.ok(easy && easy.type === "play");
  assert.equal(s.players.mimi.hand[easy.cardIndex], "bee");
  assert.equal(parseDuel(s)?.difficulty, "easy");
  s.difficulty = "high";
  const high = chooseAiAction(s, 0);
  assert.ok(high && high.type === "play");
  assert.equal(s.players.mimi.hand[high.cardIndex], "bear");
  s.difficulty = "medium";
  assert.ok(legalActions(s, "mimi").some((action) => JSON.stringify(action) === JSON.stringify(chooseAiAction(s, 1))));
});

test("stable deterministic instanceIds in Chapter I, tutorial, undo and legacy saves", () => {
  const fresh = createDuel(42);
  assert.equal(fresh.nextCreatureId, 1);
  assert.equal(createTutorial().nextCreatureId, 1);

  let s = createDuel(7);
  s.energy = 10;
  s.players.emi.hand = ["bee", "rabbit"];
  const r1 = reduceDuel(s, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
  });
  const beeId = r1.state.players.emi.lanes[0]![0]!.instanceId;
  assert.equal(beeId, 1);
  assert.equal(r1.state.nextCreatureId, 2);
  assert.deepEqual(r1.events, [
    { type: "play", player: "emi", card: "bee", lane: 0, creatureId: 1 },
  ]);

  const r2 = reduceDuel(r1.state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
  });
  assert.equal(r2.state.players.emi.lanes[0]![1]!.instanceId, 2);
  assert.equal(r2.state.nextCreatureId, 3);

  const undone = reduceDuel(r2.state, { type: "undo", player: "emi" }).state;
  assert.equal(undone.nextCreatureId, 2);
  const replayed = reduceDuel(undone, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
  });
  assert.equal(replayed.state.players.emi.lanes[0]![1]!.instanceId, 2);

  const retreated = reduceDuel(replayed.state, {
    type: "retreat",
    player: "emi",
    lane: 0,
    index: 1,
  });
  assert.deepEqual(retreated.events, [
    { type: "retreat", player: "emi", card: "rabbit", lane: 0, creatureId: 2 },
  ]);

  // Legacy saves without instanceId or nextCreatureId load deterministically.
  const legacy = JSON.parse(JSON.stringify(createDuel(9))) as Record<
    string,
    unknown
  >;
  delete legacy["nextCreatureId"];
  const legacyPlayers = legacy["players"] as State["players"];
  legacyPlayers.emi.lanes[0] = [c("bee", 1), c("fox", 2)];
  legacyPlayers.mimi.lanes[2] = [c("panda", 4, true)];
  const parsedA = parseDuel(legacy);
  const parsedB = parseDuel(legacy);
  assert.ok(parsedA);
  assert.deepEqual(parsedA, parsedB);
  assert.deepEqual(
    parsedA.players.emi.lanes[0]!.map((x) => x.instanceId),
    [1, 2],
  );
  assert.equal(parsedA.players.mimi.lanes[2]![0]!.instanceId, 3);
  assert.equal(parsedA.nextCreatureId, 4);

  // Malformed instanceId values are rejected by parseDuel.
  const malformed = JSON.parse(JSON.stringify(parsedA)) as State;
  malformed.players.emi.lanes[0]![0]!.instanceId = 0;
  assert.equal(parseDuel(malformed), null);
});

test("rich events: snowflake on shield, snowflake damage, and removal at 0 power", () => {
  let s = createDuel(3);
  s.energy = 10;
  s.players.emi.hand = ["snowflake", "snowflake", "snowflake"];
  s.players.mimi.lanes[0] = [
    { ...c("panda", 4, true), instanceId: 10 },
    { ...c("rabbit", 3), instanceId: 11 },
    { ...c("bee", 1), instanceId: 12 },
  ];
  s.nextCreatureId = 13;

  // Hit shielded Panda -> shield-break only, no power-change or removed.
  const onShield = reduceDuel(s, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
    target: { player: "mimi", lane: 0, index: 0 },
  });
  assert.deepEqual(onShield.events, [
    { type: "play", player: "emi", card: "snowflake", lane: 0 },
    {
      type: "shield-break",
      player: "mimi",
      lane: 0,
      creatureId: 10,
      cause: "snowflake",
    },
  ]);

  // Hit unshielded Rabbit (3 -> 1) -> power-change, survives.
  const onSurvive = reduceDuel(onShield.state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
    target: { player: "mimi", lane: 0, index: 1 },
  });
  assert.deepEqual(onSurvive.events, [
    { type: "play", player: "emi", card: "snowflake", lane: 0 },
    {
      type: "power-change",
      player: "mimi",
      lane: 0,
      creatureId: 11,
      delta: -2,
      newPower: 1,
      cause: "snowflake",
    },
  ]);

  // Hit unshielded Bee (1 -> 0) -> power-change then removed with cause snowflake.
  const onRemove = reduceDuel(onSurvive.state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
    target: { player: "mimi", lane: 0, index: 2 },
  });
  assert.deepEqual(onRemove.events, [
    { type: "play", player: "emi", card: "snowflake", lane: 0 },
    {
      type: "power-change",
      player: "mimi",
      lane: 0,
      creatureId: 12,
      delta: -2,
      newPower: 0,
      cause: "snowflake",
    },
    {
      type: "removed",
      player: "mimi",
      card: "bee",
      lane: 0,
      creatureId: 12,
      cause: "snowflake",
    },
  ]);
});

test("rich events: Yuki weaken breaks shield, weakens survivors and removes at 0 power", () => {
  const s = createDuel(4);
  s.energy = 10;
  s.players.emi.hand = ["yuki"];
  s.players.mimi.lanes[0] = [
    { ...c("bee", 1), instanceId: 1 },
    { ...c("panda", 4, true), instanceId: 2 },
    { ...c("rabbit", 3), instanceId: 3 },
  ];
  s.nextCreatureId = 4;

  const res = reduceDuel(s, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
  });
  assert.deepEqual(res.events, [
    { type: "play", player: "emi", card: "yuki", lane: 0, creatureId: 4 },
    {
      type: "power-change",
      player: "mimi",
      lane: 0,
      creatureId: 1,
      delta: -1,
      newPower: 0,
      cause: "weaken",
    },
    {
      type: "removed",
      player: "mimi",
      card: "bee",
      lane: 0,
      creatureId: 1,
      cause: "weaken",
    },
    {
      type: "shield-break",
      player: "mimi",
      lane: 0,
      creatureId: 2,
      cause: "weaken",
    },
    {
      type: "power-change",
      player: "mimi",
      lane: 0,
      creatureId: 3,
      delta: -1,
      newPower: 2,
      cause: "weaken",
    },
  ]);
});

test("rich events: boost, boost2, royal, inherent shield-gain, grow, magic and spells", () => {
  let s = createDuel(5);
  s.energy = 10;
  s.players.emi.hand = ["panda", "fox", "nori", "luna"];
  s.players.emi.lanes[0] = [{ ...c("bee", 1), instanceId: 1 }];
  s.nextCreatureId = 2;

  const rPanda = reduceDuel(s, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 1,
  });
  assert.deepEqual(rPanda.events, [
    { type: "play", player: "emi", card: "panda", lane: 1, creatureId: 2 },
    {
      type: "shield-gain",
      player: "emi",
      lane: 1,
      creatureId: 2,
      cause: "shield",
    },
  ]);

  const rFox = reduceDuel(rPanda.state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
  });
  assert.deepEqual(rFox.events, [
    { type: "play", player: "emi", card: "fox", lane: 0, creatureId: 3 },
    {
      type: "power-change",
      player: "emi",
      lane: 0,
      creatureId: 1,
      delta: 1,
      newPower: 2,
      cause: "boost",
    },
  ]);

  const rNori = reduceDuel(rFox.state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
  });
  assert.deepEqual(rNori.events, [
    { type: "play", player: "emi", card: "nori", lane: 0, creatureId: 4 },
    {
      type: "power-change",
      player: "emi",
      lane: 0,
      creatureId: 1,
      delta: 2,
      newPower: 4,
      cause: "boost",
    },
    {
      type: "power-change",
      player: "emi",
      lane: 0,
      creatureId: 3,
      delta: 2,
      newPower: 4,
      cause: "boost",
    },
  ]);

  // Luna (royal): shield-gain on self + boost allies.
  rNori.state.energy = 10;
  const rLuna = reduceDuel(rNori.state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 1,
  });
  assert.deepEqual(rLuna.events, [
    { type: "play", player: "emi", card: "luna", lane: 1, creatureId: 5 },
    {
      type: "shield-gain",
      player: "emi",
      lane: 1,
      creatureId: 5,
      cause: "royal",
    },
    {
      type: "power-change",
      player: "emi",
      lane: 1,
      creatureId: 2,
      delta: 1,
      newPower: 5,
      cause: "boost",
    },
  ]);

  // Apple + Aura (magic) + Mirror + Cake.
  s = createDuel(6);
  s.energy = 10;
  s.players.emi.hand = ["apple", "mirror", "cake"];
  s.players.emi.lanes[0] = [{ ...c("rabbit", 3), instanceId: 1 }];
  s.players.emi.lanes[2] = [{ ...c("aura", 3), instanceId: 2 }];
  s.nextCreatureId = 3;

  const rApple = reduceDuel(s, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
    target: { player: "emi", lane: 0, index: 0 },
  });
  assert.deepEqual(rApple.events, [
    { type: "play", player: "emi", card: "apple", lane: 0 },
    {
      type: "power-change",
      player: "emi",
      lane: 0,
      creatureId: 1,
      delta: 2,
      newPower: 5,
      cause: "apple",
    },
    {
      type: "power-change",
      player: "emi",
      lane: 2,
      creatureId: 2,
      delta: 1,
      newPower: 4,
      cause: "magic",
    },
  ]);

  const rMirror = reduceDuel(rApple.state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
    target: { player: "emi", lane: 0, index: 0 },
  });
  assert.deepEqual(rMirror.events, [
    { type: "play", player: "emi", card: "mirror", lane: 0 },
    {
      type: "power-change",
      player: "emi",
      lane: 0,
      creatureId: 1,
      delta: 3,
      newPower: 8,
      cause: "mirror",
    },
    {
      type: "power-change",
      player: "emi",
      lane: 2,
      creatureId: 2,
      delta: 1,
      newPower: 5,
      cause: "magic",
    },
  ]);

  const rCake = reduceDuel(rMirror.state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
    targets: [
      { player: "emi", lane: 0, index: 0 },
      { player: "emi", lane: 0, index: 0 },
      { player: "emi", lane: 2, index: 0 },
      { player: "emi", lane: 2, index: 0 },
    ],
  });
  assert.deepEqual(rCake.events, [
    { type: "play", player: "emi", card: "cake", lane: 0 },
    {
      type: "power-change",
      player: "emi",
      lane: 0,
      creatureId: 1,
      delta: 1,
      newPower: 9,
      cause: "cake",
    },
    {
      type: "power-change",
      player: "emi",
      lane: 0,
      creatureId: 1,
      delta: 1,
      newPower: 10,
      cause: "cake",
    },
    {
      type: "power-change",
      player: "emi",
      lane: 2,
      creatureId: 2,
      delta: 1,
      newPower: 6,
      cause: "cake",
    },
    {
      type: "power-change",
      player: "emi",
      lane: 2,
      creatureId: 2,
      delta: 1,
      newPower: 7,
      cause: "cake",
    },
    {
      type: "power-change",
      player: "emi",
      lane: 2,
      creatureId: 2,
      delta: 1,
      newPower: 8,
      cause: "magic",
    },
  ]);

  // Grow on scoring round.
  const scoring = createDuel(8);
  scoring.round = 3;
  scoring.turnsThisRound = 1;
  scoring.currentPlayer = "mimi";
  scoring.initiative = "emi";
  scoring.players.emi.lanes[0] = [{ ...c("chicken", 1), instanceId: 7 }];
  scoring.nextCreatureId = 8;
  const rScore = reduceDuel(scoring, { type: "end", player: "mimi" });
  assert.ok(
    rScore.events.some(
      (e) =>
        e.type === "power-change" &&
        e.player === "emi" &&
        e.lane === 0 &&
        e.creatureId === 7 &&
        e.delta === 1 &&
        e.newPower === 2 &&
        e.cause === "grow",
    ),
  );
});

test("rich events: move reports creatureId and source/destination coordinates", () => {
  const s = createDuel(10);
  s.players.emi.lanes[0] = [
    { ...c("bee", 1), instanceId: 1 },
    { ...c("frog", 2), instanceId: 2 },
  ];
  s.players.emi.lanes[1] = [{ ...c("rabbit", 3), instanceId: 3 }];
  s.nextCreatureId = 4;

  const moved = reduceDuel(s, {
    type: "move",
    player: "emi",
    fromLane: 0,
    index: 1,
    toLane: 1,
  });
  assert.deepEqual(moved.events, [
    {
      type: "move",
      player: "emi",
      card: "frog",
      lane: 1,
      creatureId: 2,
      fromLane: 0,
      fromIndex: 1,
      toLane: 1,
      toIndex: 1,
    },
  ]);
});

test("rich events: dragon emits evolve at power thresholds 5 (stage 1) and 10 (stage 2)", () => {
  let s = createDuel(11);
  s.energy = 10;
  s.players.emi.hand = ["apple", "fox", "apple", "mirror", "cake"];
  s.players.emi.lanes[0] = [{ ...c("dragon", 2), instanceId: 1 }];
  s.nextCreatureId = 2;

  // 2 -> 4: below threshold 5, no evolve.
  const step1 = reduceDuel(s, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
    target: { player: "emi", lane: 0, index: 0 },
  });
  assert.equal(
    step1.events.some((e) => e.type === "evolve"),
    false,
  );

  // 4 -> 5 via fox boost: stage 1 evolve.
  const step2 = reduceDuel(step1.state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
  });
  assert.deepEqual(step2.events, [
    { type: "play", player: "emi", card: "fox", lane: 0, creatureId: 2 },
    {
      type: "power-change",
      player: "emi",
      lane: 0,
      creatureId: 1,
      delta: 1,
      newPower: 5,
      cause: "boost",
    },
    { type: "evolve", player: "emi", lane: 0, creatureId: 1, stage: 1 },
  ]);

  // 5 -> 7 via apple: already stage 1, no duplicate evolve.
  const step3 = reduceDuel(step2.state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
    target: { player: "emi", lane: 0, index: 0 },
  });
  assert.equal(
    step3.events.some((e) => e.type === "evolve"),
    false,
  );

  // 7 -> 9 via mirror (+2 base power): still below 10.
  const step4 = reduceDuel(step3.state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
    target: { player: "emi", lane: 0, index: 0 },
  });
  assert.equal(
    step4.events.some((e) => e.type === "evolve"),
    false,
  );

  // 9 -> 13 via 4 cake taps: evolves once to stage 2 when crossing 10.
  const step5 = reduceDuel(step4.state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
    targets: Array.from({ length: 4 }, () => ({
      player: "emi" as const,
      lane: 0,
      index: 0,
    })),
  });
  assert.deepEqual(
    step5.events.filter((e) => e.type === "evolve"),
    [{ type: "evolve", player: "emi", lane: 0, creatureId: 1, stage: 2 }],
  );
  const idxPower10 = step5.events.findIndex(
    (e) => e.type === "power-change" && e.newPower === 10,
  );
  const idxEvolve2 = step5.events.findIndex((e) => e.type === "evolve");
  assert.equal(idxEvolve2, idxPower10 + 1);

  // Power decrease never emits evolve.
  const drop = createDuel(12);
  drop.currentPlayer = "mimi";
  drop.energy = 10;
  drop.players.mimi.hand = ["snowflake"];
  drop.players.emi.lanes[0] = [{ ...c("dragon", 5), instanceId: 1 }];
  drop.nextCreatureId = 2;
  const rDrop = reduceDuel(drop, {
    type: "play",
    player: "mimi",
    cardIndex: 0,
    lane: 0,
    target: { player: "emi", lane: 0, index: 0 },
  });
  assert.equal(
    rDrop.events.some((e) => e.type === "evolve"),
    false,
  );
});
