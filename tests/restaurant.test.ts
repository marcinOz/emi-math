import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initialRestaurant,
  reduceRestaurant,
} from "../src/restaurant/reducer.ts";
import { orderPrice, prices } from "../src/restaurant/orders.ts";
import type {
  Action,
  Flavor,
  RestaurantState,
} from "../src/restaurant/model.ts";
import {
  emptySave,
  parseSave,
  recordSale,
  serializeSave,
  awakeLevel,
} from "../src/festival.ts";
import {
  emptyBook,
  persistActive,
  activeSave,
  activateSlot,
  lastWriteSucceeded,
  serializeBook,
  parseBook,
} from "../src/saves.ts";

function run(state: RestaurantState, ...actions: Action[]): RestaurantState {
  return actions.reduce(reduceRestaurant, state);
}
function pay(
  state: RestaurantState,
  id: string,
  amount: number,
): RestaurantState {
  return run(
    state,
    { type: "visit", station: "counter" },
    { type: "set-price", orderId: id, coins: Array<number>(amount).fill(1) },
    { type: "check-price", orderId: id },
  );
}
function collect(
  state: RestaurantState,
  flavor: Flavor,
  count: number,
): RestaurantState {
  state = run(state, { type: "visit", station: flavor });
  for (let i = 0; i < count; i++)
    state = run(state, { type: "collect", flavor });
  return state;
}
function loadAll(state: RestaurantState): RestaurantState {
  state = run(state, { type: "visit", station: "steamer" });
  for (const bao of state.tray)
    state = run(state, { type: "load-steamer", baoId: bao.id });
  return state;
}
function ids(state: RestaurantState): string[] {
  return [
    ...state.tray,
    ...state.steamer,
    ...state.orders.flatMap((o) => o.box),
  ].map((b) => b.id);
}

test("prices and register feedback, payment only after delivery", () => {
  assert.deepEqual(prices, { mango: 2, blueberry: 3, matcha: 5 });
  let s = initialRestaurant("solo", 3);
  const order = s.orders[0]!;
  assert.equal(orderPrice(order), 7);
  s = pay(s, order.id, 6);
  assert.equal(s.feedback, "price-low");
  assert.equal(s.balance, 3);
  s = pay(s, order.id, 8);
  assert.equal(s.feedback, "price-high");
  s = pay(s, order.id, 7);
  assert.equal(s.orders[0]!.status, "preparing");
  assert.equal(s.balance, 3);
  s = run(s, { type: "check-order", orderId: order.id });
  assert.equal(s.feedback, "box-mismatch");
  assert.deepEqual(s.mismatch, { flavor: "mango", direction: "too-few" });
});

test("duo allows shared batch, allocation, sale exactly once and preserves second box", () => {
  let s = initialRestaurant("duo", 0);
  const a = s.orders[0]!.id;
  const b = s.orders[1]!.id;
  assert.deepEqual(s.orders.map(orderPrice), [12, 12]);
  s = pay(pay(s, a, 12), b, 12);
  s = loadAll(collect(s, "mango", 5));
  s = loadAll(collect(s, "blueberry", 3));
  s = loadAll(collect(s, "matcha", 1));
  assert.equal(s.steamer.length, 9);
  assert.equal(new Set(ids(s)).size, 9);
  s = run(s, { type: "cook" }, { type: "visit", station: "packing" });
  for (const bao of [...s.steamer]) {
    const o = s.orders[0]!;
    const filled = o.box.filter((item) => item.flavor === bao.flavor).length;
    s = run(s, {
      type: "pack",
      baoId: bao.id,
      orderId: filled < o.wanted[bao.flavor] ? a : b,
    });
  }
  assert.equal(s.orders[0]!.box.length, 5);
  assert.equal(s.orders[1]!.box.length, 4);
  s = run(
    s,
    { type: "visit", station: "counter" },
    { type: "check-order", orderId: a },
    { type: "check-order", orderId: a },
    { type: "undo" },
  );
  assert.equal(s.balance, 12);
  assert.equal(s.orders[0]!.status, "served");
  assert.equal(s.orders[1]!.box.length, 4);
  assert.equal(s.history.length, 0);
  s = run(s, { type: "check-order", orderId: b });
  assert.equal(s.balance, 24);
});

test("capacity, recovery, monotonic IDs and undo preserve inventory", () => {
  let s = initialRestaurant("solo", 0);
  const id = s.orders[0]!.id;
  s = pay(s, id, 7);
  s = collect(s, "mango", 7);
  assert.equal(s.tray.length, 6);
  assert.equal(s.feedback, "tray-full");
  const first = s.tray[0]!.id;
  s = run(s, { type: "undo" }, { type: "collect", flavor: "mango" });
  assert.notEqual(s.tray.at(-1)!.id, "bao-6");
  assert.equal(new Set(ids(s)).size, 6);
  s = loadAll(s);
  s = loadAll(collect(s, "blueberry", 4));
  assert.equal(s.steamer.length, 10);
  s = collect(s, "matcha", 6);
  s = run(
    s,
    { type: "visit", station: "steamer" },
    { type: "load-steamer", baoId: s.tray[0]!.id },
  );
  assert.equal(s.feedback, "steamer-full");
  s = run(
    s,
    { type: "visit", station: "matcha" },
    { type: "return-to-stand", baoId: s.tray[0]!.id },
    { type: "visit", station: "steamer" },
    { type: "unload-steamer", baoId: first },
  );
  assert.equal(s.steamer.length, 9);
  assert.equal(s.tray.length, 6);
  assert.equal(new Set(ids(s)).size, 15);
});

test("wrong box recovers when steamer and tray are full", () => {
  let s = initialRestaurant("solo", 0);
  const id = s.orders[0]!.id;
  s = pay(s, id, 7);
  s = loadAll(collect(s, "matcha", 1));
  s = run(
    s,
    { type: "cook" },
    { type: "visit", station: "packing" },
    { type: "pack", baoId: s.steamer[0]!.id, orderId: id },
  );
  s = loadAll(collect(s, "mango", 6));
  s = loadAll(collect(s, "mango", 4));
  s = collect(s, "blueberry", 6);
  s = run(
    s,
    { type: "visit", station: "packing" },
    { type: "unpack", baoId: s.orders[0]!.box[0]!.id, orderId: id },
  );
  assert.equal(s.feedback, "tray-full");
  const blue = s.tray[0]!.id;
  s = run(
    s,
    { type: "visit", station: "blueberry" },
    { type: "return-to-stand", baoId: blue },
    { type: "visit", station: "packing" },
    { type: "unpack", baoId: s.orders[0]!.box[0]!.id, orderId: id },
  );
  assert.equal(s.orders[0]!.box.length, 0);
  assert.equal(s.tray.length, 6);
  assert.equal(s.steamer.length, 10);
});

test("hints and demo do not charge or serve", () => {
  let s = initialRestaurant("solo", 0);
  const id = s.orders[0]!.id;
  s = run(
    s,
    { type: "hint" },
    { type: "hint" },
    { type: "hint" },
    { type: "hint" },
    { type: "demo" },
  );
  assert.equal(s.hintLevel, 3);
  assert.equal(s.orders[0]!.status, "register");
  s = pay(s, id, 7);
  s = run(s, { type: "visit", station: "mango" }, { type: "demo" });
  assert.equal(s.tray.length, 1);
  assert.equal(s.balance, 0);
});

test("old saves migrate and sales preserve independent slots and gifts", () => {
  const old = parseSave(
    JSON.stringify({
      completed: ["85", "93"],
      character: null,
      keepsakes: [],
      wearing: [],
      lastFinished: "93",
    }),
  );
  assert.equal(old.restaurant.balance, 0);
  assert.equal(old.restaurant.experience, 0);
  const legacy = parseSave(
    JSON.stringify({
      ...old,
      restaurant: { balance: 14, progression: ["restaurant-solo-panda"] },
    }),
  );
  assert.equal(legacy.restaurant.experience, 1);
  const sale = recordSale(old, "restaurant-solo-panda", 7);
  assert.equal(sale.save.restaurant.balance, 7);
  assert.equal(awakeLevel(sale.save), 3);
  assert.deepEqual(sale.gifts, ["hat", "pin", "apron"]);
  const replay = recordSale(sale.save, "restaurant-solo-panda", 14);
  assert.equal(replay.save.restaurant.balance, 14);
  assert.equal(replay.save.restaurant.experience, 2);
  assert.equal(
    recordSale(
      recordSale(replay.save, "restaurant-solo-panda", 21).save,
      "restaurant-solo-panda",
      28,
    ).save.restaurant.experience,
    3,
  );
  assert.equal(replay.save.restaurant.progression.length, 1);
  assert.deepEqual(replay.gifts, []);
  const memory = new Map<string, string>();
  const storage = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => {
      memory.set(key, value);
    },
  };
  let book = persistActive(emptyBook(), replay.save, storage);
  assert.equal(lastWriteSucceeded(), true);
  const roundtrip = parseBook(serializeBook(book))!;
  assert.equal(activeSave(roundtrip).restaurant.balance, 14);
  assert.equal(activeSave(roundtrip).restaurant.experience, 2);
  assert.equal(parseSave(serializeSave(replay.save)).restaurant.balance, 14);
  book = persistActive(activateSlot(book, 1), emptySave(), storage);
  assert.equal(book.slots[0]!.restaurant.balance, 14);
  assert.equal(activeSave(book).restaurant.experience, 0);
  persistActive(book, replay.save, {
    getItem: () => null,
    setItem: () => {
      throw new Error("full");
    },
  });
  assert.equal(lastWriteSucceeded(), false);
});

test("duo orders can be served sequentially, with incorrect price and box corrected", () => {
  let s = initialRestaurant("duo", 0);
  const a = s.orders[0]!.id,
    b = s.orders[1]!.id;
  s = pay(s, a, 11);
  assert.equal(s.feedback, "price-low");
  s = pay(s, a, 12);
  s = loadAll(collect(s, "mango", 3));
  s = loadAll(collect(s, "blueberry", 2));
  s = run(s, { type: "cook" }, { type: "visit", station: "packing" });
  for (const bao of [...s.steamer].slice(0, 4))
    s = run(s, { type: "pack", baoId: bao.id, orderId: a });
  s = run(
    s,
    { type: "visit", station: "counter" },
    { type: "check-order", orderId: a },
  );
  assert.equal(s.feedback, "box-mismatch");
  assert.deepEqual(s.mismatch, { flavor: "blueberry", direction: "too-few" });
  assert.equal(s.balance, 0);
  s = run(
    s,
    { type: "visit", station: "packing" },
    { type: "pack", baoId: s.steamer[0]!.id, orderId: a },
    { type: "visit", station: "counter" },
    { type: "check-order", orderId: a },
  );
  assert.equal(s.balance, 12);
  assert.equal(s.orders[1]!.status, "register");
  s = pay(s, b, 13);
  assert.equal(s.feedback, "price-high");
  s = pay(s, b, 12);
  s = loadAll(collect(s, "mango", 2));
  s = loadAll(collect(s, "blueberry", 1));
  s = loadAll(collect(s, "matcha", 1));
  s = run(s, { type: "cook" }, { type: "visit", station: "packing" });
  for (const bao of [...s.steamer])
    s = run(s, { type: "pack", baoId: bao.id, orderId: b });
  s = run(
    s,
    { type: "visit", station: "counter" },
    { type: "check-order", orderId: b },
  );
  assert.equal(s.balance, 24);
  assert.ok(s.orders.every((order) => order.status === "served"));
});

test("coin arrangements are independent, invalid coins rejected, amounts derive from objects", () => {
  const start = initialRestaurant("duo", 1);
  const [a, b] = start.orders.map((o) => o.id) as [string, string];
  for (const invalid of [-1, 0, 1.5, 3, NaN, Infinity]) {
    assert.equal(
      run(start, { type: "set-price", orderId: a, coins: [invalid] }),
      start,
    );
  }
  const coins = [5, 5, 2];
  const s = run(
    start,
    { type: "set-price", orderId: a, coins },
    { type: "set-price", orderId: b, coins: [10, 2] },
  );
  coins.pop();
  assert.deepEqual(s.orders[0]?.coins, [5, 5, 2]);
  assert.deepEqual(s.orders[1]?.coins, [10, 2]);
  const checked = run(
    s,
    { type: "check-price", orderId: a },
    { type: "check-price", orderId: b },
  );
  assert.ok(checked.orders.every((o) => o.status === "preparing"));
  assert.equal(checked.balance, 1);
});
