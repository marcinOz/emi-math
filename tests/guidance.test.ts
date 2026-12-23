import { test } from "node:test";
import assert from "node:assert/strict";
import { deriveGuidance } from "../src/restaurant/guidance.ts";
import {
  initialRestaurant,
  reduceRestaurant,
} from "../src/restaurant/reducer.ts";
import type { Action, RestaurantState } from "../src/restaurant/model.ts";

const run = (s: RestaurantState, ...actions: Action[]) =>
  actions.reduce(reduceRestaurant, s);
const prep = (scenario: "solo" | "duo" = "solo") => {
  let s = initialRestaurant(scenario, 0);
  for (const o of s.orders)
    s = run(
      s,
      { type: "visit", station: "counter" },
      {
        type: "set-price",
        orderId: o.id,
        coins: Array(scenario === "duo" ? 12 : 7).fill(1),
      },
      { type: "check-price", orderId: o.id },
    );
  return s;
};

test("welcome and register phases point to the expected first actions", () => {
  const s = initialRestaurant("solo", 0);
  assert.deepEqual(deriveGuidance(s, 0, "welcome"), {
    target: '[data-customer="panda"]',
    cue: "welcome",
    hand: true,
    highlight: true,
    narrate: true,
  });
  assert.equal(deriveGuidance(s, 0, "register").cue, "toRegister");
  assert.equal(
    deriveGuidance(s, 0, "register").target,
    '.r-nav [data-station="counter"]',
  );
  assert.equal(deriveGuidance(s, 0).cue, "price");
});

test("register guidance never reveals the required or entered price", () => {
  const s = initialRestaurant("solo", 0),
    o = s.orders[0]!;
  let g = deriveGuidance(s, 0);
  assert.equal(g.cue, "price");
  assert.equal(g.target, ".r-coins");
  const entered = run(
    s,
    { type: "visit", station: "counter" },
    { type: "set-price", orderId: o.id, coins: [1, 1, 1] },
  );
  g = deriveGuidance(entered, 0);
  assert.equal(g.cue, "checkPrice");
  assert.equal(g.target, '[data-action="check-price"]');
  const low = run(entered, { type: "check-price", orderId: o.id });
  assert.equal(deriveGuidance(low, 0).cue, "low");
  assert.equal(JSON.stringify(deriveGuidance(low, 0)).includes("7"), false);
});

test("help flags fade as experience grows and return while hint is active", () => {
  const s = prep();
  assert.deepEqual(
    [0, 1, 2, 3].map((n) => {
      const g = deriveGuidance(s, n);
      return [g.hand, g.highlight, g.narrate];
    }),
    [
      [true, true, true],
      [false, true, true],
      [false, true, false],
      [false, false, false],
    ],
  );
  const helped = { ...s, hintLevel: 1 as const };
  assert.deepEqual(
    [
      deriveGuidance(helped, 8).hand,
      deriveGuidance(helped, 8).highlight,
      deriveGuidance(helped, 8).narrate,
    ],
    [true, true, true],
  );
});

test("collects every needed bao before directing to the steamer", () => {
  let s = prep();
  assert.equal(deriveGuidance(s, 0).cue, "goMango");
  s = run(
    s,
    { type: "visit", station: "mango" },
    { type: "collect", flavor: "mango" },
    { type: "collect", flavor: "mango" },
  );
  assert.equal(deriveGuidance(s, 0).cue, "goBlueberry");
  s = run(
    s,
    { type: "visit", station: "blueberry" },
    { type: "collect", flavor: "blueberry" },
  );
  assert.equal(deriveGuidance(s, 0).cue, "goSteamer");
});

test("guides cooking, packing, and delivery in order", () => {
  let s = prep();
  s = run(
    s,
    { type: "visit", station: "mango" },
    { type: "collect", flavor: "mango" },
    { type: "collect", flavor: "mango" },
    { type: "visit", station: "blueberry" },
    { type: "collect", flavor: "blueberry" },
    { type: "visit", station: "steamer" },
  );
  const first = s.tray[0]!;
  assert.equal(deriveGuidance(s, 0).cue, "load");
  for (const b of [...s.tray])
    s = run(s, { type: "load-steamer", baoId: b.id });
  assert.equal(deriveGuidance(s, 0).cue, "heat");
  s = run(s, { type: "cook" });
  assert.equal(deriveGuidance(s, 0).cue, "goPacking");
  s = run(s, { type: "visit", station: "packing" });
  assert.equal(deriveGuidance(s, 0).cue, "pack");
  for (const b of [...s.steamer])
    s = run(s, { type: "pack", baoId: b.id, orderId: s.orders[0]!.id });
  s = run(s, { type: "visit", station: "counter" });
  assert.equal(deriveGuidance(s, 0).cue, "ready");
  s = run(s, { type: "check-order", orderId: s.orders[0]!.id });
  assert.equal(deriveGuidance(s, 0).cue, "finish");
  assert.equal(deriveGuidance(s, 0).target, "");
  assert.ok(first.id);
});

test("full tray guidance points to recovery and undo restores inventory", () => {
  let s = prep();
  s = run(s, { type: "visit", station: "mango" });
  for (let i = 0; i < 7; i++) s = run(s, { type: "collect", flavor: "mango" });
  assert.equal(s.feedback, "tray-full");
  assert.equal(deriveGuidance(s, 0).cue, "goSteamer");
  s = run(s, { type: "visit", station: "steamer" });
  assert.equal(deriveGuidance(s, 0).cue, "load");
  const before = s.tray.length;
  s = run(s, { type: "load-steamer", baoId: s.tray[0]!.id });
  assert.equal(s.tray.length, before - 1);
  s = run(s, { type: "undo" });
  assert.equal(s.tray.length, before);
  assert.equal(s.steamer.length, 0);
});

test("duo chooses the next ticket after serving one and continues guidance", () => {
  let s = prep("duo");
  const [a, b] = s.orders;
  s = {
    ...s,
    orders: s.orders.map((o) =>
      o.id === a!.id ? { ...o, status: "served" as const } : o,
    ),
  };
  const g = deriveGuidance(s, 0);
  assert.equal(g.cue, "nextTicket");
  assert.equal(g.target, `[data-order-id="${b!.id}"]`);
});
