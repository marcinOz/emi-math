/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import {
  creatorLines,
  islandAwake,
  islandIntro,
  titleNewAdventure,
  titleWelcome,
} from "../src/lines.ts";
import { cues } from "../src/restaurant/cues.ts";
const voice = (name: string) =>
  existsSync(new URL(`../public/voice/${name}`, import.meta.url));

test("Creator hair color and eye color use their own Polish lines", () => {
  assert.equal(creatorLines.hair.recording, "hair.mp3");
  assert.equal(creatorLines.hairColor.caption, "Wybierz kolor włosów.");
  assert.equal(creatorLines.hairColor.recording, "haircolor.mp3");
  assert.equal(creatorLines.eyeColor.caption, "Wybierz kolor oczu.");
  assert.equal(creatorLines.eyeColor.recording, "eyecolor.mp3");
  assert.notEqual(
    creatorLines.hairColor.recording,
    creatorLines.hair.recording,
  );
  assert.notEqual(creatorLines.eyeColor.recording, creatorLines.hair.recording);
  assert.equal(creatorLines.outfit.recording, "outfit.mp3");
  assert.equal(creatorLines.friend.recording, "friend.mp3");
  const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
  assert.equal(main.includes('Wybierz kolor włosów.", "hair.mp3"'), false);
  assert.equal(main.includes('Wybierz kolor oczu.", "hair.mp3"'), false);
  assert.equal(main.includes("creatorLines.hairColor"), true);
  assert.equal(main.includes("creatorLines.eyeColor"), true);
  for (const line of Object.values(creatorLines)) {
    assert.equal(voice(line.recording), true, line.recording);
  }
});

test("Festival Island and Cloud Kitchen story intros have matching recordings", () => {
  assert.match(islandIntro.caption, /Festiwalu na Wyspach Pary/);
  assert.match(islandIntro.caption, /Kuchni Obłoczków/);
  assert.match(islandIntro.caption, /pamiątki/);
  assert.equal(islandIntro.recording, "island.mp3");
  assert.equal(islandAwake.recording, "awake.mp3");
  for (const prompt of [
    islandIntro,
    islandAwake,
    titleWelcome,
    titleNewAdventure,
  ]) {
    assert.ok(voice(prompt.recording), prompt.recording);
  }
});

test("Every restaurant cue has a Polish caption and a local MP3", () => {
  for (const [key, caption] of Object.entries(cues)) {
    assert.ok(caption.length > 4);
    const audio = readFileSync(
      new URL(`../public/voice/bao-${key}.mp3`, import.meta.url),
    );
    assert.ok(audio.length > 3000, key);
    assert.equal(audio.subarray(0, 3).toString(), "ID3");
  }
});
