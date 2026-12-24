import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CARDS } from "../src/dreambound/engine.ts";
import { lessons } from "../src/dreambound/lessons.ts";

import { UNVOICED_CARDS } from "../src/dreambound/voice-registry.ts";
const unvoiced = new Set<string>(UNVOICED_CARDS);
test("every voiced lesson, card and source has a bundled Polish recording", () => {
  for (const id of [
    ...Object.keys(lessons).map((k) => "lesson-" + k),
    ...Object.keys(CARDS).filter((id) => !unvoiced.has(id)),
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
