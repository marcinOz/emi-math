/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  awakeLevel,
  completeOrder,
  defaultCharacter,
  emptySave,
  parseSave,
  rememberCharacter,
  serializeSave,
  toggleWear,
  wearKeepsake,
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

test("Character and worn keepsakes survive a save round trip", () => {
  const start = rememberCharacter(emptySave(), {
    hair: "braid",
    hairColor: "blonde",
    eyeColor: "blue",
    outfit: "mint",
    companion: "kitten",
  });
  const gifted = completeOrder(start, "85").save;
  const dressed = wearKeepsake(gifted, "hat");
  const loaded = parseSave(serializeSave(dressed));
  assert.deepEqual(loaded.character, {
    hair: "braid",
    hairColor: "blonde",
    eyeColor: "blue",
    outfit: "mint",
    companion: "kitten",
  });
  assert.deepEqual(loaded.keepsakes, ["hat"]);
  assert.deepEqual(loaded.wearing, ["hat"]);
});

test("Replaying the same order does not award the gift again", () => {
  const first = completeOrder(emptySave(), "94");
  assert.equal(first.gift, "pin");
  const again = completeOrder(first.save, "94");
  assert.equal(again.gift, null);
  assert.deepEqual(again.save.keepsakes, ["pin"]);
  assert.deepEqual(again.save.completed, ["94"]);
});

test("A keepsake can be worn only after it is owned", () => {
  const save = emptySave();
  assert.deepEqual(wearKeepsake(save, "apron").wearing, []);
  const owned = completeOrder(save, "73").save;
  const worn = toggleWear(owned, "apron");
  assert.deepEqual(worn.wearing, ["apron"]);
  assert.deepEqual(toggleWear(worn, "apron").wearing, []);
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
