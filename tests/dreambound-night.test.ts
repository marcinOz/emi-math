import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createDuel,
  reduceDuel,
  legalActions,
  chooseAiAction,
  parseDuel,
  opponentDeck,
  isValidDeck,
  NIGHT_IDS,
  lightLane,
  lanePower,
  type State,
  type CardId,
} from "../src/dreambound/engine.ts";

function ready(
  cards: CardId[],
  opponent: (typeof NIGHT_IDS)[number] = "rudek",
): State {
  const s = createDuel(12, undefined, opponent, "easy");
  s.players.emi.hand = [...cards];
  s.players.emi.lanes = [[], [], []];
  s.energy = 10;
  return s;
}
function play(s: State, card: CardId, lane = 0): State {
  const cardIndex = s.players.emi.hand.indexOf(card);
  const action = legalActions(s, "emi").find(
    (a) => a.type === "play" && a.cardIndex === cardIndex && a.lane === lane,
  );
  assert.ok(action, `missing ${card}`);
  return reduceDuel(s, action).state;
}
test("all opponents have valid decks with their signature creature", () => {
  for (const id of NIGHT_IDS) {
    const deck = opponentDeck(id);
    assert.equal(isValidDeck(deck), true, id);
    assert.ok(deck.includes(id));
  }
});
test("spark order changes power and undo restores spark and drawn cards", () => {
  let s = play(ready(["swietlik", "cma"]), "swietlik");
  assert.equal(s.sparks!.emi[0], true);
  s = play(s, "cma");
  assert.equal(lanePower(s, "emi", 0), 3);
  assert.equal(s.sparks!.emi[0], false);
  s = reduceDuel(s, { type: "undo", player: "emi" }).state;
  assert.equal(s.sparks!.emi[0], true);
  assert.deepEqual(s.players.emi.hand, ["cma"]);
  let reverse = play(ready(["swietlik", "cma"]), "cma");
  reverse = play(reverse, "swietlik");
  assert.equal(lanePower(reverse, "emi", 0), 2);
  assert.equal(reverse.sparks!.emi[0], true);
});
test("light moves only between scoring rounds and affects both sides", () => {
  const s = ready(["spioszek"], "lunetka");
  s.round = 3;
  const a = play(s, "spioszek", 1);
  assert.equal(lightLane(a), 0);
  assert.equal(lanePower(a, "emi", 1), 2);
  a.round = 4;
  assert.equal(lightLane(a), 1);
  assert.equal(lanePower(a, "emi", 1), 2);
  a.opponent = "rudek";
  assert.equal(lightLane(a), null);
  assert.equal(lanePower(a, "emi", 1), 1);
});
test("shield consumption strengthens Kasztanek and Piórko requires unshielded target", () => {
  let s = play(ready(["kasztanek", "piorko"]), "kasztanek");
  s = play(s, "piorko");
  assert.equal(s.players.emi.lanes[0]![0]!.shield, true);
  s.currentPlayer = "mimi";
  s.energy = 2;
  s.players.mimi.hand = ["snowflake"];
  const action = legalActions(s, "mimi").find(
    (a) => a.type === "play" && a.target?.player === "emi",
  );
  assert.ok(action);
  s = reduceDuel(s, action).state;
  assert.equal(s.players.emi.lanes[0]![0]!.shield, false);
  assert.equal(s.players.emi.lanes[0]![0]!.power, 2);
});
test("intent remains stable over save and is first legal rival action", () => {
  let s = createDuel(81, undefined, "rudek", "easy");
  assert.ok(s.intent);
  s = parseDuel(JSON.parse(JSON.stringify(s)))!;
  s = reduceDuel(s, { type: "end", player: "emi" }).state;
  assert.deepEqual(chooseAiAction(s, 100), s.intent);
  s = reduceDuel(s, s.intent!).state;
  assert.equal(s.intentPending, false);
});
test("spark consumption with no friend or no card to draw preserves the spark", () => {
  let s = ready(["swietlik", "gruszka", "kalamarz"]);
  s = play(s, "swietlik");
  s.players.emi.lanes[0] = [];
  s = play(s, "gruszka");
  assert.equal(s.sparks!.emi[0], true);
  s.players.emi.deck = [];
  s = play(s, "kalamarz");
  assert.equal(s.sparks!.emi[0], true);
});
test("scoring effects use sparks from before simultaneous scoring", () => {
  let s = ready(["latarenka", "senek"]);
  s = play(s, "latarenka", 0);
  s = play(s, "senek", 1);
  s.round = 3;
  s.currentPlayer = "mimi";
  s.turnsThisRound = 1;
  s = reduceDuel(s, { type: "end", player: "mimi" }).state;
  assert.equal(s.sparks!.emi[0], true);
  assert.equal(s.players.emi.lanes[1]![0]!.power, 2);
});
test("spark moves with Łabędź, produces a destination bonus for Bóbr, and undo restores it", () => {
  let s = ready(["swietlik", "labedz", "bobr"]);
  s = play(s, "swietlik", 0);
  s = play(s, "labedz", 0);
  s = play(s, "bobr", 1);
  let move = legalActions(s, "emi").find(
    (a) => a.type === "move" && a.fromLane === 0 && a.toLane === 1,
  );
  assert.ok(move);
  s = reduceDuel(s, move).state;
  assert.deepEqual(s.sparks!.emi, [false, true, false]);
  assert.equal(s.players.emi.lanes[1]![0]!.power, 3);
  s = reduceDuel(s, { type: "undo", player: "emi" }).state;
  assert.deepEqual(s.sparks!.emi, [true, false, false]);
  assert.equal(s.players.emi.lanes[1]![0]!.power, 2);
});
test("a blocked announcement is explained and AI picks a legal alternative", () => {
  let s = ready(["bee"], "rudek");
  s.players.mimi.hand = ["rabbit"];
  s.intent = { type: "play", player: "mimi", cardIndex: 0, lane: 0 };
  s.intentCard = "rabbit";
  s.players.mimi.lanes[0] = [0, 1, 2].map((n) => ({
    card: "bee",
    power: 1,
    shield: false,
    moved: false,
    instanceId: n + 1,
  }));
  s = reduceDuel(s, { type: "end", player: "emi" }).state;
  const action = chooseAiAction(s, 1);
  assert.ok(action);
  const result = reduceDuel(s, action);
  assert.ok(result.events.some((e) => e.type === "intent-blocked"));
});

test("night entry bonuses respect their conditions and do not replace base power", () => {
  let s = ready(["rudek", "swistak", "rudek", "swistak"]);
  s.players.mimi.lanes[0] = [
    { card: "bear", power: 6, shield: false, moved: false },
  ];
  for (const lane of [0, 1]) {
    s = play(s, "rudek", lane);
    s = play(s, "swistak", lane);
  }
  assert.deepEqual(
    s.players.emi.lanes.slice(0, 2).map((l) => l.map((c) => c.power)),
    [
      [3, 1],
      [2, 1],
    ],
  );
  s = play(ready(["swistak"]), "swistak");
  assert.equal(lanePower(s, "emi", 0), 2);
  s = ready(["jezyk", "swietlik", "cma"]);
  for (const card of ["jezyk", "swietlik", "cma"] as const) {
    s = play(s, card);
    assert.equal(
      lanePower(s, "emi", 0),
      { jezyk: 2, swietlik: 4, cma: 5 }[card],
    );
  }
});

test("group effects and shields use the chosen lane and only consume usable sparks", () => {
  for (const card of [
    "salamandra",
    "pancernik",
    "strazniczka",
    "gruszka",
    "nenufar",
    "borsuk",
  ] as const) {
    let s = play(ready(["swietlik", card]), "swietlik");
    s = play(s, card);
    const [friend, self] = s.players.emi.lanes[0]!;
    assert.equal(
      friend!.shield,
      ["salamandra", "strazniczka", "borsuk"].includes(card),
      card,
    );
    assert.equal(
      self!.shield,
      ["salamandra", "strazniczka", "pancernik"].includes(card),
      card,
    );
    assert.equal(
      friend!.power,
      card === "gruszka"
        ? 3
        : ["nenufar", "strazniczka"].includes(card)
          ? 2
          : 1,
      card,
    );
    assert.equal(s.sparks!.emi[0], card === "borsuk", card);
  }
  const empty = ready(["nenufar"]);
  empty.sparks!.emi[0] = true;
  assert.equal(play(empty, "nenufar").sparks!.emi[0], true);
});

test("jump destinations obey light, shadow, adjacency, spark and occupied slots", () => {
  for (const [card, targets] of [
    ["lunetka", [0]],
    ["kozica", [1]],
    ["pliszka", [1]],
    ["wydra", [1]],
    ["piko", [1]],
  ] as const) {
    let s = ready([card], "lunetka");
    s.sparks!.emi[1] = true;
    s = play(s, card, 2);
    const moves = legalActions(s, "emi").filter((a) => a.type === "move");
    assert.deepEqual(
      moves.map((m) => m.toLane),
      targets,
      card,
    );
    const moved = reduceDuel(s, moves[0]!).state;
    assert.equal(moved.sparks!.emi[2], card === "wydra");
    assert.ok(!legalActions(moved, "emi").some((a) => a.type === "move"));
    s.players.emi.lanes[targets[0]] = Array.from({ length: 3 }, () => ({
      card: "bee",
      power: 1,
      moved: false,
      shield: false,
    }));
    assert.ok(!legalActions(s, "emi").some((a) => a.type === "move"));
  }
});

test("light, spell and spark combinations can be undone and replayed", () => {
  let s = ready(["jutrzenka", "promyk", "rys", "wazka"], "lunetka");
  s = play(s, "jutrzenka");
  s = play(s, "promyk");
  s = play(s, "rys");
  assert.deepEqual(
    s.players.emi.lanes[0]!.map((c) => c.power),
    [3, 3, 3],
  );
  assert.equal(lanePower(s, "emi", 0), 12);
  s = ready(["kruk", "piorko", "kalamarz", "wazka"]);
  s = play(play(s, "kruk", 1), "piorko", 1);
  assert.equal(s.sparks!.emi[1], true);
  s = play(s, "wazka", 1);
  assert.deepEqual(s.sparks!.emi, [true, true, false]);
  const top = s.players.emi.deck[0];
  const next = play(s, "kalamarz", 0);
  assert.equal(next.players.emi.hand.at(-1), top);
  const undo = reduceDuel(next, { type: "undo", player: "emi" }).state;
  assert.deepEqual(undo.players, s.players);
  assert.deepEqual(undo.sparks, s.sparks);
});

test("orchard scores in old light and switches to the opposite edge", () => {
  let s = ready(["rosiczka", "kret"], "rosiczka");
  s = play(play(s, "rosiczka"), "kret", 1);
  s.currentPlayer = "mimi";
  s.turnsThisRound = 1;
  s.round = 3;
  s = reduceDuel(s, { type: "end", player: "mimi" }).state;
  assert.equal(s.sparks!.emi[0], true);
  assert.equal(s.players.emi.lanes[1]![0]!.power, 3);
  assert.equal(lightLane(s), 2);
  s.round = 7;
  assert.equal(lightLane(s), 0);
});

test("rich events: sparks create, consume, power-change and shield-gain", () => {
  // Swietlik creates a spark; second swietlik on already-sparked lane does not duplicate spark-create.
  let s = ready(["swietlik", "swietlik", "cma", "pancernik"]);
  const rSwietlik1 = reduceDuel(s, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
  });
  assert.deepEqual(rSwietlik1.events, [
    { type: "play", player: "emi", card: "swietlik", lane: 0, creatureId: 1 },
    { type: "spark-create", player: "emi", lane: 0, creatureId: 1 },
  ]);

  const rSwietlik2 = reduceDuel(rSwietlik1.state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
  });
  assert.deepEqual(rSwietlik2.events, [
    { type: "play", player: "emi", card: "swietlik", lane: 0, creatureId: 2 },
  ]);

  // Cma consumes the spark and gains +1 power.
  const rCma = reduceDuel(rSwietlik2.state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
  });
  assert.deepEqual(rCma.events, [
    { type: "play", player: "emi", card: "cma", lane: 0, creatureId: 3 },
    { type: "spark-consume", player: "emi", lane: 0, creatureId: 3 },
    {
      type: "power-change",
      player: "emi",
      lane: 0,
      creatureId: 3,
      delta: 1,
      newPower: 2,
      cause: "spark",
    },
  ]);

  // Pancernik consumes spark for +1 power and shield-gain.
  s = ready(["swietlik", "pancernik"]);
  s = play(s, "swietlik", 1);
  const rPancernik = reduceDuel(s, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 1,
  });
  assert.deepEqual(rPancernik.events, [
    { type: "play", player: "emi", card: "pancernik", lane: 1, creatureId: 2 },
    { type: "spark-consume", player: "emi", lane: 1, creatureId: 2 },
    {
      type: "power-change",
      player: "emi",
      lane: 1,
      creatureId: 2,
      delta: 1,
      newPower: 3,
      cause: "spark",
    },
    {
      type: "shield-gain",
      player: "emi",
      lane: 1,
      creatureId: 2,
      cause: "spark",
    },
  ]);

  // Strazniczka consumes spark: boosts and shields allies (skipping already-shielded) + self.
  s = ready(["strazniczka"]);
  s.sparks!.emi[0] = true;
  s.players.emi.lanes[0] = [
    { card: "bee", power: 1, shield: false, moved: false, instanceId: 1 },
    { card: "panda", power: 4, shield: true, moved: false, instanceId: 2 },
  ];
  s.nextCreatureId = 3;
  const rStraz = reduceDuel(s, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
  });
  assert.deepEqual(rStraz.events, [
    {
      type: "play",
      player: "emi",
      card: "strazniczka",
      lane: 0,
      creatureId: 3,
    },
    { type: "spark-consume", player: "emi", lane: 0, creatureId: 3 },
    {
      type: "power-change",
      player: "emi",
      lane: 0,
      creatureId: 1,
      delta: 1,
      newPower: 2,
      cause: "spark",
    },
    {
      type: "shield-gain",
      player: "emi",
      lane: 0,
      creatureId: 1,
      cause: "spark",
    },
    {
      type: "power-change",
      player: "emi",
      lane: 0,
      creatureId: 2,
      delta: 1,
      newPower: 5,
      cause: "spark",
    },
    {
      type: "power-change",
      player: "emi",
      lane: 0,
      creatureId: 3,
      delta: 1,
      newPower: 4,
      cause: "spark",
    },
    {
      type: "shield-gain",
      player: "emi",
      lane: 0,
      creatureId: 3,
      cause: "spark",
    },
  ]);

  // Kalamarz consumes spark only when it can draw.
  s = ready(["kalamarz"]);
  s.sparks!.emi[0] = true;
  const rKalamarz = reduceDuel(s, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
  });
  assert.deepEqual(rKalamarz.events, [
    { type: "play", player: "emi", card: "kalamarz", lane: 0, creatureId: 1 },
    { type: "spark-consume", player: "emi", lane: 0, creatureId: 1 },
  ]);
});

test("rich events: piorko, borsuk, kasztanek shield-break, kruk and night moves", () => {
  // Piorko + Kruk spell trigger.
  let s = ready(["kruk", "kasztanek", "piorko"]);
  s = play(play(s, "kruk", 0), "kasztanek", 0);
  const rPiorko = reduceDuel(s, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
    target: { player: "emi", lane: 0, index: 1 },
  });
  assert.deepEqual(rPiorko.events, [
    { type: "play", player: "emi", card: "piorko", lane: 0 },
    {
      type: "shield-gain",
      player: "emi",
      lane: 0,
      creatureId: 2,
      cause: "piorko",
    },
    { type: "spark-create", player: "emi", lane: 0, creatureId: 1 },
  ]);

  // Snowflake breaks Kasztanek's shield and triggers its +1 boost.
  const next = rPiorko.state;
  next.currentPlayer = "mimi";
  next.energy = 2;
  next.players.mimi.hand = ["snowflake"];
  const rSnow = reduceDuel(next, {
    type: "play",
    player: "mimi",
    cardIndex: 0,
    lane: 0,
    target: { player: "emi", lane: 0, index: 1 },
  });
  assert.deepEqual(rSnow.events, [
    { type: "play", player: "mimi", card: "snowflake", lane: 0 },
    {
      type: "shield-break",
      player: "emi",
      lane: 0,
      creatureId: 2,
      cause: "snowflake",
    },
    {
      type: "power-change",
      player: "emi",
      lane: 0,
      creatureId: 2,
      delta: 1,
      newPower: 2,
      cause: "boost",
    },
  ]);

  // Borsuk gives shield to an unshielded ally and Yuki weaken breaks it (boosting Kasztanek).
  const b = ready(["kasztanek", "borsuk"]);
  const b1 = play(b, "kasztanek", 0);
  const rBorsuk = reduceDuel(b1, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
    target: { player: "emi", lane: 0, index: 0 },
  });
  assert.deepEqual(rBorsuk.events, [
    { type: "play", player: "emi", card: "borsuk", lane: 0, creatureId: 2 },
    {
      type: "shield-gain",
      player: "emi",
      lane: 0,
      creatureId: 1,
      cause: "borsuk",
    },
  ]);
  const b2 = rBorsuk.state;
  b2.currentPlayer = "mimi";
  b2.energy = 3;
  b2.players.mimi.hand = ["yuki"];
  const rYukiKasztanek = reduceDuel(b2, {
    type: "play",
    player: "mimi",
    cardIndex: 0,
    lane: 0,
  });
  assert.ok(
    rYukiKasztanek.events.some(
      (e) =>
        e.type === "shield-break" &&
        e.player === "emi" &&
        e.creatureId === 1 &&
        e.cause === "weaken",
    ),
  );
  assert.ok(
    rYukiKasztanek.events.some(
      (e) =>
        e.type === "power-change" &&
        e.player === "emi" &&
        e.creatureId === 1 &&
        e.delta === 1 &&
        e.newPower === 2 &&
        e.cause === "boost",
    ),
  );

  // Labedz moves spark from lane 0 to lane 1 and triggers Bobr's +1 boost.
  let m = ready(["swietlik", "labedz", "bobr"]);
  m = play(m, "swietlik", 0);
  m = play(m, "labedz", 0);
  m = play(m, "bobr", 1);
  const rMove = reduceDuel(m, {
    type: "move",
    player: "emi",
    fromLane: 0,
    index: 1,
    toLane: 1,
  });
  assert.deepEqual(rMove.events, [
    {
      type: "move",
      player: "emi",
      card: "labedz",
      lane: 1,
      creatureId: 2,
      fromLane: 0,
      fromIndex: 1,
      toLane: 1,
      toIndex: 1,
    },
    { type: "spark-consume", player: "emi", lane: 0, creatureId: 2 },
    { type: "spark-create", player: "emi", lane: 1, creatureId: 2 },
    {
      type: "power-change",
      player: "emi",
      lane: 1,
      creatureId: 3,
      delta: 1,
      newPower: 3,
      cause: "boost",
    },
  ]);

  // Wydra creates a spark on departure lane.
  let w = ready(["wydra"]);
  w = play(w, "wydra", 0);
  const rWydra = reduceDuel(w, {
    type: "move",
    player: "emi",
    fromLane: 0,
    index: 0,
    toLane: 1,
  });
  assert.deepEqual(rWydra.events, [
    {
      type: "move",
      player: "emi",
      card: "wydra",
      lane: 1,
      creatureId: 1,
      fromLane: 0,
      fromIndex: 0,
      toLane: 1,
      toIndex: 0,
    },
    { type: "spark-create", player: "emi", lane: 0, creatureId: 1 },
  ]);

  // Night scoring emits spark-create (rosiczka/latarenka) and power-change (kret grow / senek spark).
  let sc = ready(["rosiczka", "kret", "senek"], "rosiczka");
  sc = play(play(play(sc, "rosiczka", 0), "kret", 1), "senek", 2);
  sc.sparks!.emi[2] = true;
  sc.round = 3;
  sc.currentPlayer = "mimi";
  sc.turnsThisRound = 1;
  const rScore = reduceDuel(sc, { type: "end", player: "mimi" });
  assert.ok(
    rScore.events.some(
      (e) =>
        e.type === "spark-create" &&
        e.player === "emi" &&
        e.lane === 0 &&
        e.creatureId === 1,
    ),
  );
  assert.ok(
    rScore.events.some(
      (e) =>
        e.type === "power-change" &&
        e.player === "emi" &&
        e.lane === 1 &&
        e.creatureId === 2 &&
        e.delta === 1 &&
        e.newPower === 3 &&
        e.cause === "grow",
    ),
  );
  assert.ok(
    rScore.events.some(
      (e) =>
        e.type === "power-change" &&
        e.player === "emi" &&
        e.lane === 2 &&
        e.creatureId === 3 &&
        e.delta === 1 &&
        e.newPower === 3 &&
        e.cause === "spark",
    ),
  );
});
