/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { advance, generateCode, vault, type Entry } from "../src/history.ts";
import { emptyBook, serializeBook, toSlotRecord } from "../src/saves.ts";
import { emptySave } from "../src/festival.ts";
function sample(n: number) {
  const book = emptyBook();
  const slot = toSlotRecord(emptySave());
  slot.restaurant.balance = n;
  book.slots[2] = slot;
  return serializeBook(book);
}
test("Cloud rotation keeps only three distinct consecutive states and rejects blank or newer data", () => {
  let h: Entry[] = [];
  for (let n = 1; n <= 5; n++) h = advance(h, sample(n), n);
  assert.deepEqual(
    h.map((e) => e.time),
    [5, 4, 3],
  );
  assert.equal(advance(h, sample(5)), h);
  assert.throws(() => advance(h, serializeBook(emptyBook())));
  assert.throws(() => advance(h, '{"version":3}'));
});
test("Recovery preserves the original bytes and authenticates the code and revision", async () => {
  const code = generateCode(),
    a = await vault(code),
    b = await vault(code.toLowerCase().replaceAll("-", ""));
  const h = advance([], sample(9));
  const sealed = await a.seal(h, 4);
  assert.equal(a.id, b.id);
  assert.deepEqual(await b.open(sealed, 4), h);
  await assert.rejects(b.open(sealed, 3));
  await assert.rejects((await vault(generateCode())).open(sealed, 4));
  await assert.rejects(vault("1234"));
});
