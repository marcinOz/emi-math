import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  ALL_TWISTS,
  CARDS,
  chooseAiAction,
  createDuel,
  getIslandTwist,
  lanePower,
  legalActions,
  lightLane,
  OPPONENT_IDS,
  parseDuel,
  reduceDuel,
  type CreatureId,
  type OpponentId,
  type State,
} from "../src/dreambound/engine.ts";

const unit = (card: string, power: number, shield = false) => ({
  card: card as CreatureId,
  power,
  shield,
  moved: false,
});

function duel(opponent: OpponentId, round = 1): State {
  const s = createDuel(21, undefined, opponent, "high");
  s.round = round;
  s.currentPlayer = "emi";
  s.energy = 10;
  s.players.emi.hand = ["bee", "panda", "apple", "frog"];
  s.players.emi.lanes = [[], [], []];
  s.players.mimi.lanes = [[], [], []];
  s.history = [];
  return s;
}

function playBee(s: State, lane = 0): ReturnType<typeof reduceDuel> {
  const cardIndex = s.players.emi.hand.indexOf("bee");
  return reduceDuel(s, {
    type: "play",
    player: "emi",
    cardIndex,
    lane,
  });
}

test("Mimi has no twist and the other 17 islands each expose a unique twist", () => {
  assert.equal(getIslandTwist("mimi"), null);
  assert.equal(ALL_TWISTS.length, 17);
  const ids = new Set(ALL_TWISTS.map((t) => t.id));
  assert.equal(ids.size, 17);
  for (const opponent of OPPONENT_IDS) {
    if (opponent === "mimi") continue;
    const twist = getIslandTwist(opponent);
    assert.ok(twist, opponent);
    assert.equal(twist!.opponent, opponent);
    assert.ok(twist!.name.length > 0);
    assert.ok(twist!.summary.length > 0);
  }
});

test("honey hive, tailwind, pearl tide and magic current", () => {
  let s = duel("bubu");
  s.players.emi.lanes[0] = [unit("bee", 1), unit("bee", 1)];
  const hive = playBee(s, 0);
  assert.equal(lanePower(hive.state, "emi", 0), 4);
  assert.ok(hive.events.some((e) => e.type === "twist-trigger"));
  const undoHive = reduceDuel(hive.state, { type: "undo", player: "emi" }).state;
  assert.equal(undoHive.players.emi.lanes[0]!.length, 2);

  s = duel("piko");
  s.players.emi.lanes[0] = [unit("frog", 2)];
  const jumped = reduceDuel(s, {
    type: "move",
    player: "emi",
    fromLane: 0,
    index: 0,
    toLane: 1,
  });
  assert.equal(jumped.state.players.emi.lanes[1]![0]!.power, 3);
  assert.ok(jumped.events.some((e) => e.twistId === "tailwind"));
  const undoJump = reduceDuel(jumped.state, { type: "undo", player: "emi" }).state;
  assert.equal(undoJump.players.emi.lanes[0]![0]!.power, 2);

  s = duel("nori");
  s.players.emi.lanes[0] = [unit("bee", 1), unit("rabbit", 3)];
  assert.equal(lanePower(s, "emi", 0), 6);
  s.players.emi.lanes[0] = [unit("bee", 1)];
  assert.equal(lanePower(s, "emi", 0), 1);
  s.round = 4;
  s.players.emi.lanes[1] = [unit("bee", 1), unit("bee", 1)];
  assert.equal(lanePower(s, "emi", 1), 4);

  s = duel("aura");
  s.players.emi.lanes[0] = [unit("bee", 1)];
  s.players.emi.hand = ["apple", "snowflake"];
  s.players.mimi.lanes[0] = [unit("rabbit", 3)];
  s.energy = 1;
  const discounted = legalActions(s, "emi").some(
    (a) =>
      a.type === "play" && s.players.emi.hand[a.cardIndex] === "snowflake",
  );
  assert.equal(discounted, true);
  const afterApple = reduceDuel(s, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
    target: { player: "emi", lane: 0, index: 0 },
  }).state;
  assert.equal(afterApple.energy, 0);
  assert.equal(
    legalActions(afterApple, "emi").some(
      (a) =>
        a.type === "play" && afterApple.players.emi.hand[a.cardIndex] === "snowflake",
    ),
    false,
  );
});

test("snow gust, dragon ember and golden moon", () => {
  let s = duel("yuki", 3);
  s.turnsThisRound = 1;
  s.currentPlayer = "mimi";
  s.players.emi.lanes[0] = [unit("bear", 6), unit("bee", 1)];
  s.players.mimi.lanes[1] = [unit("panda", 4, true)];
  const gust = reduceDuel(s, { type: "end", player: "mimi" });
  assert.ok(gust.events.some((e) => e.twistId === "snow-gust"));
  assert.equal(gust.state.players.emi.lanes[0]![0]!.power, 5);
  assert.equal(gust.state.players.mimi.lanes[1]![0]!.shield, false);
  assert.equal(gust.state.players.mimi.lanes[1]![0]!.power, 4);

  s = duel("iskierka", 6);
  s.turnsThisRound = 1;
  s.currentPlayer = "mimi";
  s.players.emi.lanes[0] = [unit("bee", 1)];
  s.players.mimi.lanes[2] = [unit("rabbit", 3)];
  const ember = reduceDuel(s, { type: "end", player: "mimi" });
  assert.equal(ember.state.round, 7);
  assert.equal(ember.state.players.emi.lanes[0]![0]!.power, 2);
  assert.equal(ember.state.players.mimi.lanes[2]![0]!.power, 4);
  assert.ok(ember.events.some((e) => e.twistId === "dragon-ember"));

  s = duel("luna", 9);
  s.turnsThisRound = 1;
  s.currentPlayer = "mimi";
  s.players.emi.lanes[0] = [unit("bear", 6)];
  s.players.emi.lanes[1] = [unit("bear", 6)];
  const moon = reduceDuel(s, { type: "end", player: "mimi" });
  const moonScore = moon.events.find(
    (e) => e.type === "score" && e.lane === 0 && e.player === "emi",
  );
  const starScore = moon.events.find(
    (e) => e.type === "score" && e.lane === 1 && e.player === "emi",
  );
  assert.equal(moonScore?.message, "3");
  assert.equal(starScore?.message, "2");
});

test("chapter 2 twists: gifts, sparks, light, river, dew, fortress, mirror, paws, lantern", () => {
  let s = duel("rudek", 3);
  s.turnsThisRound = 1;
  s.currentPlayer = "mimi";
  const chest = reduceDuel(s, { type: "end", player: "mimi" });
  assert.equal(chest.state.round, 4);
  assert.ok(chest.events.some((e) => e.twistId === "tide-chest"));
  assert.ok(chest.state.players.emi.hand.length >= 1);
  assert.ok(chest.state.players.emi.hand.every((id) => Object.hasOwn(CARDS, id)));
  assert.ok(chest.state.players.mimi.hand.every((id) => Object.hasOwn(CARDS, id)));

  s = duel("salamandra", 1);
  s.turnsThisRound = 1;
  s.currentPlayer = "mimi";
  const swarm = reduceDuel(s, { type: "end", player: "mimi" });
  assert.equal(swarm.state.round, 2);
  assert.ok(swarm.events.some((e) => e.twistId === "firefly-swarm"));
  assert.equal(
    swarm.state.sparks!.emi.filter(Boolean).length,
    1,
  );
  assert.deepEqual(swarm.state.sparks!.emi, swarm.state.sparks!.mimi);

  s = duel("lunetka", 1);
  s.players.emi.lanes[0] = [unit("bee", 1)];
  assert.equal(lightLane(s), 0);
  assert.equal(lanePower(s, "emi", 0), 3);
  s.round = 7;
  assert.equal(lightLane(s), 0);

  s = duel("wydra", 3);
  s.turnsThisRound = 1;
  s.currentPlayer = "mimi";
  s.players.emi.lanes[0] = [unit("bee", 1)];
  s.players.mimi.lanes[1] = [unit("rabbit", 3)];
  const river = reduceDuel(s, { type: "end", player: "mimi" });
  assert.ok(river.events.some((e) => e.twistId === "river-current"));
  assert.equal(river.state.players.emi.lanes[0]!.length, 0);
  assert.equal(river.state.players.emi.lanes[1]![0]!.card, "bee");

  s = duel("rosiczka", 1);
  const dew = playBee(s, 0);
  assert.equal(dew.state.players.emi.lanes[0]![0]!.shield, true);
  assert.ok(dew.events.some((e) => e.twistId === "blooming-dew"));
  dew.state.players.emi.hand = ["bee"];
  dew.state.energy = 10;
  const second = playBee(dew.state, 0);
  assert.equal(second.state.players.emi.lanes[0]![1]!.shield, false);
  const undoDew = reduceDuel(dew.state, { type: "undo", player: "emi" }).state;
  assert.equal(undoDew.players.emi.lanes[0]!.length, 0);

  s = duel("borsuk");
  s.players.emi.hand = ["panda"];
  const fortress = reduceDuel(s, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 0,
  });
  assert.equal(fortress.state.players.emi.lanes[0]![0]!.shield, true);
  assert.ok(fortress.events.some((e) => e.twistId === "golden-fortress"));
  const undoFortress = reduceDuel(fortress.state, {
    type: "undo",
    player: "emi",
  }).state;
  assert.equal(undoFortress.players.emi.lanes[0]!.length, 0);

  const book = createDuel(9, undefined, "kruk", "high");
  assert.ok(book.players.emi.hand.length >= 6);
  assert.ok(book.players.emi.hand.every((id) => Object.hasOwn(CARDS, id)));
  assert.ok(book.players.mimi.hand.every((id) => Object.hasOwn(CARDS, id)));
  assert.ok(parseDuel(JSON.parse(JSON.stringify(book))));

  s = duel("labedz", 5);
  const mirror = playBee(s, 1);
  assert.equal(mirror.state.players.emi.lanes[1]!.length, 2);
  assert.equal(mirror.state.players.emi.lanes[1]![1]!.card, "odbicie");
  assert.ok(mirror.events.some((e) => e.twistId === "mirror-lake"));
  const undoMirror = reduceDuel(mirror.state, {
    type: "undo",
    player: "emi",
  }).state;
  assert.equal(undoMirror.players.emi.lanes[1]!.length, 0);

  s = duel("rys");
  s.players.emi.lanes[0] = [unit("bee", 1)];
  assert.ok(
    legalActions(s, "emi").some(
      (a) => a.type === "move" && a.fromLane === 0 && a.toLane === 1,
    ),
  );
  s.players.emi.lanes[0] = [unit("bee", 1, )];
  s.players.emi.lanes[0]![0]!.frozen = true;
  assert.equal(
    legalActions(s, "emi").some((a) => a.type === "move"),
    false,
  );

  s = duel("strazniczka", 1);
  s.turnsThisRound = 1;
  s.currentPlayer = "mimi";
  const phase1 = reduceDuel(s, { type: "end", player: "mimi" });
  assert.equal(phase1.state.round, 2);
  assert.ok(phase1.events.some((e) => e.twistId === "three-lantern-phases"));

  s = duel("strazniczka", 4);
  const dewPhase = playBee(s, 1);
  assert.equal(dewPhase.state.players.emi.lanes[1]![0]!.shield, true);

  s = duel("strazniczka", 7);
  s.players.emi.lanes[0] = [unit("bee", 1)];
  s.players.emi.lanes[2] = [unit("bee", 1)];
  assert.equal(lanePower(s, "emi", 0), 2);
  assert.equal(lanePower(s, "emi", 2), 2);
});

test("tutorial and mimi stay free of twists; AI remains deterministic with twists", () => {
  const tutorial = createDuel(1);
  tutorial.tutorial = true;
  tutorial.players.emi.lanes[0] = [unit("bee", 1), unit("bee", 1), unit("bee", 1)];
  assert.equal(lanePower(tutorial, "emi", 0), 3);

  for (const opponent of ["bubu", "rudek", "strazniczka"] as const) {
    let s = createDuel(17, undefined, opponent, "high");
    let steps = 0;
    while (s.phase !== "finished" && steps++ < 500) {
      const seed = (steps * 13 + 5) >>> 0;
      const a = chooseAiAction(s, seed);
      assert.deepEqual(a, chooseAiAction(s, seed));
      assert.ok(a);
      s = reduceDuel(s, a).state;
    }
    assert.equal(s.phase, "finished", opponent);
  }
});

test("undo restores twist flags after a dew shield", () => {
  const s = duel("rosiczka");
  const played = playBee(s, 0).state;
  assert.equal(played.twistFlags?.dew.emi, true);
  const undone = reduceDuel(played, { type: "undo", player: "emi" }).state;
  assert.equal(undone.twistFlags?.dew.emi, false);
});
