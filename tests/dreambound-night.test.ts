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
