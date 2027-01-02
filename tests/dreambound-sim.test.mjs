import { test } from "node:test";
import assert from "node:assert/strict";
import {
  batch,
  cards,
  deck,
  legalActions,
  simulate,
} from "../tools/dreambound/sim.mjs";
test("deck and replay are deterministic", () => {
  assert.equal(deck.length, 16);
  assert.deepEqual(simulate(314), simulate(314));
  assert.deepEqual(batch(10), batch(10));
});
test("legal actions respect energy and occupied slots", () => {
  const player = {
    hand: ["bear", "bee"],
    energy: 1,
    lanes: [
      [
        { card: "bee", power: 1 },
        { card: "bee", power: 1 },
        { card: "bee", power: 1 },
      ],
      [],
      [],
    ],
  };
  const state = { players: [player, { lanes: [[], [], []] }] };
  assert.deepEqual(legalActions(state, 0), [
    { h: 1, l: 1 },
    { h: 1, l: 2 },
  ]);
  assert.equal(cards.bear.cost, 4);
});
test("batch accounting is complete", () => {
  const b = batch(100);
  assert.equal(b.firstWins + b.secondWins + b.finalDraws, 100);
  assert.equal(b.turns, 1800);
  assert.ok(b.starvedTurns <= b.deadTurns);
});

test("act scoring gives every lane equal weight, doubled only in round nine", async () => {
  const { resolveAct } = await import("../tools/dreambound/sim.mjs");
  const state = {
    players: [
      {
        lanes: [
          [{ card: "bee", power: 1 }],
          [{ card: "bee", power: 1 }],
          [{ card: "bee", power: 1 }],
        ],
      },
      { lanes: [[], [], []] },
    ],
    points: [0, 0],
  };
  resolveAct(state, 3);
  assert.deepEqual(state.points, [3, 0]);
  resolveAct(state, 6);
  assert.deepEqual(state.points, [6, 0]);
  resolveAct(state, 9);
  assert.deepEqual(state.points, [12, 0]);
});
test("chick grows after scoring and can change the next act result", async () => {
  const { resolveAct } = await import("../tools/dreambound/sim.mjs");
  const chick = { card: "chick", power: 1 };
  const state = {
    players: [
      { lanes: [[chick], [], []] },
      { lanes: [[{ card: "bee", power: 1 }], [], []] },
    ],
    points: [0, 0],
  };
  resolveAct(state, 3);
  assert.deepEqual(state.points, [0, 0]);
  assert.equal(chick.power, 2);
  resolveAct(state, 6);
  assert.deepEqual(state.points, [1, 0]);
  assert.equal(chick.power, 3);
});

test("Chapter 2 simulation is deterministic, balanced over 50 seeds per rival, and shows distinct rival identities", async () => {
  const { chapterTwoBatch } = await import("../tools/dreambound/sim.mjs");
  const { STARTER_DECK } = await import("../src/dreambound/engine.ts");

  const detA = await chapterTwoBatch(3, {
    opponents: ["rudek", "wydra"],
    difficulties: ["high"],
    decks: { starter: STARTER_DECK },
  });
  const detB = await chapterTwoBatch(3, {
    opponents: ["rudek", "wydra"],
    difficulties: ["high"],
    decks: { starter: STARTER_DECK },
  });
  assert.deepEqual(detA, detB);

  const report = await chapterTwoBatch(50, {
    difficulties: ["easy", "medium", "high"],
    decks: { starter: STARTER_DECK },
  });
  assert.equal(report.summary.length, 10);
  assert.ok(
    report.deckOverlapMax <= 8,
    `Chapter 2 deck overlap too high: ${report.deckOverlapMax}`,
  );
  assert.deepEqual(
    report.extremes,
    [],
    `Found extreme win rates: ${JSON.stringify(report.extremes)}`,
  );
  for (const row of report.summary) {
    assert.ok(
      row.winRate >= 0.2 && row.winRate <= 0.8,
      `${row.opponent} overall win rate out of bounds: ${row.winRate}`,
    );
  }
  const byId = Object.fromEntries(report.summary.map((s) => [s.opponent, s]));
  assert.ok(
    byId.wydra.rivalMoves > byId.borsuk.rivalMoves,
    "Wydra should make more moves than Borsuk",
  );
  assert.ok(
    byId.borsuk.rivalShieldsGained > byId.wydra.rivalShieldsGained,
    "Borsuk should gain more shields than Wydra",
  );
  assert.ok(
    byId.kruk.rivalSpells > byId.wydra.rivalSpells,
    "Kruk should cast more spells than Wydra",
  );
  assert.ok(
    byId.salamandra.rivalSparksConsumed > 0,
    "Salamandra should actively consume sparks",
  );
});
