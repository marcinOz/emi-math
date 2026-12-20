/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  awakeLevel,
  completeOrder,
  defaultCharacter,
  emptySave,
  nextRoundOrder,
  parseSave,
  rememberCharacter,
  roundProgress,
  serializeSave,
  visibleKitchenSet,
  toggleWear,
  wearKeepsake,
  wearKeepsakes,
} from "../src/festival.ts";

test("Old kitchen progress still loads and keepsakes follow completed orders", () => {
  const save = parseSave(
    JSON.stringify({ lastFinished: "85", completed: ["85"] }),
  );
  assert.equal(save.lastFinished, "85");
  assert.deepEqual(save.completed, ["85"]);
  assert.equal(save.character, null);
  assert.deepEqual(save.keepsakes, ["hat"]);
  assert.equal(awakeLevel(save), 1);
});

test("A single finished order does not award the kitchen gift", () => {
  const first = completeOrder(emptySave(), "85");
  assert.deepEqual(first.gifts, []);
  assert.deepEqual(first.save.keepsakes, []);
  assert.deepEqual(first.save.completed, ["85"]);
  assert.equal(roundProgress(first.save).left, 2);
  const loaded = parseSave(serializeSave(first.save));
  assert.deepEqual(loaded.keepsakes, []);
});

test("The chef gift arrives only after three varied orders", () => {
  const one = completeOrder(emptySave(), "85").save;
  const two = completeOrder(one, "93");
  assert.deepEqual(two.gifts, []);
  const three = completeOrder(two.save, "73");
  assert.deepEqual(three.gifts, ["hat", "pin", "apron"]);
  assert.deepEqual(three.save.keepsakes, ["hat", "pin", "apron"]);
  assert.equal(roundProgress(three.save).complete, true);
  const again = completeOrder(three.save, "85");
  assert.deepEqual(again.gifts, []);
  assert.deepEqual(again.save.keepsakes, ["hat", "pin", "apron"]);
});

test("Any three distinct kitchen orders unlock the chef keepsakes", () => {
  const one = completeOrder(emptySave(), "64").save;
  const two = completeOrder(one, "95");
  assert.deepEqual(two.gifts, []);
  const three = completeOrder(two.save, "96");
  assert.deepEqual(three.gifts, ["hat", "pin", "apron"]);
  assert.equal(roundProgress(three.save).complete, true);
  const mixed = completeOrder(
    completeOrder(completeOrder(emptySave(), "85").save, "64").save,
    "95",
  );
  assert.deepEqual(mixed.gifts, ["hat", "pin", "apron"]);
});

test("Character and worn keepsakes survive a save round trip", () => {
  const start = rememberCharacter(emptySave(), {
    hair: "braid",
    hairColor: "blonde",
    eyeColor: "blue",
    outfit: "mint",
    companion: "kitten",
  });
  const gifted = completeOrder(
    completeOrder(completeOrder(start, "85").save, "93").save,
    "73",
  ).save;
  const dressed = wearKeepsake(gifted, "hat");
  const loaded = parseSave(serializeSave(dressed));
  assert.deepEqual(loaded.character, {
    hair: "braid",
    hairColor: "blonde",
    eyeColor: "blue",
    outfit: "mint",
    companion: "kitten",
  });
  assert.deepEqual(loaded.keepsakes, ["hat", "pin", "apron"]);
  assert.deepEqual(loaded.wearing, ["hat"]);
});

test("Replaying the same order does not award the gift again", () => {
  const first = completeOrder(emptySave(), "93");
  assert.deepEqual(first.gifts, []);
  const again = completeOrder(first.save, "93");
  assert.deepEqual(again.gifts, []);
  assert.deepEqual(again.save.keepsakes, []);
  assert.deepEqual(again.save.completed, ["93"]);
});

test("A keepsake can be worn only after it is owned", () => {
  const save = emptySave();
  assert.deepEqual(wearKeepsake(save, "apron").wearing, []);
  const owned = completeOrder(
    completeOrder(completeOrder(save, "85").save, "93").save,
    "73",
  ).save;
  const worn = toggleWear(owned, "apron");
  assert.deepEqual(worn.wearing, ["apron"]);
  assert.deepEqual(toggleWear(worn, "apron").wearing, []);
  assert.deepEqual(wearKeepsakes(owned, ["hat", "pin", "apron"]).wearing, [
    "hat",
    "pin",
    "apron",
  ]);
  assert.equal(defaultCharacter.companion, "panda");
});

test("Older character saves gain chestnut hair and brown eyes", () => {
  const save = parseSave(
    JSON.stringify({
      character: { hair: "waves", outfit: "lilac", companion: "pony" },
    }),
  );
  assert.deepEqual(save.character, {
    hair: "waves",
    hairColor: "chestnut",
    eyeColor: "brown",
    outfit: "lilac",
    companion: "pony",
  });
});

test("All six kitchen orders stay visible before and after the gift round", () => {
  assert.deepEqual(
    [...visibleKitchenSet()],
    ["85", "93", "73", "64", "95", "96"],
  );
});

test("After the gift round, the next kitchen visit opens the encore orders", () => {
  const gifted = completeOrder(
    completeOrder(completeOrder(emptySave(), "85").save, "93").save,
    "73",
  ).save;
  assert.equal(nextRoundOrder(gifted), "64");
  assert.deepEqual(
    [...visibleKitchenSet()],
    ["85", "93", "73", "64", "95", "96"],
  );
  const encore = completeOrder(gifted, "64");
  assert.deepEqual(encore.gifts, []);
  assert.deepEqual(encore.save.completed, ["85", "93", "73", "64"]);
  assert.equal(nextRoundOrder(encore.save), "95");
  const loaded = parseSave(serializeSave(encore.save));
  assert.deepEqual(loaded.completed, ["85", "93", "73", "64"]);
  assert.deepEqual(loaded.keepsakes, ["hat", "pin", "apron"]);
});

test("Older three-order saves still load and keep their kitchen gift", () => {
  const save = parseSave(
    JSON.stringify({
      lastFinished: "73",
      completed: ["85", "93", "73"],
      keepsakes: ["hat", "pin", "apron"],
    }),
  );
  assert.deepEqual(save.completed, ["85", "93", "73"]);
  assert.equal(nextRoundOrder(save), "64");
  assert.deepEqual(save.keepsakes, ["hat", "pin", "apron"]);
});

test("A finished kitchen round restores the full keepsake set", () => {
  const save = parseSave(
    JSON.stringify({
      completed: ["85", "93", "73"],
      keepsakes: ["hat"],
    }),
  );
  assert.deepEqual(save.keepsakes, ["hat", "pin", "apron"]);
});

test("Retired order ids migrate to the new kitchen tickets", () => {
  const save = parseSave(
    JSON.stringify({
      lastFinished: "76",
      completed: ["85", "94", "76"],
    }),
  );
  assert.deepEqual(save.completed, ["85", "93", "96"]);
  assert.equal(save.lastFinished, "96");
});
