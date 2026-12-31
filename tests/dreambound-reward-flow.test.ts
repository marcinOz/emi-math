import { test } from "node:test";
import assert from "node:assert/strict";
import { newCampaign, settleDuel } from "../src/dreambound/campaign.ts";
import {
  CARDS,
  createDuel,
  type CardId,
  type State,
} from "../src/dreambound/engine.ts";
import {
  resultNoticeText,
  resultReward,
} from "../src/dreambound/reward-flow.ts";

const finished = (id: string, winner: "emi" | "mimi" | "shared"): State => ({
  ...createDuel(1),
  duelId: id,
  phase: "finished",
  winner,
});

test("result flow distinguishes a first fragment, second fragment, and shared reward", () => {
  const initial = newCampaign();
  const first = finished("first", "mimi");
  const afterFirst = settleDuel(initial, first);
  assert.deepEqual(resultReward(initial, afterFirst, first), {
    settled: true,
    automaticCards: [],
    offer: false,
    automatic: false,
    firstInQueue: false,
    exhausted: false,
    fragmentGain: 1,
    fragmentCount: 1,
  });
  const second = finished("second", "mimi");
  const afterSecond = settleDuel(afterFirst, second);
  assert.deepEqual(resultReward(afterFirst, afterSecond, second), {
    settled: true,
    automaticCards: [],
    offer: true,
    automatic: false,
    firstInQueue: true,
    exhausted: false,
    fragmentGain: 1,
    fragmentCount: 0,
  });
  const shared = finished("shared", "shared");
  assert.equal(
    resultReward(initial, settleDuel(initial, shared), shared).offer,
    true,
  );
  assert.equal(resultReward(afterSecond, afterSecond, second).settled, false);
});

test("queued rewards do not masquerade as the latest loss reward", () => {
  const win = finished("win", "emi");
  const queued = settleDuel(newCampaign(), win);
  const loss = finished("loss", "mimi");
  const next = settleDuel(queued, loss);
  assert.equal(resultReward(queued, next, loss).offer, false);
  assert.equal(next.pending[0]?.id, "win");
});

test("full collection creates no empty offer; a final variant is automatic", () => {
  const state = finished("complete", "shared");
  const all = Object.keys(CARDS) as CardId[];
  const full = { ...newCampaign(), owned: all, golden: all };
  const exhausted = settleDuel(full, state);
  assert.equal(resultReward(full, exhausted, state).offer, false);
  assert.equal(resultReward(full, exhausted, state).automatic, false);
  const almost = { ...full, golden: all.slice(1) };
  const completed = settleDuel(almost, state);
  assert.equal(resultReward(almost, completed, state).automatic, true);
});

test("a new win behind an older offer announces the queue without claiming completion", () => {
  const old = finished("old", "emi");
  const queued = settleDuel(newCampaign(), old);
  const win = finished("new", "emi");
  const next = settleDuel(queued, win);
  const context = resultReward(queued, next, win);
  assert.equal(context.offer, true);
  assert.equal(context.firstInQueue, false);
  assert.match(resultNoticeText(context, win).completion, /kolejce/);
  assert.equal(next.pending[0]?.id, "old");
  const loss = finished("loss", "mimi");
  const afterLoss = settleDuel(queued, loss);
  assert.doesNotMatch(
    resultNoticeText(resultReward(queued, afterLoss, loss), loss).completion,
    /Wszystkie/,
  );
});
