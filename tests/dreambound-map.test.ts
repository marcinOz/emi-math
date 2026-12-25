import { test } from "node:test";
import assert from "node:assert/strict";
import { FIRST_REALMS, SECOND_REALMS, isOpen, missingSeals, newCampaign, sealCount, settleDuel } from "../src/dreambound/campaign.ts";
import { createDuel, type OpponentId } from "../src/dreambound/engine.ts";

test("every combination of realm seals follows the campaign gates", () => {
  const realms = [...FIRST_REALMS, ...SECOND_REALMS];
  for (let mask = 0; mask < 64; mask++) for (const mimi of [false, true]) {
    const c = newCampaign();
    c.defeated = [...(mimi ? ["mimi" as const] : []), ...realms.filter((_, i) => mask & (1 << i))];
    const first = FIRST_REALMS.filter(id => c.defeated.includes(id)).length;
    const total = realms.filter(id => c.defeated.includes(id)).length;
    assert.equal(isOpen(c, "mimi"), true);
    for (const id of FIRST_REALMS) assert.equal(isOpen(c, id), mimi);
    for (const id of SECOND_REALMS) {
      assert.equal(isOpen(c, id), first >= 2);
      assert.equal(missingSeals(c, id), Math.max(0, 2 - first));
    }
    assert.equal(sealCount(c), total);
    assert.equal(isOpen(c, "luna"), total >= 4);
  }
});

test("repeated wins do not create extra seals or unlock a new branch", () => {
  let c = newCampaign();
  const win = (id: OpponentId, duelId: string) => {
    c = settleDuel(c, { ...createDuel(1), opponent: id, duelId, phase: "finished", winner: "emi" });
  };
  win("mimi", "mimi");
  win(FIRST_REALMS[0]!, "first");
  win(FIRST_REALMS[0]!, "repeat");
  win(FIRST_REALMS[0]!, "repeat");
  assert.equal(sealCount(c), 1);
  assert.equal(isOpen(c, SECOND_REALMS[0]!), false);
  win(FIRST_REALMS[1]!, "second");
  assert.equal(isOpen(c, SECOND_REALMS[0]!), true);
  assert.equal(isOpen(c, "luna"), false);
  win(SECOND_REALMS[0]!, "third");
  win(SECOND_REALMS[1]!, "fourth");
  assert.equal(sealCount(c), 4);
  assert.equal(isOpen(c, "luna"), true);
});
