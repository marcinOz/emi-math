/// <reference types="node" />
import { createDuel } from "../src/dreambound/engine.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  completeOrder,
  defaultCharacter,
  emptySave,
  rememberCharacter,
  serializeSave,
  wearKeepsake,
} from "../src/festival.ts";
import {
  LEGACY_STORE,
  SLOTS_STORE,
  activateSlot,
  activeSave,
  beginNewAdventure,
  claimEmptySlot,
  continueSlot,
  emptyBook,
  eraseSlot,
  eraseWarning,
  firstEmptySlot,
  formatPlayedAt,
  loadBook,
  mostRecentSlot,
  persistActive,
  serializeBook,
  slotLabel,
  slotOccupied,
  slotProgressSummary,
  writeActiveDuel,
  writeBook,
  writeSlot,
  type SaveBook,
  type SaveStorage,
} from "../src/saves.ts";

function memoryStorage(init: Record<string, string> = {}): SaveStorage & {
  data: Map<string, string>;
} {
  const data = new Map(Object.entries(init));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

const kittenLook = {
  hair: "braid" as const,
  hairColor: "blonde" as const,
  eyeColor: "blue" as const,
  outfit: "mint" as const,
  companion: "kitten" as const,
};

function filledSave() {
  const start = rememberCharacter(emptySave(), kittenLook);
  const gifted = completeOrder(
    completeOrder(completeOrder(start, "85").save, "93").save,
    "73",
  ).save;
  return wearKeepsake(gifted, "hat");
}

test("A new adventure claims the first empty slot and never overwrites a save", () => {
  const storage = memoryStorage();
  let book = emptyBook();
  const first = beginNewAdventure(
    book,
    storage,
    new Date("2026-12-20T10:00:00Z"),
  );
  assert.equal("slot" in first && first.slot, 0);
  book = first.book;
  book = persistActive(
    book,
    rememberCharacter(emptySave(), defaultCharacter),
    storage,
    new Date("2026-12-20T10:05:00Z"),
  );
  const second = beginNewAdventure(
    book,
    storage,
    new Date("2026-12-20T11:00:00Z"),
  );
  assert.equal("slot" in second && second.slot, 1);
  book = second.book;
  assert.equal(slotOccupied(book, 0), true);
  assert.deepEqual(book.slots[0]?.character, defaultCharacter);
  assert.equal(firstEmptySlot(book), 2);
});

test("Switching slots loads that adventure and marks it as most recent", () => {
  const storage = memoryStorage();
  let book = writeSlot(
    emptyBook(),
    0,
    rememberCharacter(emptySave(), defaultCharacter),
    storage,
    new Date("2026-12-20T09:00:00Z"),
  );
  book = writeSlot(
    book,
    2,
    rememberCharacter(emptySave(), kittenLook),
    storage,
    new Date("2026-12-20T09:30:00Z"),
  );
  book = activateSlot(book, 0, storage, new Date("2026-12-20T12:00:00Z"));
  assert.equal(book.activeSlot, 0);
  assert.equal(continueSlot(book), 0);
  assert.deepEqual(activeSave(book).character, defaultCharacter);
  const loaded = loadBook(storage, new Date("2026-12-20T12:01:00Z"));
  assert.equal(loaded.activeSlot, 0);
  assert.equal(mostRecentSlot(loaded), 0);
  assert.deepEqual(loaded.slots[2]?.character, kittenLook);
});

test("Auto-save writes character, companion, keepsakes, and kitchen progress to the active slot", () => {
  const storage = memoryStorage();
  let book = beginNewAdventure(
    emptyBook(),
    storage,
    new Date("2026-12-20T08:00:00Z"),
  ).book;
  const progressed = filledSave();
  book = persistActive(
    book,
    progressed,
    storage,
    new Date("2026-12-20T08:20:00Z"),
  );
  const loaded = loadBook(storage);
  assert.equal(loaded.activeSlot, 0);
  assert.deepEqual(loaded.slots[0]?.character, kittenLook);
  assert.deepEqual(loaded.slots[0]?.completed, ["85", "93", "73"]);
  assert.deepEqual(loaded.slots[0]?.keepsakes, ["hat", "pin", "apron"]);
  assert.deepEqual(loaded.slots[0]?.wearing, ["hat"]);
  assert.equal(loaded.slots[1], null);
  assert.equal(slotProgressSummary(progressed), "3 zamówienia · 3 pamiątki");
});

test("A legacy single-slot save migrates into Slot 1 without losing progress", () => {
  const legacy = filledSave();
  const storage = memoryStorage({
    [LEGACY_STORE]: serializeSave(legacy),
  });
  const book = loadBook(storage, new Date("2026-12-20T07:15:00Z"));
  assert.equal(book.slots[0]?.character?.companion, "kitten");
  assert.deepEqual(book.slots[0]?.keepsakes, ["hat", "pin", "apron"]);
  assert.deepEqual(book.slots[0]?.wearing, ["hat"]);
  assert.deepEqual(book.slots[0]?.completed, ["85", "93", "73"]);
  assert.equal(book.activeSlot, 0);
  assert.equal(book.lastPlayedSlot, 0);
  assert.equal(book.slots[1], null);
  assert.equal(book.slots[2], null);
  assert.equal(storage.getItem(SLOTS_STORE) !== null, true);
  const again = loadBook(storage, new Date("2026-12-20T07:16:00Z"));
  assert.equal(again.slots[0]?.lastPlayed, book.slots[0]?.lastPlayed);
});

test("An empty or missing legacy save does not occupy a slot", () => {
  const storage = memoryStorage({
    [LEGACY_STORE]: serializeSave(emptySave()),
  });
  const book = loadBook(storage);
  assert.deepEqual(book.slots, [null, null, null]);
  assert.equal(continueSlot(book), null);
});

test("Protected deletion clears only the chosen slot", () => {
  const storage = memoryStorage();
  let book = writeSlot(
    emptyBook(),
    0,
    filledSave(),
    storage,
    new Date("2026-12-20T10:00:00Z"),
  );
  book = writeSlot(
    book,
    1,
    rememberCharacter(emptySave(), defaultCharacter),
    storage,
    new Date("2026-12-20T10:10:00Z"),
  );
  const warning = eraseWarning(0, filledSave());
  assert.match(warning, /Zapis 1/);
  assert.match(warning, /Znikną postać, przyjaciel, pamiątki/);
  assert.match(warning, /nie da się cofnąć/);
  book = eraseSlot(book, 0, storage);
  assert.equal(book.slots[0], null);
  assert.equal(slotOccupied(book, 1), true);
  assert.deepEqual(book.slots[1]?.character, defaultCharacter);
  assert.equal(book.lastPlayedSlot, 1);
  const loaded = loadBook(storage);
  assert.equal(loaded.slots[0], null);
  assert.equal(slotOccupied(loaded, 1), true);
});

test("Claiming a chosen empty slot never overwrites another adventure", () => {
  const storage = memoryStorage();
  let book = writeSlot(
    emptyBook(),
    0,
    rememberCharacter(emptySave(), defaultCharacter),
    storage,
  );
  const claimed = claimEmptySlot(book, 2, storage);
  assert.equal(claimed !== null, true);
  book = claimed!;
  assert.equal(slotOccupied(book, 0), true);
  assert.equal(slotOccupied(book, 2), true);
  assert.equal(claimEmptySlot(book, 0, storage), null);
  assert.deepEqual(book.slots[0]?.character, defaultCharacter);
});

test("Starting a new game is refused when every slot is occupied", () => {
  const storage = memoryStorage();
  let book: SaveBook = emptyBook();
  for (const slot of [0, 1, 2] as const) {
    book = writeSlot(
      book,
      slot,
      rememberCharacter(emptySave(), defaultCharacter),
      storage,
    );
  }
  const attempt = beginNewAdventure(book, storage);
  assert.equal("full" in attempt && attempt.full, true);
  assert.equal(slotOccupied(attempt.book, 0), true);
  assert.equal(slotOccupied(attempt.book, 1), true);
  assert.equal(slotOccupied(attempt.book, 2), true);
});

test("Polish last-played labels stay readable for a child and a parent", () => {
  const now = new Date("2026-12-20T18:00:00");
  assert.equal(
    formatPlayedAt("2026-12-20T09:05:00", now).startsWith("Dziś, "),
    true,
  );
  assert.equal(
    formatPlayedAt("2026-12-19T21:40:00", now).startsWith("Wczoraj, "),
    true,
  );
  assert.match(formatPlayedAt("2026-12-12T16:05:00", now), /12 grudnia/);
  assert.equal(slotLabel(0), "Zapis 1");
  assert.equal(slotLabel(2), "Zapis 3");
});

test("A stored book round-trips through serialize and load", () => {
  const storage = memoryStorage();
  const book = writeSlot(
    emptyBook(),
    1,
    filledSave(),
    storage,
    new Date("2026-12-20T13:00:00Z"),
  );
  writeBook(book, storage);
  const raw = storage.getItem(SLOTS_STORE);
  assert.equal(typeof raw, "string");
  const loaded = loadBook(storage);
  assert.equal(serializeBook(loaded).includes("kitten"), true);
  assert.deepEqual(loaded.slots[1]?.character, kittenLook);
});

test("duels round-trip per slot, survive ordinary progress and disappear with their slot", () => {
  const storage = memoryStorage();
  let book = writeSlot(emptyBook(), 0, filledSave(), storage);
  const duel = createDuel(123);
  book = writeActiveDuel(book, activeSave(book), duel, storage);
  book = persistActive(book, activeSave(book), storage);
  book = writeSlot(book, 1, emptySave(), storage);
  assert.deepEqual(loadBook(storage).slots[0]?.dreambound, duel);
  assert.equal(loadBook(storage).slots[1]?.dreambound, undefined);
  book = eraseSlot(book, 0, storage);
  assert.equal(loadBook(storage).slots[0], null);
});

test("legacy duels without twist fields still load beside the adventure", () => {
  const storage = memoryStorage();
  const book = writeSlot(emptyBook(), 0, filledSave(), storage);
  const duel = createDuel(77);
  const legacy = JSON.parse(JSON.stringify(duel)) as Record<string, unknown>;
  delete legacy["twistFlags"];
  delete legacy["customLightLane"];
  const raw = JSON.parse(serializeBook(book));
  raw.slots[0].dreambound = legacy;
  storage.setItem(SLOTS_STORE, JSON.stringify(raw));
  const restored = loadBook(storage);
  assert.ok(restored.slots[0]?.dreambound);
  assert.equal(restored.slots[0]?.dreambound?.round, duel.round);
  assert.deepEqual(restored.slots[0]?.character, book.slots[0]?.character);
});

test("duels with frozen creatures and a custom light lane round-trip", () => {
  const storage = memoryStorage();
  let book = writeSlot(emptyBook(), 0, filledSave(), storage);
  const duel = createDuel(88, undefined, "rudek");
  duel.customLightLane = 2;
  duel.players.emi.lanes[0] = [
    {
      card: "bee",
      power: 1,
      shield: false,
      moved: false,
      frozen: true,
      instanceId: 1,
    },
  ];
  book = writeActiveDuel(book, activeSave(book), duel, storage);
  const loaded = loadBook(storage).slots[0]?.dreambound;
  assert.equal(loaded?.customLightLane, 2);
  assert.equal(loaded?.players.emi.lanes[0]?.[0]?.frozen, true);
});

test("invalid duel data is ignored without losing the adventure", () => {
  const storage = memoryStorage();
  const book = writeSlot(emptyBook(), 0, filledSave(), storage);
  const raw = JSON.parse(serializeBook(book));
  raw.slots[0].dreambound = { version: 999, phase: "duel" };
  storage.setItem(SLOTS_STORE, JSON.stringify(raw));
  const restored = loadBook(storage);
  assert.equal(restored.slots[0]?.dreambound, undefined);
  assert.deepEqual(restored.slots[0]?.character, book.slots[0]?.character);
});
