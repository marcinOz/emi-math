import { test } from "node:test";
import assert from "node:assert/strict";
import { OPPONENT_IDS } from "../src/dreambound/engine.ts";
import {
  BANTER_MOMENTS,
  RIVAL_BANTER,
  banterLine,
  banterMomentFromEvents,
  banterWordCount,
} from "../src/dreambound/rival-banter.ts";
import { MAX_AMBIENT_PARTICLES } from "../src/dreambound/vfx/ambient.ts";

test("every rival has warm 2–5 word Polish banter for all four moments", () => {
  assert.equal(OPPONENT_IDS.length, 18);
  for (const id of OPPONENT_IDS) {
    const lines = RIVAL_BANTER[id];
    assert.ok(lines, `missing banter for ${id}`);
    for (const moment of BANTER_MOMENTS) {
      const line = lines[moment];
      const words = banterWordCount(line);
      assert.ok(
        words >= 2 && words <= 5,
        `${id} ${moment} should be 2–5 words, got ${words}: ${line}`,
      );
      assert.equal(banterLine(id, moment), line);
    }
  }
});

test("banter moments follow intent-blocked, shield-break, then scoring", () => {
  assert.equal(banterMomentFromEvents([{ type: "play" }]), null);
  assert.equal(
    banterMomentFromEvents([{ type: "shield-break" }, { type: "intent-blocked" }]),
    "intentBlocked",
  );
  assert.equal(banterMomentFromEvents([{ type: "shield-break" }]), "shieldPop");
  assert.equal(banterMomentFromEvents([{ type: "score" }]), "roundScore");
  assert.equal(banterMomentFromEvents([{ type: "end" }], true), "roundScore");
});

test("island ambient stays within the ten-particle budget", () => {
  assert.equal(MAX_AMBIENT_PARTICLES, 10);
});
