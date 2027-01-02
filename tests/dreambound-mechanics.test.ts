import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  chooseAiAction,
  createDuel,
  legalActions,
  lightLane,
  parseDuel,
  reduceDuel,
  type CardId,
  type CreatureId,
  type State,
} from "../src/dreambound/engine.ts";

const extra = (id: string): CardId => id as CardId;
const unit = (
  card: string,
  power: number,
  extraFields: Record<string, unknown> = {},
) => ({
  card: card as CreatureId,
  power,
  shield: false,
  moved: false,
  ...extraFields,
});

function ready(hand: string[], opponent: State["opponent"] = "mimi"): State {
  const s = createDuel(11, undefined, opponent, "high");
  s.currentPlayer = "emi";
  s.energy = 10;
  s.players.emi.hand = hand.map(extra);
  s.players.emi.lanes = [[], [], []];
  s.players.mimi.lanes = [[], [], []];
  s.history = [];
  return s;
}

function play(
  s: State,
  card: string,
  extraAction: Record<string, unknown> = {},
): { state: State; events: ReturnType<typeof reduceDuel>["events"] } {
  const cardIndex = s.players.emi.hand.indexOf(extra(card));
  const action = legalActions(s, "emi").find(
    (a) =>
      a.type === "play" &&
      a.cardIndex === cardIndex &&
      Object.entries(extraAction).every(
        ([k, v]) =>
          JSON.stringify((a as unknown as Record<string, unknown>)[k]) ===
          JSON.stringify(v),
      ),
  );
  assert.ok(action, `no legal ${card}`);
  return reduceDuel(s, action);
}

test("frozen blocks move and scoring grow, shield breaks, thaw after owner turn, undo", () => {
  let s = ready(["lodek"]);
  s.players.mimi.lanes[0] = [unit("chicken", 2, { instanceId: 1 })];
  s.nextCreatureId = 2;
  const frozen = play(s, "lodek", {
    target: { player: "mimi", lane: 0, index: 0 },
  });
  assert.equal(frozen.state.players.mimi.lanes[0]![0]!.power, 1);
  assert.equal(frozen.state.players.mimi.lanes[0]![0]!.frozen, true);
  assert.ok(frozen.events.some((e) => e.type === "freeze-apply"));
  const undone = reduceDuel(frozen.state, { type: "undo", player: "emi" }).state;
  assert.equal(undone.players.mimi.lanes[0]![0]!.frozen, undefined);
  assert.equal(undone.players.mimi.lanes[0]![0]!.power, 2);

  s = frozen.state;
  s.currentPlayer = "mimi";
  s.energy = 10;
  s.players.mimi.lanes[0] = [
    unit("frog", 2, { instanceId: 1, frozen: true }),
  ];
  assert.equal(
    legalActions(s, "mimi").some((a) => a.type === "move"),
    false,
  );

  s = ready([]);
  s.round = 3;
  s.turnsThisRound = 1;
  s.currentPlayer = "mimi";
  s.players.emi.lanes[0] = [
    unit("chicken", 1, { instanceId: 4, frozen: true }),
  ];
  const scored = reduceDuel(s, { type: "end", player: "mimi" });
  assert.equal(scored.state.players.emi.lanes[0]![0]!.power, 1);
  assert.equal(scored.state.players.emi.lanes[0]![0]!.frozen, true);

  let shielded = ready(["lodek"]);
  shielded.players.mimi.lanes[0] = [
    unit("panda", 4, { shield: true, instanceId: 1 }),
  ];
  const blocked = play(shielded, "lodek", {
    target: { player: "mimi", lane: 0, index: 0 },
  });
  assert.equal(blocked.state.players.mimi.lanes[0]![0]!.shield, false);
  assert.equal(blocked.state.players.mimi.lanes[0]![0]!.frozen, undefined);
  assert.ok(blocked.events.some((e) => e.type === "shield-break"));

  let thaw = ready([]);
  thaw.players.mimi.lanes[0] = [
    unit("bee", 1, { instanceId: 1, frozen: true }),
  ];
  thaw = reduceDuel(thaw, { type: "end", player: "emi" }).state;
  assert.equal(thaw.currentPlayer, "mimi");
  assert.equal(thaw.players.mimi.lanes[0]![0]!.thawAtEnd, true);
  const after = reduceDuel(thaw, { type: "end", player: "mimi" });
  assert.equal(after.state.players.mimi.lanes[0]![0]!.frozen, undefined);
  assert.ok(after.events.some((e) => e.type === "freeze-thaw"));
});

test("kakao thaws, summon places kropelka only with space, gift respects hand size", () => {
  let s = ready(["kakao"]);
  s.players.emi.lanes[0] = [
    unit("bee", 1, { instanceId: 1, frozen: true }),
    unit("rabbit", 3, { instanceId: 2 }),
  ];
  const warmed = play(s, "kakao", {
    target: { player: "emi", lane: 0, index: 0 },
  });
  assert.equal(warmed.state.players.emi.lanes[0]![0]!.frozen, undefined);
  assert.equal(warmed.state.players.emi.lanes[0]![0]!.power, 3);
  assert.equal(warmed.state.players.emi.lanes[0]![1]!.power, 4);
  assert.ok(warmed.events.some((e) => e.type === "freeze-thaw"));

  s = ready(["plaszczka"]);
  const summoned = play(s, "plaszczka", { lane: 0 });
  assert.equal(summoned.state.players.emi.lanes[0]!.length, 2);
  assert.equal(summoned.state.players.emi.lanes[0]![1]!.card, "kropelka");
  assert.ok(summoned.events.some((e) => e.type === "summon"));
  const undoSummon = reduceDuel(summoned.state, {
    type: "undo",
    player: "emi",
  }).state;
  assert.equal(undoSummon.players.emi.lanes[0]!.length, 0);

  s = ready(["plaszczka"]);
  s.players.emi.lanes[0] = [unit("bee", 1), unit("bee", 1)];
  const full = play(s, "plaszczka", { lane: 0 });
  assert.equal(full.state.players.emi.lanes[0]!.length, 3);
  assert.equal(
    full.state.players.emi.lanes[0]!.some((c) => (c.card as string) === "kropelka"),
    false,
  );

  s = ready(["chomik"]);
  const gifted = play(s, "chomik", { lane: 1 });
  assert.ok(gifted.state.players.emi.hand.includes(extra("mini-apple")));
  assert.ok(gifted.events.some((e) => e.type === "gift"));
  const undoGift = reduceDuel(gifted.state, { type: "undo", player: "emi" }).state;
  assert.equal(undoGift.players.emi.hand.includes(extra("mini-apple")), false);
  assert.equal(undoGift.players.emi.lanes[1]!.length, 0);

  s = ready(["chomik"]);
  s.players.emi.hand = [
    extra("chomik"),
    "bee",
    "bee",
    "apple",
    "apple",
    "cake",
    "cake",
  ];
  const fromFull = play(s, "chomik", { lane: 0 });
  assert.equal(fromFull.state.players.emi.hand.length, 7);
  assert.equal(fromFull.state.players.emi.hand.includes(extra("mini-apple")), true);
});

test("choose supports both options, legalActions, undo, parseDuel and deterministic AI", () => {
  let s = ready(["zyczko"]);
  s.players.emi.lanes[0] = [unit("bee", 1, { instanceId: 1 })];
  const choices = legalActions(s, "emi").filter(
    (a) => a.type === "play" && s.players.emi.hand[a.cardIndex] === extra("zyczko"),
  );
  assert.ok(choices.some((a) => a.type === "play" && a.choice === 0));
  assert.ok(choices.some((a) => a.type === "play" && a.choice === 1));

  const buff = play(s, "zyczko", {
    choice: 0,
    target: { player: "emi", lane: 0, index: 0 },
  });
  assert.equal(buff.state.players.emi.lanes[0]![0]!.power, 3);
  const undoBuff = reduceDuel(buff.state, { type: "undo", player: "emi" }).state;
  assert.equal(undoBuff.players.emi.lanes[0]![0]!.power, 1);

  s = ready(["zyczko"]);
  s.round = 9;
  s.energy = 10;
  s.players.emi.deck = ["apple", "cake", "bee"];
  const drawn = play(s, "zyczko", { choice: 1 });
  assert.deepEqual(drawn.state.players.emi.hand.slice(-2), ["apple", "cake"]);
  const parsed = parseDuel(JSON.parse(JSON.stringify(drawn.state)));
  assert.ok(parsed);
  assert.deepEqual(parsed!.players.emi.hand, drawn.state.players.emi.hand);

  const aiState = ready(["zyczko"]);
  aiState.currentPlayer = "mimi";
  aiState.players.mimi.hand = [extra("zyczko")];
  aiState.players.mimi.lanes[0] = [unit("bee", 1, { instanceId: 3 })];
  aiState.energy = 10;
  const first = chooseAiAction(aiState, 4);
  const second = chooseAiAction(aiState, 4);
  assert.deepEqual(first, second);
  assert.ok(first && first.type === "play");
  assert.ok(first.choice === 0 || first.choice === 1);
});

test("rebirth returns feniks to hand with +1 and lightshift overrides lightLane until scoring", () => {
  let s = ready(["snowflake"]);
  s.players.mimi.lanes[0] = [
    unit("feniks", 2, { instanceId: 1, rebornBonus: 0 }),
  ];
  const died = play(s, "snowflake", {
    target: { player: "mimi", lane: 0, index: 0 },
  });
  assert.equal(died.state.players.mimi.lanes[0]!.length, 0);
  assert.ok(died.state.players.mimi.hand.includes(extra("feniks")));
  assert.deepEqual(died.state.players.mimi.reborn, [1]);
  assert.ok(died.events.some((e) => e.type === "creature-rebirth"));
  const undoDeath = reduceDuel(died.state, { type: "undo", player: "emi" }).state;
  assert.equal(undoDeath.players.mimi.lanes[0]![0]!.card, "feniks");

  s = died.state;
  s.currentPlayer = "mimi";
  s.energy = 10;
  const revived = reduceDuel(s, {
    type: "play",
    player: "mimi",
    cardIndex: s.players.mimi.hand.indexOf(extra("feniks")),
    lane: 1,
  });
  assert.equal(revived.state.players.mimi.lanes[1]![0]!.power, 3);
  assert.equal(revived.state.players.mimi.lanes[1]![0]!.rebornBonus, 1);

  s = ready(["jelonek"], "rudek");
  assert.equal(lightLane(s), null);
  const lit = play(s, "jelonek", { lane: 2 });
  assert.equal(lightLane(lit.state), 2);
  assert.ok(lit.events.some((e) => e.type === "lane-light-shift"));
  const undoLight = reduceDuel(lit.state, { type: "undo", player: "emi" }).state;
  assert.equal(lightLane(undoLight), null);

  s = lit.state;
  s.round = 3;
  s.turnsThisRound = 1;
  s.currentPlayer = "mimi";
  const scored = reduceDuel(s, { type: "end", player: "mimi" }).state;
  assert.equal(lightLane(scored), null);
});

test("new spells and remaining creatures resolve, including edge cases", () => {
  let s = ready(["banka"]);
  s.players.emi.lanes[0] = [unit("bee", 1, { instanceId: 1 })];
  let next = play(s, "banka", {
    target: { player: "emi", lane: 0, index: 0 },
  }).state;
  assert.equal(next.players.emi.lanes[0]![0]!.shield, true);
  assert.equal(next.players.emi.lanes[0]![0]!.power, 2);

  s = ready(["most"]);
  s.players.emi.lanes[0] = [unit("bee", 1, { instanceId: 1 })];
  next = play(s, "most", {
    target: { player: "emi", lane: 0, index: 0 },
  }).state;
  assert.equal(next.players.emi.lanes[0]!.length, 0);
  assert.equal(
    next.players.emi.lanes[1]![0]!.power +
      (next.players.emi.lanes[2]![0]?.power ?? 0),
    2,
  );

  s = ready(["wicher"]);
  s.players.mimi.lanes[0] = [unit("rabbit", 3, { instanceId: 1 })];
  next = play(s, "wicher", {
    target: { player: "mimi", lane: 0, index: 0 },
  }).state;
  assert.equal(next.players.mimi.lanes[0]!.length, 0);
  assert.ok(
    next.players.mimi.lanes[1]!.length + next.players.mimi.lanes[2]!.length ===
      1,
  );

  s = ready(["latarnia"], "rudek");
  next = play(s, "latarnia", { lane: 1 }).state;
  assert.equal(next.sparks!.emi[1], true);
  s = next;
  s.players.emi.hand = [extra("latarnia")];
  s.players.emi.lanes[1] = [unit("bee", 1, { instanceId: 8 })];
  s.players.emi.deck = ["apple"];
  next = play(s, "latarnia", { lane: 1 }).state;
  assert.equal(next.players.emi.lanes[1]![0]!.power, 2);
  assert.ok(next.players.emi.hand.includes("apple"));

  s = ready(["kolysanka"]);
  s.players.emi.lanes[0] = [unit("bee", 1, { instanceId: 1 })];
  s.players.emi.lanes[2] = [unit("rabbit", 3, { instanceId: 2 })];
  next = play(s, "kolysanka").state;
  assert.equal(next.players.emi.lanes[0]![0]!.power, 2);
  assert.equal(next.players.emi.lanes[2]![0]!.power, 4);

  s = ready(["balwanek"]);
  s.players.mimi.lanes[0] = [unit("bee", 1, { instanceId: 1 })];
  next = play(s, "balwanek", { lane: 0 }).state;
  assert.equal(next.players.mimi.lanes[0]![0]!.frozen, true);

  s = ready(["biedronka"]);
  s.players.emi.lanes[0] = [
    unit("bee", 1, { instanceId: 1 }),
    unit("bee", 1, { instanceId: 2 }),
  ];
  next = play(s, "biedronka", { lane: 0 }).state;
  assert.equal(next.players.emi.lanes[0]![2]!.power, 4);
  assert.equal(next.players.emi.lanes[0]![2]!.evolved, true);

  s = ready(["sowka"]);
  s.players.emi.deck = ["apple"];
  s.players.mimi.hand = ["rabbit"];
  const owl = play(s, "sowka", { lane: 0 });
  assert.ok(owl.state.players.emi.hand.includes("apple"));
  assert.ok(owl.events.some((e) => e.type === "reveal" && e.card === "rabbit"));

  s = ready(["myszka"]);
  s.players.emi.lanes[0] = [
    unit("myszka", 1, { instanceId: 1 }),
    unit("bee", 1, { instanceId: 2 }),
  ];
  s = reduceDuel(s, { type: "end", player: "emi" }).state;
  const fed = reduceDuel(s, { type: "end", player: "mimi" });
  assert.equal(fed.state.players.emi.lanes[0]![1]!.power, 2);
  assert.ok(fed.events.some((e) => e.type === "power-change" && e.cause === "myszka"));

  s = ready(["lisek"]);
  s.players.emi.lanes[0] = [unit("bee", 1, { instanceId: 1 })];
  s.players.emi.lanes[1] = [unit("rabbit", 3, { instanceId: 2 })];
  next = play(s, "lisek", {
    lane: 2,
    targets: [
      { player: "emi", lane: 0, index: 0 },
      { player: "emi", lane: 1, index: 0 },
    ],
  }).state;
  assert.equal(next.players.emi.lanes[0]![0]!.card, "rabbit");
  assert.equal(next.players.emi.lanes[1]![0]!.card, "bee");
  assert.equal(next.players.emi.lanes[0]![0]!.power, 4);
  assert.equal(next.players.emi.lanes[1]![0]!.power, 2);

  s = ready(["mini-apple"]);
  s.players.emi.lanes[0] = [unit("bee", 1, { instanceId: 1 })];
  next = play(s, "mini-apple", {
    target: { player: "emi", lane: 0, index: 0 },
  }).state;
  assert.equal(next.players.emi.lanes[0]![0]!.power, 2);
});

test("parseDuel accepts legacy saves and new optional freeze fields", () => {
  const legacy = JSON.parse(JSON.stringify(createDuel(5))) as State;
  delete legacy.twistFlags;
  delete legacy.customLightLane;
  const parsed = parseDuel(legacy);
  assert.ok(parsed);
  parsed!.players.emi.lanes[0] = [
    unit("bee", 1, { frozen: true, instanceId: 1 }),
  ];
  assert.ok(parseDuel(parsed));
  const bad = JSON.parse(JSON.stringify(parsed)) as State;
  (bad.players.emi.lanes[0]![0] as { frozen: unknown }).frozen = "yes";
  assert.equal(parseDuel(bad), null);
});
