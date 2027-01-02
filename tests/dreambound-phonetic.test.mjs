import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mentionsZrodlo,
  phoneticPl,
} from "../tools/dreambound/phonetic-pl.mjs";

const L = "\u0142";

test("TTS input respells źródło forms for Piper", () => {
  assert.equal(phoneticPl(`źród${L}o`), `źrud${L}o`);
  assert.equal(phoneticPl(`trzech źróde${L}`), `trzech źrude${L}`);
  assert.equal(phoneticPl(`sąsiedniego źród${L}a`), `sąsiedniego źrud${L}a`);
  assert.equal(phoneticPl(`na tym źród${L}e`), `na tym źrud${L}e`);
  assert.equal(phoneticPl(`na tym źródle`), `na tym źrud${L}e`);
  assert.equal(
    phoneticPl(`Nazywamy je źród${L}ami.`),
    `Nazywamy je źrud${L}ami.`,
  );
  assert.equal(phoneticPl(`Źród${L}o Księżyca`), `Źrud${L}o Księżyca`);
  assert.equal(mentionsZrodlo(`na tym źródle`), true);
  assert.equal(mentionsZrodlo(`trzech źróde${L}`), true);
  assert.equal(mentionsZrodlo("Pszczoła ma jeden punkt mocy."), false);
});
