/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  initial,
  reduce,
  counts,
  equation,
  guessReveal,
  doneSpeech,
  kitchenPrompt,
  slotInfo,
  split,
  stepOf,
  stepLabels,
  pulseSlots,
  type Game,
  type Action,
} from "../src/game.ts";
import {
  SLOTS,
  TRAY,
  eightPlusFive,
  ninePlusThree,
  sevenPlusThree,
  sixPlusFour,
  ninePlusFive,
  ninePlusSix,
  kitchenOrders,
  nextOrder,
  guessNumbers,
  guessSlot,
  orderTotal,
  traySlotOffset,
  doneHit,
  doneMiss,
  doneUnknown,
  type Slot,
  type Mission,
} from "../src/missions.ts";
import type { Answer } from "../src/game.ts";

const tap = (game: Game, slot: Slot) => reduce(game, { type: "tap", slot });
const drag = (game: Game, from: Slot, to: Slot) =>
  reduce(game, { type: "drag", from, to });
const check = (game: Game) => reduce(game, { type: "check" });
const undo = (game: Game) => reduce(game, { type: "undo" });
const begin = (game: Game) => reduce(game, { type: "begin" });
const predict = (game: Game, answer: Answer = "unknown") =>
  reduce(game, { type: "predict", answer });
const play = (mission: Mission) => predict(begin(initial(mission)));

function ids(mission: Mission) {
  return Array.from(
    { length: mission.initial + mission.delivery },
    (_, i) => i,
  );
}
function verify({ board, mission }: Game, n: number) {
  const total = mission.initial + mission.delivery;
  assert.deepEqual(
    board.slots
      .filter((x) => x !== null)
      .map((x) => x.id)
      .sort((a, b) => a - b),
    ids(mission),
  );
  assert.deepEqual(counts(board), {
    basket: n,
    tray: total - n,
    total,
  });
}
function fill(game: Game) {
  let next = game;
  const need = 10 - next.mission.initial;
  const leaves = SLOTS.filter(
    (slot) => next.board.slots[slot]?.kind === "leaf" && slot >= 10,
  );
  const seats = SLOTS.filter(
    (slot) => slot < 10 && next.board.slots[slot] === null,
  );
  for (let i = 0; i < need; i++) {
    const from = leaves[i],
      to = seats[i];
    if (from === undefined || to === undefined) throw new Error("fill");
    next = tap(tap(next, from), to);
  }
  return next;
}
function discover(game: Game) {
  let next = game;
  for (const slot of SLOTS) {
    if (next.board.slots[slot]?.kind === "leaf") next = tap(next, slot);
  }
  return next;
}

test("Ticket, prediction and the first packing cue stay warm for every answer", () => {
  const start = initial(eightPlusFive);
  assert.equal(start.stage, "ticket");
  assert.equal(start.cue, "ticket");
  assert.equal(equation(start), "8 + 5");
  const asking = begin(start);
  assert.equal(asking.stage, "predict");
  assert.equal(asking.cue, "predict");
  for (const answer of [12, 13, "unknown"] as const) {
    const ready = predict(asking, answer);
    assert.equal(ready.stage, "play");
    assert.equal(ready.prediction, answer);
    assert.equal(ready.cue, "together");
    assert.equal(stepOf(ready), 1);
    assert.deepEqual(stepLabels(ready)[0], "Weź bao z listkiem");
    const pulse = pulseSlots(ready);
    assert.equal(pulse.leaf, 10);
    assert.equal(pulse.empty, 8);
    assert.equal(slotInfo(ready, 10).pulse, true);
    assert.equal(slotInfo(ready, 8).pulse, true);
  }
  assert.deepEqual(guessNumbers(eightPlusFive), [13, 14, 15]);
  assert.deepEqual(guessNumbers(ninePlusThree), [11, 12, 13]);
  assert.deepEqual(guessNumbers(sevenPlusThree), [8, 9, 10]);
  assert.deepEqual(guessNumbers(sixPlusFour), [10, 11, 12]);
  assert.deepEqual(guessNumbers(ninePlusFive), [13, 14, 15]);
  assert.deepEqual(guessNumbers(ninePlusSix), [13, 14, 15]);
  assert.equal(orderTotal(eightPlusFive), 13);
  assert.equal(
    guessReveal(13, 13).text,
    "Trafiłaś! Twój typ 13 to strzał w dziesiątkę!",
  );
  assert.equal(guessReveal(13, 13).match, true);
  assert.equal(
    guessReveal(12, 13).text,
    "Blisko! Twój typ to 12, a razem jest 13 — świetnie sprawdzone!",
  );
  assert.equal(guessReveal(12, 13).match, false);
  assert.equal(doneSpeech(13, 13), doneHit);
  assert.equal(doneSpeech(12, 13), doneMiss);
  assert.equal(doneSpeech("unknown", 13), doneUnknown);
  assert.match(doneHit.caption, /Gratulacje! Podałaś poprawną odpowiedź!/);
  assert.match(doneMiss.caption, /^Prawie!/);
  assert.match(doneUnknown.caption, /Razem odkryliśmy poprawną odpowiedź!/);
});

test("The starting eight stay put; an empty space never moves a bun automatically", () => {
  const b = play(eightPlusFive);
  verify(b, 8);
  assert.equal(tap(b, 0).cue, "wrong");
  assert.equal(tap(b, 0).shake, 0);
  assert.equal(tap(b, 0).hint, 1);
  assert.equal(slotInfo(tap(b, 0), 10).highlight, true);
  assert.equal(tap(b, 8).cue, "empty");
  assert.equal(drag(b, 2, 8), b);
  assert.equal(check(b).board.phase, "packing");
  assert.equal(check(b).cue, "space");
  assert.deepEqual(tap(tap(b, 11), 11).board.selected, null);
});

test("A missed leaf tap wobbles and a found leaf lights up", () => {
  const packed = fill(play(eightPlusFive));
  const checked = check(packed);
  const missed = tap(checked, 0);
  assert.equal(missed.shake, 0);
  assert.equal(missed.board.found.length, 0);
  assert.equal(missed.hint, 1);
  const found = tap(checked, 8);
  assert.equal(found.hit, 8);
  assert.equal(found.board.phase, "checked");
  assert.deepEqual([...found.board.found], [8]);
  assert.equal(slotInfo(found, 8).marked, true);
});

test("Kitchen orders keep making-to-10 math and add festival flavors", () => {
  assert.equal(eightPlusFive.flavorName, "Bao z mango");
  assert.equal(ninePlusThree.flavorName, "Bao z jagodami");
  assert.equal(sevenPlusThree.flavorName, "Bao z matchą");
  assert.equal(sixPlusFour.flavorName, "Bao z mango");
  assert.equal(ninePlusFive.flavorName, "Bao z jagodami");
  assert.equal(ninePlusSix.flavorName, "Bao z matchą");
  assert.equal(eightPlusFive.initial + eightPlusFive.delivery, 13);
  assert.equal(ninePlusThree.initial + ninePlusThree.delivery, 12);
  assert.equal(sevenPlusThree.initial + sevenPlusThree.delivery, 10);
  assert.equal(sixPlusFour.initial + sixPlusFour.delivery, 10);
  assert.equal(ninePlusFive.initial + ninePlusFive.delivery, 14);
  assert.equal(ninePlusSix.initial + ninePlusSix.delivery, 15);
  assert.equal(TRAY, 6);
  assert.equal(SLOTS.length, 16);
  assert.equal(kitchenOrders.length, 6);
});

test("Kitchen totals stay varied and the correct prediction is not always the middle button", () => {
  const totals = kitchenOrders.map((order) => orderTotal(order));
  assert.equal(totals.filter((total) => total === 13).length, 1);
  assert.deepEqual([...totals].sort((a, b) => a - b), [10, 10, 12, 13, 14, 15]);
  const slots = kitchenOrders.map((order) => guessSlot(order));
  assert.equal(slots.every((slot) => slot === 1), false);
  assert.deepEqual(slots, [0, 1, 2, 0, 1, 2]);
  for (const order of kitchenOrders) {
    const guesses = guessNumbers(order);
    assert.equal(guesses.length, 3);
    assert.equal(guesses.includes(orderTotal(order)), true);
    assert.equal(guesses[0]! < guesses[1]! && guesses[1]! < guesses[2]!, true);
    assert.equal(order.delivery <= TRAY, true);
  }
});

test("Every ordered pair of leaves and both orders of seats conserve all 13 identities", () => {
  for (const first of SLOTS.slice(10, 15))
    for (const second of SLOTS.slice(10, 15)) {
      if (first === second) continue;
      for (const seat of [8, 9] as const) {
        const other = seat === 8 ? 9 : 8;
        const start = play(eightPlusFive);
        const nine = tap(tap(start, first), seat);
        assert.deepEqual(
          nine.board.slots,
          drag(start, first, seat).board.slots,
        );
        verify(start, 8);
        verify(nine, 9);
        assert.equal(nine.cue, "remain");
        assert.equal(
          nine.mission.prompts[nine.cue].caption.includes("wolne"),
          true,
        );
        assert.equal(pulseSlots(nine).leaf, null);
        assert.equal(check(nine).board.phase, "packing");
        assert.equal(equation(check(nine)), "9 + 4");
        assert.equal(drag(nine, second, seat).board, nine.board);
        const ten = tap(tap(nine, second), other);
        verify(ten, 10);
        assert.equal(equation(ten), "10 + 3");
        assert.equal(ten.cue, "full");
        assert.equal(stepOf(ten), 3);
        assert.deepEqual(
          tap(tap(ten, other), second).board.slots,
          nine.board.slots,
        );
        assert.deepEqual(undo(ten).board.slots, nine.board.slots);
        const ok = check(ten);
        assert.equal(equation(ok), "0 + 0 = 0");
        assert.equal(ok.board.phase, "checked");
        assert.equal(ok.cue, "found");
        assert.equal(check(ok).board.phase, "checked");
        assert.equal(drag(ok, seat, first).board, ok.board);
        const found = discover(ok);
        assert.deepEqual(
          [...found.board.found].sort((a, b) => a - b),
          [8, 9, 10, 11, 12],
        );
        assert.equal(found.board.phase, "celebrate");
        assert.equal(found.cue, "done");
        assert.equal(kitchenPrompt(found), doneUnknown);
        assert.deepEqual(split(found), { basket: 2, tray: 3, total: 5 });
        assert.equal(equation(found), "8 + 5 = 10 + 3 = 13");
        assert.equal(undo(found).board.found.length, 4);
        verify(found, 10);
        const packed = check(found);
        assert.equal(packed.board.phase, "closed");
        assert.equal(packed.cue, "ready");
        const served = reduce(packed, { type: "serve" });
        assert.equal(served.stage, "choice");
        assert.equal(reduce(served, { type: "again" }).stage, "ticket");
        assert.equal(
          reduce(served, { type: "next", mission: nextOrder(served.mission) })
            .mission.id,
          "93",
        );
        assert.equal(nextOrder(sevenPlusThree).id, "64");
        assert.equal(nextOrder(ninePlusSix).id, "85");
        assert.equal(reduce(served, { type: "end" }).stage, "farewell");
      }
    }
});

test("Undo, hints, demo help and restart can be replayed without the browser", () => {
  const start = play(eightPlusFive);
  const hinted = reduce(reduce(start, { type: "help" }), { type: "help" });
  assert.equal(hinted.cue, "where");
  assert.equal(slotInfo(hinted, 8).highlight, true);
  assert.equal(slotInfo(hinted, 9).highlight, true);
  assert.equal(slotInfo(hinted, 10).highlight, false);
  const stuck = tap(tap(start, 0), 1);
  assert.equal(stuck.stuck, 2);
  assert.equal(stuck.offerDemo, true);
  const shown = reduce(stuck, { type: "demo" });
  assert.equal(counts(shown.board).basket, 9);
  assert.equal(shown.cue, "demo");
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
  assert.equal(result.hint, 2);
  assert.equal(slotInfo(result, 9).highlight, true);
  assert.equal(slotInfo(result, 10).highlight, false);
  assert.deepEqual(undo(result).board.slots, start.board.slots);
  const asking = reduce(result, { type: "askReset" });
  assert.equal(asking.confirmReset, true);
  assert.equal(asking.board, result.board);
  assert.equal(reduce(asking, { type: "cancelReset" }).cue, "stay");
  assert.deepEqual(reduce(asking, { type: "reset" }).stage, "ticket");
  for (const mission of kitchenOrders) {
    for (const { recording } of Object.values(mission.prompts)) {
      assert(
        existsSync(new URL(`../public/voice/${recording}`, import.meta.url)),
        recording,
      );
    }
  }
});

test("Nine plus three uses a one-and-two split and its own ticket", () => {
  const start = play(ninePlusThree);
  assert.equal(start.mission.prompts.ticket.recording, "ticket93.mp3");
  assert.equal(equation(start), "9 + 3");
  assert.equal(slotInfo(start, 8).leaf, false);
  assert.equal(slotInfo(start, 13).vacant, true);
  const packed = fill(start);
  assert.equal(packed.cue, "full");
  const result = check(packed);
  assert.equal(result.cue, "found");
  const found = discover(result);
  assert.equal(found.board.phase, "celebrate");
  assert.deepEqual(split(found), { basket: 1, tray: 2, total: 3 });
  assert.equal(equation(found), "9 + 3 = 10 + 2 = 12");
  assert.equal(kitchenPrompt(found).recording, "doneunknown.mp3");
  const hit = discover(check(fill(predict(begin(initial(ninePlusThree)), 12))));
  assert.equal(kitchenPrompt(hit).caption, doneHit.caption);
  assert.equal(kitchenPrompt(hit).recording, "donehit.mp3");
  const miss = discover(check(fill(predict(begin(initial(ninePlusThree)), 11))));
  assert.equal(kitchenPrompt(miss).caption, doneMiss.caption);
  assert.equal(kitchenPrompt(miss).recording, "donemiss.mp3");
  assert.equal(kitchenPrompt(miss).caption.startsWith("Prawie!"), true);
});

test("Seven plus three is an exact fit with a joyful zero remainder", () => {
  const start = play(sevenPlusThree);
  verify(start, 7);
  assert.equal(pulseSlots(start).empty, 7);
  const afterOne = tap(tap(start, 10), 7);
  assert.equal(afterOne.cue, "pick");
  const afterTwo = tap(tap(afterOne, 11), 8);
  assert.equal(afterTwo.cue, "remain");
  const full = tap(tap(afterTwo, 12), 9);
  verify(full, 10);
  assert.equal(full.cue, "exact");
  assert.equal(
    full.mission.prompts.exact.caption,
    "Koszyk pełny! Wszystkie się zmieściły!",
  );
  const checked = check(full);
  assert.equal(checked.cue, "found");
  const found = discover(checked);
  assert.equal(found.board.phase, "celebrate");
  assert.deepEqual(split(found), { basket: 3, tray: 0, total: 3 });
  assert.equal(equation(found), "7 + 3 = 10");
  assert.equal(check(found).cue, "ready");
});

test("Six plus four fills the last four seats and keeps every leaf in the basket", () => {
  const start = play(sixPlusFour);
  verify(start, 6);
  assert.equal(equation(start), "6 + 4");
  assert.equal(pulseSlots(start).empty, 6);
  assert.equal(start.mission.prompts.ticket.recording, "ticket64.mp3");
  const packed = fill(start);
  verify(packed, 10);
  assert.equal(packed.cue, "exact");
  const found = discover(check(packed));
  assert.equal(found.board.phase, "celebrate");
  assert.deepEqual(split(found), { basket: 4, tray: 0, total: 4 });
  assert.equal(equation(found), "6 + 4 = 10");
  assert.equal(found.mission.prompts.found.recording, "found64.mp3");
});

test("Nine plus five moves one bun to make ten and leaves four on the tray", () => {
  const start = play(ninePlusFive);
  verify(start, 9);
  assert.equal(equation(start), "9 + 5");
  assert.equal(slotInfo(start, 14).leaf, true);
  assert.equal(slotInfo(start, 15).vacant, true);
  const packed = fill(start);
  verify(packed, 10);
  assert.equal(packed.cue, "full");
  assert.equal(
    packed.mission.prompts.full.caption,
    "Koszyk pełny! Zostały cztery bao na tacce.",
  );
  const found = discover(check(packed));
  assert.deepEqual(split(found), { basket: 1, tray: 4, total: 5 });
  assert.equal(equation(found), "9 + 5 = 10 + 4 = 14");
});

test("Nine plus six needs a six-slot tray, then a one-and-five split", () => {
  const start = play(ninePlusSix);
  verify(start, 9);
  assert.equal(equation(start), "9 + 6");
  assert.equal(counts(start.board).tray, 6);
  assert.equal(slotInfo(start, 15).leaf, true);
  assert.equal(
    start.board.slots.filter((piece) => piece?.kind === "leaf").length,
    6,
  );
  const packed = fill(start);
  verify(packed, 10);
  assert.equal(packed.cue, "full");
  assert.equal(counts(packed.board).tray, 5);
  const found = discover(check(packed));
  assert.equal(found.board.phase, "celebrate");
  assert.deepEqual(split(found), { basket: 1, tray: 5, total: 6 });
  assert.equal(equation(found), "9 + 6 = 10 + 5 = 15");
  assert.equal(found.mission.prompts.found.recording, "found76.mp3");
  assert.equal(reduce(found, { type: "check" }).board.phase, "closed");
});

test("The six-bao tray uses a 2 by 3 grid while smaller deliveries keep the classic layout", () => {
  assert.deepEqual(traySlotOffset(0, 5), { x: -1, z: -0.52 });
  assert.deepEqual(traySlotOffset(3, 5), { x: -0.5, z: 0.52 });
  assert.deepEqual(traySlotOffset(4, 5), { x: 0.5, z: 0.52 });
  assert.deepEqual(traySlotOffset(0, 6), { x: -1, z: -0.52 });
  assert.deepEqual(traySlotOffset(2, 6), { x: 1, z: -0.52 });
  assert.deepEqual(traySlotOffset(3, 6), { x: -1, z: 0.52 });
  assert.deepEqual(traySlotOffset(4, 6), { x: 0, z: 0.52 });
  assert.deepEqual(traySlotOffset(5, 6), { x: 1, z: 0.52 });
});

test("A different ready rule needs no changes to the reducer or renderer", () => {
  const leaveFour = {
    ...eightPlusFive,
    ready: ({ tray }) => tray === 4,
  } satisfies Mission;
  const start = play(leaveFour);
  assert.equal(check(drag(start, 10, 9)).board.phase, "checked");
  assert.throws(
    () => initial({ ...eightPlusFive, initial: 5, delivery: 1 }),
    /Unreachable/,
  );
});
