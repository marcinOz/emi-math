/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  initial,
  reduce,
  counts,
  equation,
  slotInfo,
  type Game,
  type Action,
} from "../src/game.ts";
import {
  SLOTS,
  eightPlusFive,
  type Slot,
  type Mission,
} from "../src/missions.ts";

const tap = (game: Game, slot: Slot) => reduce(game, { type: "tap", slot });
const drag = (game: Game, from: Slot, to: Slot) =>
  reduce(game, { type: "drag", from, to });
const check = (game: Game) => reduce(game, { type: "check" });
const undo = (game: Game) => reduce(game, { type: "undo" });

const all = Array.from({ length: 13 }, (_, i) => i);
function verify({ board }: Game, n: number) {
  assert.deepEqual(
    board.slots
      .filter((x) => x !== null)
      .map((x) => x.id)
      .sort((a, b) => a - b),
    all,
  );
  assert.deepEqual(counts(board), {
    basket: n,
    tray: 13 - n,
    total: 13,
  });
}

test("The starting eight stay put; an empty space never moves a bun automatically", () => {
  const b = initial(eightPlusFive);
  verify(b, 8);
  for (const i of SLOTS.slice(0, 10)) assert.equal(tap(b, i).board, b.board);
  assert.equal(drag(b, 2, 8), b);
  assert.equal(check(b).board.phase, "packing");
  assert.deepEqual(tap(tap(b, 11), 11), b);
});
test("Every ordered pair of leaves and both orders of seats conserve all 13 identities", () => {
  for (const first of SLOTS.slice(10))
    for (const second of SLOTS.slice(10)) {
      if (first === second) continue;
      for (const seat of [8, 9] as const) {
        const other = seat === 8 ? 9 : 8;
        const start = initial(eightPlusFive);
        const nine = tap(tap(start, first), seat);
        assert.deepEqual(nine, drag(start, first, seat));
        verify(start, 8);
        verify(nine, 9);
        assert.equal(check(nine).board.phase, "packing");
        assert.equal(equation(check(nine)), "9 + 4 = ?");
        assert.equal(drag(nine, second, seat), nine);
        const ten = tap(tap(nine, second), other);
        verify(ten, 10);
        assert.equal(equation(ten), "10 + 3 = ?");
        assert.deepEqual(tap(tap(ten, other), second).board, nine.board);
        assert.deepEqual(undo(ten).board, nine.board);
        const ok = check(ten);
        assert.equal(equation(ok), "8 + 5 = 10 + 3 = 13");
        assert.equal(ok.board.phase, "checked");
        assert.equal(drag(ok, seat, first), ok);
        const closed = check(ok);
        assert.equal(closed.board.phase, "closed");
        assert.deepEqual(check(closed).board, ok.board);
        assert.deepEqual(undo(closed).board, ok.board);
        let found = ok;
        for (const i of SLOTS) found = tap(tap(found, i), i);
        assert.deepEqual(
          [...found.board.found].sort((a, b) => a - b),
          [8, 9, 10, 11, 12],
        );
        assert.equal(found.cue, "done");
        assert.equal(undo(found).board.found.length, 4);
        verify(found, 10);
      }
    }
});

test("Undo, hints, checks and restart can be replayed without the browser", () => {
  const start = initial(eightPlusFive);
  const actions: Action[] = [
    { type: "help" },
    { type: "help" },
    { type: "help" },
    { type: "tap", slot: 11 },
    { type: "undo" },
    { type: "drag", from: 10, to: 8 },
    { type: "check" },
  ];
  const result = actions.reduce(reduce, start);
  assert.deepEqual(actions.reduce(reduce, start), result);
  assert.equal(result.cue, "space");
  assert.equal(slotInfo(result, 9).highlight, true);
  assert.deepEqual(undo(result), start);
  const confirmation = reduce(result, { type: "reset" });
  assert.equal(confirmation.board, result.board);
  assert.deepEqual(reduce(confirmation, { type: "reset" }), start);
  for (const { recording } of Object.values(eightPlusFive.prompts)) {
    assert(
      existsSync(new URL(`../public/voice/${recording}`, import.meta.url)),
      recording,
    );
  }
});

test("Changing the addends changes the identities, target and decomposition", () => {
  // Logic-only fixture; a published variant also needs its own captions and audio.
  const ninePlusFour = {
    ...eightPlusFive,
    initial: 9,
    delivery: 4,
  } satisfies Mission;
  const start = initial(ninePlusFour);
  assert.equal(equation(start), "9 + 4 = ?");
  assert.equal(slotInfo(start, 8).leaf, false);
  assert.equal(slotInfo(start, 14).vacant, true);
  const result = check(drag(start, 13, 9));
  assert.equal(equation(result), "9 + 4 = 10 + 3 = 13");
  assert.equal(
    ([9, 10, 11, 12] as const).reduce((g, i) => tap(g, i), result).cue,
    "done",
  );
});
test("A different ready rule needs no changes to the reducer or renderer", () => {
  const leaveFour = {
    ...eightPlusFive,
    ready: ({ tray }) => tray === 4,
  } satisfies Mission;
  assert.equal(check(drag(initial(leaveFour), 10, 9)).board.phase, "checked");
  assert.throws(
    () => initial({ ...eightPlusFive, initial: 5, delivery: 1 }),
    /Unreachable/,
  );
});
