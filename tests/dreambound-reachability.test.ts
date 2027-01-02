import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  CARDS,
  OPPONENT_IDS,
  chooseAiAction,
  createDuel,
  reduceDuel,
} from "../src/dreambound/engine.ts";

const BOARD_TOKENS = new Set(["odbicie", "kropelka"]);

test("every chapter 1-2 duel only exposes cards the live board can render", () => {
  for (const opponent of OPPONENT_IDS) {
    let state = createDuel(31, undefined, opponent, "high");
    let steps = 0;
    while (state.phase !== "finished" && steps++ < 500) {
      for (const player of ["emi", "mimi"] as const) {
        const side = state.players[player];
        for (const id of [...side.deck, ...side.hand])
          assert.equal(
            Object.hasOwn(CARDS, id),
            true,
            `${opponent}: unregistered card ${id} reached a hand or deck`,
          );
        for (const id of side.discard)
          assert.equal(
            Object.hasOwn(CARDS, id) || BOARD_TOKENS.has(id),
            true,
            `${opponent}: unregistered discard card ${id}`,
          );
        for (const lane of side.lanes)
          for (const creature of lane)
            assert.equal(
              Object.hasOwn(CARDS, creature.card) || BOARD_TOKENS.has(creature.card),
              true,
              `${opponent}: unregistered board card ${creature.card}`,
            );
      }
      const action = chooseAiAction(state, (steps * 17 + 3) >>> 0);
      assert.ok(action, `${opponent} stalled at step ${steps}`);
      const next = reduceDuel(state, action);
      assert.notEqual(next.state, state, `${opponent} rejected ${action.type}`);
      state = next.state;
    }
    assert.equal(state.phase, "finished", opponent);
  }
});

test("Labedz mirror token is the only live summon and stays inspectable", () => {
  let state = createDuel(5, undefined, "labedz", "high");
  state.round = 5;
  state.currentPlayer = "emi";
  state.energy = 10;
  state.players.emi.hand = ["bee"];
  state.players.emi.lanes = [[], [], []];
  const played = reduceDuel(state, {
    type: "play",
    player: "emi",
    cardIndex: 0,
    lane: 1,
  });
  assert.equal(played.state.players.emi.lanes[1]![1]!.card, "odbicie");
  assert.equal(Object.hasOwn(CARDS, "odbicie"), false);
});
