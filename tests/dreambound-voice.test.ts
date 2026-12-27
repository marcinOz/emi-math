import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CARDS } from "../src/dreambound/engine.ts";
import { lessons } from "../src/dreambound/lessons.ts";

import { newLines } from "../src/dreambound/card-lines.ts";
import { hasCardVoice } from "../src/dreambound/voice-registry.ts";
test("every voiced lesson, card and source has a bundled Polish recording", () => {
  for (const id of [
    ...Object.keys(lessons).map((k) => "lesson-" + k),
    ...Object.keys(CARDS),
    "moon",
    "star",
    "sun",
    "rounds",
  ]) {
    const data = readFileSync(
      new URL("../public/dreambound/pl/" + id + ".mp3", import.meta.url),
    );
    assert.equal(data.subarray(0, 3).toString(), "ID3", id);
    assert.ok(data.length > 3000, id);
  }
});

test("all 48 cards have a registered recording and new text is nonempty", () => {
  assert.equal(Object.keys(CARDS).length, 48);
  for (const id of Object.keys(CARDS) as (keyof typeof CARDS)[]) {
    assert.equal(hasCardVoice(id), true, id);
  }
  for (const text of Object.values(newLines)) assert.ok(text.trim().length > 0);
});
