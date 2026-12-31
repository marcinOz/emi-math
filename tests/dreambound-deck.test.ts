import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  CARDS,
  STARTER_DECK,
  createDuel,
  createTutorial,
  deckProblems,
  isValidDeck,
  type CardId,
} from "../src/dreambound/engine.ts";
import {
  activateSlot,
  emptyBook,
  writeActiveDeck,
  writeActiveDuel,
  serializeBook,
  parseBook,
  writeSlot,
} from "../src/saves.ts";
import { emptySave } from "../src/festival.ts";

test("deck rules enforce size, copies and creature requirements", () => {
  assert.equal(isValidDeck(STARTER_DECK), true);
  assert.ok(deckProblems(STARTER_DECK.slice(1)).some((x) => x.includes("16")));
  assert.ok(
    deckProblems([...STARTER_DECK.slice(0, 15), "bee"]).some((x) =>
      x.includes("2 kopie"),
    ),
  );
  const spells = ["apple", "snowflake", "cake", "mirror"].flatMap((x) => [
    x,
    x,
  ]) as CardId[];
  const expensive = ["panda", "fox", "bear"].flatMap((x) => [x, x]) as CardId[];
  const insufficient = [...spells, ...expensive, "bee", "chicken"] as CardId[];
  assert.ok(deckProblems(insufficient).some((x) => x.includes("4 stworzenia")));
  assert.equal(isValidDeck(["unknown"]), false);
});
test("custom deck affects Emi only and preserves a playable opening", () => {
  const custom: CardId[] = [
    "bee",
    "bee",
    "chicken",
    "chicken",
    "frog",
    "frog",
    "dragon",
    "dragon",
    "panda",
    "panda",
    "fox",
    "fox",
    "bear",
    "bear",
    "cake",
    "cake",
  ];
  assert.ok(isValidDeck(custom));
  for (let seed = 0; seed < 100; seed++) {
    const duel = createDuel(seed, custom);
    assert.deepEqual(
      [...duel.players.emi.hand, ...duel.players.emi.deck].sort(),
      [...custom].sort(),
    );
    assert.deepEqual(
      [...duel.players.mimi.hand, ...duel.players.mimi.deck].sort(),
      [...STARTER_DECK].sort(),
    );
    assert.ok(
      duel.players.emi.hand.some(
        (id) => CARDS[id].power !== undefined && CARDS[id].cost <= 2,
      ),
    );
  }
  assert.equal(createTutorial().tutorial, true);
});
test("deck and duel persist independently per slot", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
  const save = emptySave();
  let book = writeSlot(emptyBook(), 0, save, storage);
  const duel = createDuel(42);
  book = writeActiveDuel(book, save, duel, storage);
  book = writeActiveDeck(book, save, STARTER_DECK, storage);
  book = writeSlot(book, 1, save, storage);
  const restored = parseBook(serializeBook(book))!;
  assert.deepEqual(restored.slots[0]?.dreamboundDeck, STARTER_DECK);
  assert.deepEqual(restored.slots[0]?.dreambound, duel);
  assert.equal(restored.slots[1]?.dreamboundDeck, undefined);
});

test("legacy slots gain independent decks without changing existing duels", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
  const save = emptySave();
  const duel = createDuel(17);
  delete duel.mana;
  let old = writeSlot(emptyBook(), 0, save, storage);
  old = writeActiveDuel(old, save, duel, storage);
  old = writeSlot(old, 1, save, storage);
  let book = parseBook(serializeBook(old))!;
  assert.equal(book.slots[0]?.dreamboundDeck, undefined);
  assert.deepEqual(book.slots[0]?.dreambound, duel);
  const first = [...STARTER_DECK];
  const second = [...STARTER_DECK];
  second.splice(second.indexOf("bee"), 1, "chicken");
  book = activateSlot(book, 0, storage);
  book = writeActiveDeck(book, save, first, storage);
  book = activateSlot(book, 1, storage);
  book = writeActiveDeck(book, save, second, storage);
  book = writeActiveDuel(book, save, createDuel(19), storage);
  book = writeSlot(book, 1, save, storage);
  book = parseBook(serializeBook(book))!;
  assert.deepEqual(book.slots[0]?.dreamboundDeck, first);
  assert.deepEqual(book.slots[0]?.dreambound, duel);
  assert.deepEqual(book.slots[1]?.dreamboundDeck, second);
  assert.ok(book.slots[1]?.dreambound);
});
