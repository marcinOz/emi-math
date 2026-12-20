/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  initialSteamer,
  reduceSteamer,
  steamerCounts,
  steamerEquation,
  steamerGuessReveal,
  steamerPieces,
  steamerReady,
  steamerTierLabel,
  type SteamerGame,
} from "../src/steamer-game.ts";
import {
  sixteenBao,
  twelveBao,
  twentyBao,
  steamerGuesses,
  steamerMissions,
  steamerOnes,
  steamerTens,
  type BasketSlot,
  type SteamerMission,
} from "../src/steamers.ts";
import {
  completeSteamer,
  emptySave,
  parseSave,
  serializeSave,
  steamerProgress,
} from "../src/festival.ts";

const begin = (game: SteamerGame) => reduceSteamer(game, { type: "begin" });
const predict = (game: SteamerGame) =>
  reduceSteamer(game, { type: "predict", answer: "unknown" });
const play = (mission: SteamerMission) => predict(begin(initialSteamer(mission)));
const tapLoose = (game: SteamerGame, id: number) =>
  reduceSteamer(game, { type: "tapLoose", id });
const tapBasket = (game: SteamerGame, slot: BasketSlot) =>
  reduceSteamer(game, { type: "tapBasket", slot });
const seal = (game: SteamerGame) => reduceSteamer(game, { type: "seal" });
const unpack = (game: SteamerGame, tier = 0) =>
  reduceSteamer(game, { type: "unpack", tier });
const undo = (game: SteamerGame) => reduceSteamer(game, { type: "undo" });

function packCount(game: SteamerGame, n: number) {
  let next = game;
  for (let i = 0; i < n; i++) {
    const id = next.board.loose[0];
    const slot = next.board.basket.findIndex((item) => item === null) as BasketSlot;
    if (id === undefined || slot < 0) throw new Error("pack");
    next = tapBasket(tapLoose(next, id), slot);
  }
  return next;
}

function conserve(game: SteamerGame) {
  assert.deepEqual(steamerPieces(game.board), [
    ...Array.from({ length: game.mission.total }, (_, i) => i),
  ]);
  assert.equal(steamerCounts(game.board).total, game.mission.total);
}

test("B3 tickets keep the total visible and hide the tens-and-ones split", () => {
  const start = initialSteamer(sixteenBao);
  assert.equal(start.stage, "ticket");
  assert.equal(steamerEquation(start), "16");
  assert.equal(steamerCounts(start.board).ones, 16);
  assert.equal(steamerCounts(start.board).tens, 0);
  assert.deepEqual(steamerGuesses(sixteenBao), [1, 2, 3]);
  assert.deepEqual(steamerGuesses(twelveBao), [0, 1, 2]);
  assert.deepEqual(steamerGuesses(twentyBao), [0, 1, 2]);
  assert.equal(steamerTens(16), 1);
  assert.equal(steamerOnes(16), 6);
  assert.equal(steamerTens(12), 1);
  assert.equal(steamerOnes(12), 2);
  assert.equal(steamerTens(20), 2);
  assert.equal(steamerOnes(20), 0);
  const asking = begin(start);
  assert.equal(asking.stage, "predict");
  assert.equal(asking.mission.prompts.predict.caption, "Ile pełnych pięter ułożysz?");
  assert.equal(predict(asking).cue, "pack");
});

test("Sixteen bao pack into one sealed ten and six loose ones", () => {
  let game = play(sixteenBao);
  conserve(game);
  game = packCount(game, 10);
  conserve(game);
  assert.equal(steamerCounts(game.board).basket, 10);
  assert.equal(game.cue, "full");
  assert.equal(steamerEquation(game), "16");
  game = seal(game);
  conserve(game);
  assert.equal(game.stage, "packed");
  assert.equal(steamerReady(game), true);
  assert.deepEqual(steamerCounts(game.board), {
    tens: 1,
    ones: 6,
    basket: 0,
    loose: 6,
    total: 16,
  });
  assert.equal(steamerEquation(game), "10 + 6 = 16");
  assert.equal(game.cue, "unpack");
  const opened = unpack(game);
  conserve(opened);
  assert.equal(opened.stage, "conserved");
  assert.equal(opened.cue, "same");
  assert.equal(steamerCounts(opened.board).tens, 0);
  assert.equal(steamerCounts(opened.board).ones, 16);
  assert.equal(steamerCounts(opened.board).basket, 10);
  assert.equal(opened.board.loose.length, 6);
  assert.match(opened.mission.prompts.same.caption, /szesnaście bao/);
  assert.equal(steamerEquation(opened), "16");
});

test("Twelve bao leave two loose after one sealed tier", () => {
  let game = packCount(play(twelveBao), 10);
  game = seal(game);
  conserve(game);
  assert.equal(game.stage, "packed");
  assert.deepEqual(steamerCounts(game.board), {
    tens: 1,
    ones: 2,
    basket: 0,
    loose: 2,
    total: 12,
  });
  assert.equal(steamerEquation(game), "10 + 2 = 12");
  const opened = unpack(game);
  conserve(opened);
  assert.equal(steamerCounts(opened.board).total, 12);
  assert.equal(steamerCounts(opened.board).basket, 10);
  assert.equal(opened.board.loose.length, 2);
});

test("Twenty bao need two sealed tiers and unpacking still keeps twenty", () => {
  let game = packCount(play(twentyBao), 10);
  game = seal(game);
  conserve(game);
  assert.equal(game.stage, "play");
  assert.equal(game.cue, "seal");
  assert.equal(steamerCounts(game.board).tens, 1);
  assert.equal(steamerCounts(game.board).loose, 10);
  game = packCount(game, 10);
  game = seal(game);
  conserve(game);
  assert.equal(game.stage, "packed");
  assert.deepEqual(steamerCounts(game.board), {
    tens: 2,
    ones: 0,
    basket: 0,
    loose: 0,
    total: 20,
  });
  assert.equal(steamerEquation(game), "10 + 10 = 20");
  const opened = unpack(game, 1);
  conserve(opened);
  assert.equal(steamerCounts(opened.board).tens, 1);
  assert.equal(steamerCounts(opened.board).basket, 10);
  assert.equal(steamerCounts(opened.board).ones, 10);
  assert.equal(steamerCounts(opened.board).total, 20);
});

test("Undo restores packing and unpacking without losing bao", () => {
  const start = play(sixteenBao);
  const packed = packCount(start, 4);
  conserve(packed);
  assert.equal(steamerCounts(undo(packed).board).basket, 3);
  const sealed = seal(packCount(play(sixteenBao), 10));
  const opened = unpack(sealed);
  const restored = undo(opened);
  conserve(restored);
  assert.equal(restored.board.tiers.length, 1);
  assert.equal(restored.board.loose.length, 6);
});

test("B3 steps stay clear while packing, sealing, and checking conservation", async () => {
  const { steamerStep, steamerStepLabels } = await import("../src/steamer-game.ts");
  const packing = play(sixteenBao);
  assert.deepEqual(steamerStepLabels(packing), [
    "Włóż 10 bao do koszyka",
    "Zamknij pełne piętro",
    "Rozpakuj i sprawdź",
  ]);
  assert.equal(steamerStep(packing), 1);
  const full = packCount(packing, 10);
  assert.equal(steamerStep(full), 2);
  const packed = seal(full);
  assert.equal(steamerStep(packed), 3);
  const opened = unpack(packed);
  assert.equal(steamerStep(opened), 3);
  assert.equal(steamerStepLabels(opened)[2], "Sprawdź wynik");
  assert.equal(sixteenBao.flavor, "mango");
  assert.equal(twelveBao.flavor, "berry");
  assert.equal(twentyBao.flavor, "matcha");
});

test("Steamer progress stays compatible with older kitchen saves", () => {
  const old = parseSave(
    JSON.stringify({ completed: ["85", "93", "73"], keepsakes: ["hat", "pin", "apron"] }),
  );
  assert.deepEqual(old.keepsakes, ["hat", "pin", "apron"]);
  assert.equal(steamerProgress(old).complete, false);
  const one = completeSteamer(old, "16");
  assert.deepEqual(one.gifts, []);
  const two = completeSteamer(one.save, "12");
  const three = completeSteamer(two.save, "20");
  assert.deepEqual(three.gifts, ["steamer"]);
  assert.equal(steamerProgress(three.save).complete, true);
  const loaded = parseSave(serializeSave(three.save));
  assert.equal(loaded.completed.includes("16"), true);
  assert.equal(loaded.keepsakes.includes("steamer"), true);
  assert.equal(loaded.keepsakes.includes("hat"), true);
  const again = completeSteamer(three.save, "16");
  assert.deepEqual(again.gifts, []);
  assert.deepEqual(completeSteamer(emptySave(), "16").save.completed, ["16"]);
});

test("Packed steamer banner names the bao total, not the tier count", () => {
  const sixteen = seal(packCount(play(sixteenBao), 10));
  const twelve = seal(packCount(play(twelveBao), 10));
  let twenty = seal(packCount(play(twentyBao), 10));
  twenty = seal(packCount(twenty, 10));
  assert.equal(
    steamerGuessReveal(sixteen)?.text,
    "Razem jest 16 — świetnie sprawdzone!",
  );
  assert.equal(
    steamerGuessReveal(twelve)?.text,
    "Razem jest 12 — świetnie sprawdzone!",
  );
  assert.equal(
    steamerGuessReveal(twenty)?.text,
    "Razem jest 20 — świetnie sprawdzone!",
  );
  const missed = reduceSteamer(begin(initialSteamer(sixteenBao)), {
    type: "predict",
    answer: 0,
  });
  const packedMiss = seal(packCount(missed, 10));
  assert.equal(
    steamerGuessReveal(packedMiss)?.text,
    "Blisko! Twój typ to 0, a razem jest 16 — świetnie sprawdzone!",
  );
});

test("Steamer counter uses Polish singular and plural tier labels", () => {
  assert.equal(steamerTierLabel(0), "pełnych pięter");
  assert.equal(steamerTierLabel(1), "pełne piętro");
  assert.equal(steamerTierLabel(2), "pełne piętra");
  assert.equal(steamerTierLabel(5), "pełnych pięter");
});

test("Every steamer prompt has a matching Polish recording", () => {
  for (const mission of steamerMissions) {
    for (const { recording } of Object.values(mission.prompts)) {
      assert(
        existsSync(new URL(`../public/voice/${recording}`, import.meta.url)),
        recording,
      );
    }
  }
});
