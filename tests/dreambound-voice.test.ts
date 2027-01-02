import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CARDS, EXTRA_CARDS } from "../src/dreambound/engine.ts";
import { lessons } from "../src/dreambound/lessons.ts";

import { extraLines, newLines } from "../src/dreambound/card-lines.ts";
import { twistLines } from "../src/dreambound/night-lines.ts";
import { ALL_TWISTS } from "../src/dreambound/twists.ts";
import { hasCardVoice } from "../src/dreambound/voice-registry.ts";

const narrationSource = readFileSync(
  new URL("../src/dreambound/narration.ts", import.meta.url),
  "utf8",
);

function assertClip(id: string) {
  const data = readFileSync(
    new URL("../public/dreambound/pl/" + id + ".mp3", import.meta.url),
  );
  assert.equal(data.subarray(0, 3).toString(), "ID3", id);
  assert.ok(data.length > 3000, id);
}

test("every voiced lesson, card and source has a bundled Polish recording", () => {
  for (const id of [
    ...Object.keys(lessons).map((k) => "lesson-" + k),
    ...Object.keys(CARDS).filter((id) => {
      try {
        readFileSync(new URL("../public/dreambound/pl/" + id + ".mp3", import.meta.url));
        return true;
      } catch {
        return false;
      }
    }),
    "moon",
    "star",
    "sun",
    "rounds",
  ]) {
    assertClip(id);
  }
});

test("all collectible cards are registered and original recordings stay bundled", () => {
  assert.equal(Object.keys(CARDS).length, 96);
  const voiced = Object.keys(CARDS).filter((id) => {
    try {
      readFileSync(new URL("../public/dreambound/pl/" + id + ".mp3", import.meta.url));
      return true;
    } catch {
      return false;
    }
  });
  assert.equal(voiced.length, 78);
  for (const id of voiced as (keyof typeof CARDS)[]) {
    assert.equal(hasCardVoice(id), true, id);
  }
  for (const text of Object.values(newLines)) assert.ok(text.trim().length > 0);
});

test("every extra card, token and island twist has narration and an MP3", () => {
  const collectible = Object.keys(EXTRA_CARDS).filter(
    (id) => id !== "mini-apple" && id !== "kropelka" && id !== "odbicie",
  );
  assert.equal(collectible.length, 18);
  assert.equal(Object.keys(CARDS).length + collectible.length, 96);
  assert.match(narrationSource, /\.\.\.extraLines/);
  assert.match(narrationSource, /\.\.\.twistLines/);
  for (const id of Object.keys(EXTRA_CARDS)) {
    assert.equal(hasCardVoice(id), true, id);
    assert.ok(extraLines[id as keyof typeof extraLines]?.trim(), id);
    assertClip(id);
  }
  assert.equal(ALL_TWISTS.length, 17);
  for (const twist of ALL_TWISTS) {
    assert.ok(
      twistLines[twist.voiceId as keyof typeof twistLines]?.trim(),
      twist.voiceId,
    );
    assertClip(twist.voiceId);
  }
  assert.ok(twistLines["twist-mimi"]?.trim());
  assertClip("twist-mimi");
  for (const text of Object.values(twistLines))
    assert.ok(text.trim().length > 0);
  assert.match(newLines.moon, /źróde\u0142/);
  assert.doesNotMatch(newLines.moon, /źrude/);
  assert.match(newLines.mimi, /źród\u0142e/);
  assert.doesNotMatch(newLines.mimi, /źródle/);
});
