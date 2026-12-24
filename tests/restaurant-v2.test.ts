import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  allRoundVariants,
  validateCatalog,
} from "../src/restaurant/catalog.ts";
import {
  restaurantWithOrders,
  reduceRestaurant,
  validProposal,
} from "../src/restaurant/reducer.ts";
import { parseSave, emptySave } from "../src/festival.ts";
import { buyDecoration, toggleDecoration } from "../src/restaurant/shop.ts";
import { finishRound } from "../src/restaurant/progress.ts";
import type { Order } from "../src/restaurant/model.ts";

test("all 48 rounds respect price caps and each open request has two answers", () => {
  assert.equal(allRoundVariants.length, 48);
  assert.deepEqual(validateCatalog(), []);
  for (const spec of allRoundVariants.filter((s) => s.chapter === "mystery")) {
    const o = spec.orders[0]!;
    const order: Order = {
      ...o,
      id: "x",
      status: "register",
      coins: [],
      box: [],
      budget: o.budget ?? { 1: 5, 2: 10, 3: 20 }[spec.difficulty],
    };
    let solutions = 0;
    for (let m = 0; m <= 4; m++)
      for (let b = 0; b <= 4; b++)
        for (let t = 0; t <= 4; t++)
          if (validProposal(order, { mango: m, blueberry: b, matcha: t }))
            solutions++;
    assert.ok(solutions >= 2, `${spec.round}/${spec.difficulty}`);
  }
});
test("delivery locks undo, other order survives and change pays once", () => {
  const a: Order = {
    id: "a",
    customer: "panda",
    wanted: { mango: 1, blueberry: 0, matcha: 0 },
    status: "preparing",
    coins: [2],
    box: [{ id: "one", flavor: "mango", cooked: true }],
    changeDue: 3,
  };
  const b: Order = {
    id: "b",
    customer: "kitten",
    wanted: { mango: 0, blueberry: 1, matcha: 0 },
    status: "preparing",
    coins: [3],
    box: [{ id: "two", flavor: "blueberry", cooked: true }],
  };
  let s = restaurantWithOrders([a, b], 4);
  s = reduceRestaurant(s, { type: "check-order", orderId: "a" });
  assert.equal(s.orders[0]!.status, "change");
  assert.equal(s.balance, 4);
  s = reduceRestaurant(s, { type: "undo" });
  assert.equal(s.orders[0]!.box.length, 1);
  s = reduceRestaurant(s, { type: "select-order", orderId: "b" });
  assert.equal(s.selectedOrderId, "b");
  s = reduceRestaurant(s, { type: "check-order", orderId: "b" });
  assert.equal(s.balance, 7);
  s = reduceRestaurant(s, { type: "select-order", orderId: "a" });
  s = reduceRestaurant(s, { type: "set-change", orderId: "a", coins: [2, 1] });
  s = reduceRestaurant(s, { type: "check-change", orderId: "a" });
  assert.equal(s.balance, 9);
  s = reduceRestaurant(s, { type: "check-change", orderId: "a" });
  assert.equal(s.balance, 9);
});
test("legacy progress migrates independently and shop cannot charge twice", () => {
  const old = emptySave();
  old.restaurant.progression = [
    "restaurant-solo-panda",
    "restaurant-duo-panda",
    "restaurant-duo-kitten",
  ];
  delete old.restaurant.completedRounds;
  const migrated = parseSave(JSON.stringify(old));
  assert.deepEqual(migrated.restaurant.completedRounds, [
    "opening-1",
    "friends-1",
  ]);
  let shop = buyDecoration(
    { balance: 20, purchases: [], equipped: [] },
    "plant",
  );
  assert.equal(shop.balance, 10);
  shop = buyDecoration(shop, "plant");
  assert.equal(shop.balance, 10);
  shop = toggleDecoration(shop, "plant");
  assert.deepEqual(shop.equipped, []);
});

test("chapter reward arrives once after all four rounds, including replays", () => {
  let p = { completedRounds: [] as string[], chapterRewards: [] as string[] };
  for (const n of [3, 1, 1, 4])
    p = finishRound(p.completedRounds, p.chapterRewards, "opening", n);
  assert.deepEqual(p.chapterRewards, []);
  p = finishRound(p.completedRounds, p.chapterRewards, "opening", 2);
  assert.deepEqual(p.chapterRewards, ["opening"]);
  p = finishRound(p.completedRounds, p.chapterRewards, "opening", 2);
  assert.deepEqual(p.chapterRewards, ["opening"]);
});

test("all coin combinations for change work and incorrect sums stay editable", () => {
  for (const coins of [
    [1, 1, 1],
    [1, 2],
    [2, 1],
  ]) {
    const o: Order = {
      id: "a",
      customer: "panda",
      wanted: { mango: 1, blueberry: 0, matcha: 0 },
      status: "change",
      coins: [2],
      box: [],
      changeDue: 3,
      changeCoins: [],
    };
    let s = restaurantWithOrders([o], 0);
    s = reduceRestaurant(s, { type: "set-change", orderId: "a", coins: [5] });
    s = reduceRestaurant(s, { type: "check-change", orderId: "a" });
    assert.equal(s.orders[0]!.status, "change");
    s = reduceRestaurant(s, { type: "set-change", orderId: "a", coins });
    s = reduceRestaurant(s, { type: "check-change", orderId: "a" });
    assert.equal(s.balance, 2);
  }
});
test("three guests can share batches exceeding the steamer capacity", () => {
  const spec = allRoundVariants.find(
    (s) => s.chapter === "friends" && s.round === 3 && s.difficulty === 3,
  )!;
  const orders: Order[] = spec.orders.map((o, i) => ({
    ...o,
    id: String(i),
    status: "preparing",
    coins: [],
    box: [],
  }));
  assert.ok(
    orders.reduce(
      (sum, o) => sum + Object.values(o.wanted).reduce((a, b) => a + b, 0),
      0,
    ) > 10,
  );
  let s = restaurantWithOrders(orders, 0);
  for (const order of orders) {
    for (const flavor of ["mango", "blueberry", "matcha"] as const)
      for (let i = 0; i < order.wanted[flavor]; i++) {
        s = reduceRestaurant(s, { type: "visit", station: flavor });
        s = reduceRestaurant(s, { type: "collect", flavor });
        const id = s.tray.at(-1)!.id;
        s = reduceRestaurant(s, { type: "visit", station: "steamer" });
        s = reduceRestaurant(s, { type: "load-steamer", baoId: id });
      }
  }
  assert.equal(s.steamer.length, 10);
  assert.equal(s.tray.length, 1);
  s = reduceRestaurant(s, { type: "cook" });
  s = reduceRestaurant(s, { type: "visit", station: "packing" });
  for (const order of orders)
    for (const flavor of ["mango", "blueberry", "matcha"] as const)
      for (let i = 0; i < order.wanted[flavor]; i++) {
        let bao = s.steamer.find((b) => b.flavor === flavor);
        if (!bao) {
          s = reduceRestaurant(s, { type: "visit", station: "steamer" });
          const raw = s.tray.find((b) => b.flavor === flavor)!;
          s = reduceRestaurant(s, { type: "load-steamer", baoId: raw.id });
          s = reduceRestaurant(s, { type: "cook" });
          s = reduceRestaurant(s, { type: "visit", station: "packing" });
          bao = s.steamer.find((b) => b.flavor === flavor)!;
        }
        s = reduceRestaurant(s, {
          type: "pack",
          orderId: order.id,
          baoId: bao.id,
        });
      }
  s = reduceRestaurant(s, { type: "visit", station: "counter" });
  for (const order of orders)
    s = reduceRestaurant(s, { type: "check-order", orderId: order.id });
  assert.ok(s.orders.every((o) => o.status === "served"));
});

test("all denomination combinations up to 20 pay correctly", () => {
  const combinations = (
    due: number,
    coins: number[] = [],
    start = 0,
  ): number[][] => {
    if (due === 0) return [coins];
    return [1, 2, 5, 10].flatMap((coin, i) =>
      i >= start && coin <= due
        ? combinations(due - coin, [...coins, coin], i)
        : [],
    );
  };
  for (let due = 1; due <= 20; due++)
    for (const coins of combinations(due)) {
      const o: Order = {
        id: "a",
        customer: "panda",
        wanted: { mango: 1, blueberry: 0, matcha: 0 },
        status: "change",
        coins: [2],
        box: [],
        changeDue: due,
      };
      let s = restaurantWithOrders([o], 0);
      s = reduceRestaurant(s, { type: "set-change", orderId: "a", coins });
      s = reduceRestaurant(s, { type: "check-change", orderId: "a" });
      assert.equal(s.balance, 2);
    }
});

test("restaurant fields remain independent in each persisted slot", async () => {
  const { emptyBook, writeSlot, loadBook, fromSlotRecord } =
    await import("../src/saves.ts");
  const map = new Map<string, string>();
  const store = {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
  const a = emptySave(),
    b = emptySave();
  a.restaurant = {
    ...a.restaurant,
    balance: 18,
    difficulty: 3,
    purchases: ["plant"],
    equipped: ["plant"],
    completedRounds: ["opening-1"],
    chapterRewards: ["opening"],
  };
  b.restaurant = {
    ...b.restaurant,
    balance: 4,
    difficulty: 1,
    completedRounds: ["friends-1"],
  };
  let book = writeSlot(emptyBook(), 0, a, store);
  book = writeSlot(book, 1, b, store);
  void book;
  const loaded = loadBook(store);
  assert.deepEqual(fromSlotRecord(loaded.slots[0]).restaurant, a.restaurant);
  assert.deepEqual(fromSlotRecord(loaded.slots[1]).restaurant, b.restaurant);
});

test("editing a special proposal clears price and delivery checks its actual box", () => {
  const o: Order = {
    id: "a",
    customer: "fox",
    wanted: { mango: 1, blueberry: 1, matcha: 0 },
    special: "distinct",
    budget: 10,
    minBuns: 2,
    proposalConfirmed: true,
    status: "register",
    coins: [5],
    box: [],
  };
  let s = restaurantWithOrders([o], 0);
  s = reduceRestaurant(s, {
    type: "set-proposal",
    orderId: "a",
    wanted: { mango: 2, blueberry: 1, matcha: 0 },
  });
  assert.deepEqual(s.orders[0]!.coins, []);
  assert.equal(s.orders[0]!.proposalConfirmed, false);
  s = reduceRestaurant(s, { type: "check-price", orderId: "a" });
  assert.equal(s.orders[0]!.status, "register");
  s = reduceRestaurant(s, { type: "confirm-proposal", orderId: "a" });
  s = reduceRestaurant(s, { type: "set-price", orderId: "a", coins: [5, 2] });
  s = reduceRestaurant(s, { type: "check-price", orderId: "a" });
  s = reduceRestaurant(s, { type: "check-order", orderId: "a" });
  assert.equal(s.feedback, "box-mismatch");
  assert.equal(s.balance, 0);
});

test("tutorial and legacy pair preserve customers and prices", () => {
  const tutorial = allRoundVariants.find(
    (s) => s.chapter === "opening" && s.round === 1 && s.difficulty === 2,
  )!;
  assert.equal(tutorial.orders[0]!.customer, "panda");
  assert.deepEqual(tutorial.orders[0]!.wanted, {
    mango: 2,
    blueberry: 1,
    matcha: 0,
  });
  const pair = allRoundVariants.find(
    (s) => s.chapter === "friends" && s.round === 1 && s.difficulty === 3,
  )!;
  assert.deepEqual(
    pair.orders.map((o) => o.customer),
    ["panda", "kitten"],
  );
  assert.deepEqual(
    pair.orders.map((o) => o.wanted),
    [
      { mango: 3, blueberry: 2, matcha: 0 },
      { mango: 2, blueberry: 1, matcha: 1 },
    ],
  );
});

test("guidance suggests useful proposal and change controls", async () => {
  const { deriveGuidance } = await import("../src/restaurant/guidance.ts");
  const o: Order = {
    id: "x",
    customer: "fox",
    wanted: { mango: 0, blueberry: 0, matcha: 0 },
    special: "distinct",
    budget: 10,
    minBuns: 2,
    proposalConfirmed: false,
    status: "register",
    coins: [],
    box: [],
  };
  let s = restaurantWithOrders([o], 0);
  assert.equal(deriveGuidance(s, 0).target, ".r-proposal-rows");
  s = reduceRestaurant(s, {
    type: "set-proposal",
    orderId: "x",
    wanted: { mango: 1, blueberry: 1, matcha: 0 },
  });
  assert.equal(deriveGuidance(s, 0).target, ".r-proposal-rows");
  const change: Order = {
    ...o,
    special: "budget",
    status: "change",
    changeDue: 3,
    changeCoins: [5],
  };
  s = restaurantWithOrders([change], 0);
  assert.equal(deriveGuidance(s, 0).target, ".r-change-card .r-coins");
  s = reduceRestaurant(s, { type: "set-change", orderId: "x", coins: [1, 2] });
  assert.equal(deriveGuidance(s, 0).target, ".r-change-card .r-coins");
});

test("raw and cooked bao have distinct artwork for every flavor", async () => {
  const { baoIcon } = await import("../src/restaurant/icons.ts");
  const variants = (["mango", "blueberry", "matcha"] as const).flatMap((flavor) =>
    [false, true].map((cooked) => baoIcon(flavor, cooked, 48)),
  );
  assert.equal(new Set(variants).size, 6);
  for (const variant of variants) assert.match(variant, /<svg/);
});

test("order and menu icons distinguish all flavors by color and marking", async () => {
  const { icon } = await import("../src/restaurant/icons.ts");
  const mango = icon("mango", 38);
  const blueberry = icon("blueberry", 38);
  const matcha = icon("matcha", 38);
  assert.match(mango, /#f6bd35/);
  assert.match(blueberry, /#9274db/);
  assert.match(matcha, /#80bd51/);
  assert.match(mango, /#5ebd73/);
  assert.match(blueberry, /#6750b1/);
  assert.match(matcha, /#67bd72/);
});

test("a mixed batch survives cook, undo, recook and packing", () => {
  const order: Order = { id: "mixed", customer: "panda", wanted: { mango: 1, blueberry: 1, matcha: 1 }, status: "preparing", coins: [], box: [] };
  let s = restaurantWithOrders([order], 0);
  s = { ...s, station: "steamer", steamer: [
    { id: "a", flavor: "mango", cooked: true },
    { id: "b", flavor: "blueberry", cooked: false },
    { id: "c", flavor: "matcha", cooked: false },
  ] };
  s = reduceRestaurant(s, { type: "cook" });
  assert.deepEqual(s.steamer.map((b) => b.cooked), [true, true, true]);
  s = reduceRestaurant(s, { type: "undo" });
  assert.deepEqual(s.steamer.map((b) => b.cooked), [true, false, false]);
  s = reduceRestaurant(s, { type: "cook" });
  s = reduceRestaurant(s, { type: "visit", station: "packing" });
  for (const id of ["a", "b", "c"]) s = reduceRestaurant(s, { type: "pack", baoId: id, orderId: "mixed" });
  assert.deepEqual(s.orders[0]!.box.map((b) => [b.flavor, b.cooked]), [["mango", true], ["blueberry", true], ["matcha", true]]);
});

test("difficulty caps are reflected in every authored price", async () => {
  const { caps } = await import("../src/restaurant/catalog.ts");
  const { prices } = await import("../src/restaurant/orders.ts");
  assert.deepEqual(caps, { 1: 5, 2: 10, 3: 20 });
  for (const spec of allRoundVariants) for (const order of spec.orders) {
    const total = (Object.keys(prices) as (keyof typeof prices)[]).reduce((sum, f) => sum + prices[f] * order.wanted[f], 0);
    assert.ok(total <= caps[spec.difficulty]);
  }
});
