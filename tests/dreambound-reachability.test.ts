import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  CARDS,
  OPPONENT_IDS,
  chooseAiAction,
  createDuel,
  reduceDuel,
} from "../src/dreambound/engine.ts";
import { cardArt } from "../src/dreambound/art.ts";

const BOARD_TOKENS = new Set(["odbicie", "kropelka", "mini-apple"]);
const LEGACY_ATLAS = new Set([
  "bee",
  "chicken",
  "rabbit",
  "frog",
  "dragon",
  "panda",
  "fox",
  "bear",
  "apple",
  "snowflake",
  "cake",
  "mirror",
]);
const canRender = (id: string) =>
  Object.hasOwn(CARDS, id) || BOARD_TOKENS.has(id);
const hasArt = (id: string) => Boolean(cardArt(id, "/")) || LEGACY_ATLAS.has(id);

test("every chapter 1-2 duel only exposes cards the live board can render", () => {
  for (const opponent of OPPONENT_IDS) {
    let state = createDuel(31, undefined, opponent, "high");
    let steps = 0;
    while (state.phase !== "finished" && steps++ < 500) {
      for (const player of ["emi", "mimi"] as const) {
        const side = state.players[player];
        for (const id of [...side.deck, ...side.hand]) {
          assert.equal(
            canRender(id),
            true,
            `${opponent}: unregistered card ${id} reached a hand or deck`,
          );
          assert.ok(
            hasArt(id),
            `${opponent}: missing art for reachable card ${id}`,
          );
        }
        for (const id of side.discard) {
          assert.equal(
            canRender(id),
            true,
            `${opponent}: unregistered discard card ${id}`,
          );
          assert.ok(hasArt(id), `${opponent}: missing discard art ${id}`);
        }
        for (const lane of side.lanes)
          for (const creature of lane) {
            assert.equal(
              canRender(creature.card),
              true,
              `${opponent}: unregistered board card ${creature.card}`,
            );
            assert.ok(
              hasArt(creature.card),
              `${opponent}: missing board art ${creature.card}`,
            );
          }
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
  assert.equal(cardArt("odbicie", "/"), "/dreambound/odbicie.webp");
});
