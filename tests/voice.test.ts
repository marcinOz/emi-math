/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import {
  creatorLines,
  islandAwake,
  islandIntro,
  kitchenIntro,
  kitchenPick,
  predictChoices,
  steamerIntro,
  titleNewAdventure,
  titleWelcome,
} from "../src/lines.ts";
import {
  doneHit,
  doneMiss,
  doneUnknown,
  eightPlusFive,
  kitchenOrders,
  ninePlusFive,
  sevenPlusSix,
  sixPlusFour,
} from "../src/missions.ts";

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
  assert.match(kitchenIntro.caption, /Kuchnia Obłoczków/);
  assert.match(kitchenIntro.caption, /czerwonej pandzie/);
  assert.match(kitchenIntro.caption, /bao/);
  assert.match(kitchenIntro.caption, /trzy różne zamówienia/);
  assert.match(kitchenIntro.caption, /pamiątki kucharza/);
  assert.equal(kitchenIntro.recording, "kitchenland.mp3");
  assert.match(kitchenPick.caption, /parowara/);
  assert.equal(kitchenPick.recording, "kitchenpick.mp3");
  assert.match(steamerIntro.caption, /dziesięć bao/);
  assert.equal(steamerIntro.recording, "steamerintro.mp3");
  assert.equal(predictChoices.caption, "Wybierz liczbę albo nie wiem.");
  assert.equal(predictChoices.recording, "predictchoices.mp3");
  assert.match(titleWelcome.caption, /kontynuować/);
  assert.match(titleNewAdventure.caption, /nową przygodę/);
  assert.equal(titleWelcome.recording, "island.mp3");
  assert.equal(titleNewAdventure.recording, "island.mp3");
  assert.match(eightPlusFive.prompts.ticket.caption, /10 bao/);
  assert.equal(eightPlusFive.prompts.predict.caption, "Ile bao będzie razem?");
  assert.equal(eightPlusFive.prompts.predict.recording, "predict.mp3");
  const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
  assert.equal(main.includes("showIsland(true)"), true);
  assert.equal(
    main.includes("playAll([kitchenIntro, game.mission.prompts.ticket])"),
    true,
  );
  assert.equal(main.includes("playAll([prompt(), predictChoices])"), true);
  for (const recording of [
    islandIntro.recording,
    islandAwake.recording,
    kitchenIntro.recording,
    kitchenPick.recording,
    steamerIntro.recording,
    predictChoices.recording,
    eightPlusFive.prompts.ticket.recording,
    eightPlusFive.prompts.predict.recording,
    "leavehint.mp3",
  ]) {
    assert.equal(voice(recording), true, recording);
  }
  const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
  assert.match(html, /pamiątki kucharza/);
  assert.equal(main.includes("leavehint.mp3"), true);
  assert.equal(
    main.includes("playAll([kitchenIntro, game.mission.prompts.ticket])"),
    true,
  );
});

test("Solved-order Chef lines congratulate, encourage a near miss, or celebrate a shared discovery", () => {
  assert.equal(doneHit.caption, "Gratulacje! Podałaś poprawną odpowiedź!");
  assert.equal(doneHit.recording, "donehit.mp3");
  assert.equal(doneMiss.caption, "Prawie! Teraz już znamy wynik!");
  assert.equal(doneMiss.recording, "donemiss.mp3");
  assert.equal(
    doneUnknown.caption,
    "Świetnie! Razem odkryliśmy poprawną odpowiedź!",
  );
  assert.equal(doneUnknown.recording, "doneunknown.mp3");
  assert.equal(sixPlusFour.prompts.ticket.recording, "ticket64.mp3");
  assert.equal(ninePlusFive.prompts.ticket.recording, "ticket95.mp3");
  assert.equal(ninePlusFive.prompts.full.recording, "full95.mp3");
  assert.equal(sevenPlusSix.prompts.ticket.recording, "ticket76.mp3");
  assert.equal(sevenPlusSix.prompts.found.recording, "found76.mp3");
  for (const mission of kitchenOrders) {
    assert.equal(mission.prompts.done.recording, "doneunknown.mp3");
    for (const { recording } of Object.values(mission.prompts)) {
      assert.equal(voice(recording), true, recording);
    }
    assert.equal(mission.prompts.done.caption.includes("w koszyku i"), false);
  }
  const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
  assert.equal(main.includes("kitchenPrompt(game)"), true);
  for (const recording of [
    doneHit.recording,
    doneMiss.recording,
    doneUnknown.recording,
  ]) {
    assert.equal(voice(recording), true, recording);
  }
});
