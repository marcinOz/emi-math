import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  createDuel,
  legalActions,
  manaStatus,
  parseDuel,
  reduceDuel,
} from "../src/dreambound/engine.ts";

test("mana persists for each player, undo restores it, and next turn respects initiative", () => {
  let state = createDuel(1);
  assert.deepEqual(manaStatus(state, "emi"), { amount: 2, max: 2, next: 3 });
  assert.deepEqual(manaStatus(state, "mimi"), { amount: 0, max: 2, next: 2 });
  const play = legalActions(state, "emi").find(
    (action) => action.type === "play",
  )!;
  state = reduceDuel(state, play).state;
  const remaining = state.energy;
  assert.ok(remaining < 2);
  state = reduceDuel(state, { type: "undo", player: "emi" }).state;
  assert.equal(manaStatus(state, "emi").amount, 2);
  state = reduceDuel(state, play).state;
  state = reduceDuel(state, { type: "end", player: "emi" }).state;
  assert.deepEqual(manaStatus(state, "emi"), {
    amount: remaining,
    max: 2,
    next: 3,
  });
  assert.deepEqual(manaStatus(state, "mimi"), { amount: 2, max: 2, next: 3 });
  state = reduceDuel(state, { type: "end", player: "mimi" }).state;
  assert.deepEqual(manaStatus(state, "emi"), {
    amount: remaining,
    max: 2,
    next: 3,
  });
  assert.deepEqual(manaStatus(state, "mimi"), { amount: 3, max: 3, next: 4 });
  state = reduceDuel(state, { type: "end", player: "mimi" }).state;
  assert.deepEqual(manaStatus(state, "emi"), { amount: 3, max: 3, next: 4 });
  assert.deepEqual(manaStatus(state, "mimi"), { amount: 3, max: 3, next: 4 });
});
test("old saves remain readable, and tiebreak resets mana snapshots", () => {
  let state = createDuel(2);
  delete state.mana;
  assert.ok(parseDuel(state));
  assert.equal(manaStatus(state, "mimi").amount, 0);
  state.round = 9;
  state.turnsThisRound = 1;
  state.currentPlayer = "mimi";
  state.initiative = "emi";
  state.energy = 10;
  state = reduceDuel(state, { type: "end", player: "mimi" }).state;
  assert.equal(state.phase, "tiebreak");
  assert.deepEqual(manaStatus(state, "mimi"), { amount: 5, max: 5, next: 5 });
  assert.deepEqual(manaStatus(state, "emi"), { amount: 0, max: 5, next: 5 });
  const invalid = structuredClone(state);
  invalid.mana!.emi.amount = 99;
  assert.equal(parseDuel(invalid), null);
});

test("saved mana snapshots reject malformed and out-of-range numbers", () => {
  for (const [amount, max] of [
    [-1, 2],
    [3, 2],
    [0, 0],
    [0, 1],
    [0, 11],
    [1.5, 2],
    [0, 2.5],
    [NaN, 2],
    [0, Infinity],
  ]) {
    const state = createDuel(3);
    state.mana!.emi = { amount: amount!, max: max! };
    assert.equal(parseDuel(state), null, `accepted ${amount}/${max}`);
  }
  for (const [amount, max] of [
    [0, 2],
    [2, 2],
    [10, 10],
  ]) {
    const state = createDuel(3);
    state.mana!.mimi = { amount: amount!, max: max! };
    assert.ok(parseDuel(state), `rejected ${amount}/${max}`);
  }
});
