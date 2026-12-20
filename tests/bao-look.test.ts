/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { baoLook, flavorChipName } from "../src/bao-look.ts";
import { kitchenOrders } from "../src/missions.ts";

function rgb(hex: string) {
  const value = hex.replace("#", "").slice(0, 6);
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
}

test("Mango, jagody and matcha bao each keep a distinct bun palette", () => {
  const mango = baoLook("mango");
  const berry = baoLook("berry");
  const matcha = baoLook("matcha");
  const mangoFace = rgb(mango.face);
  const berryFace = rgb(berry.face);
  const matchaFace = rgb(matcha.face);
  assert.equal(mangoFace.r > mangoFace.b && mangoFace.g > mangoFace.b, true);
  assert.equal(berryFace.b > berryFace.g && berryFace.r > berryFace.g, true);
  assert.equal(
    matchaFace.g > matchaFace.r && matchaFace.g > matchaFace.b,
    true,
  );
  assert.notEqual(mango.highlight, berry.highlight);
  assert.notEqual(berry.highlight, matcha.highlight);
  assert.notEqual(mango.face, matcha.face);
  assert.equal(flavorChipName("mango"), "Mango");
  assert.equal(flavorChipName("berry"), "Jagody");
  assert.equal(flavorChipName("matcha"), "Matcha");
});

test("Delivery leaves keep a cream rim so they stay readable on every flavor", () => {
  for (const flavor of ["mango", "berry", "matcha"] as const) {
    const look = baoLook(flavor);
    const rim = rgb(look.leafRim);
    const leaf = rgb(look.leafDark);
    assert.equal(rim.r > 230 && rim.g > 220 && rim.b > 180, true);
    assert.equal(leaf.g > leaf.r && leaf.g > leaf.b, true);
    assert.equal(leaf.g < 140, true);
  }
  const matcha = baoLook("matcha");
  assert.equal(rgb(matcha.leafDark).g < rgb(matcha.mid).g, true);
});

test("The six kitchen orders keep mango, jagody and matcha flavors", () => {
  assert.deepEqual(
    kitchenOrders.map((order) => [
      order.id,
      order.flavor,
      order.initial,
      order.delivery,
    ]),
    [
      ["85", "mango", 8, 5],
      ["94", "berry", 9, 4],
      ["73", "matcha", 7, 3],
      ["64", "mango", 6, 4],
      ["95", "berry", 9, 5],
      ["76", "matcha", 7, 6],
    ],
  );
});
