// Run against the dev server: npm run dev -- --host 127.0.0.1 --port 5182
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createDuel } from "../src/dreambound/engine.ts";

const initial = createDuel(42);
initial.players.emi.hand = ["frog"];
initial.players.emi.deck = [];
initial.players.emi.discard = [];
initial.energy = 2;
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  hasTouch: true,
  isMobile: true,
  viewport: { width: 1024, height: 768 },
  reducedMotion: "reduce",
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const saved = () =>
  page.evaluate(() => {
    const book = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
    return book.slots[book.activeSlot].dreambound;
  });
try {
  await page.goto("http://127.0.0.1:5182/#dreambound");
  await page.locator('[data-dream="duels"]').tap();
    await page.locator('[data-map-start]').first().tap();
  await page.locator('[data-dream="fight"]').tap();
  await page.locator('[data-testid="phase"]').waitFor();
  await page.evaluate((state) => {
    const key = "kuchnia-bao:slots";
    const book = JSON.parse(localStorage.getItem(key));
    book.slots[book.activeSlot].dreambound = state;
    localStorage.setItem(key, JSON.stringify(book));
  }, initial);
  await page.reload();
  await page.locator('[data-dream="resume"]').tap();
  await page.locator('[data-testid="phase"]').waitFor();
  const from = await page.locator('[data-testid="card-0"]').boundingBox();
  const to = await page.locator('[data-testid="slot-emi-0-2"]').boundingBox();
  assert(from && to);
  const cdp = await context.newCDPSession(page);
  const start = { x: from.x + from.width / 2, y: from.y + from.height / 2 };
  const end = { x: to.x + to.width / 2, y: to.y + to.height / 2 };
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [start],
  });
  for (let i = 1; i <= 12; i++)
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [
        {
          x: start.x + ((end.x - start.x) * i) / 12,
          y: start.y + ((end.y - start.y) * i) / 12,
        },
      ],
    });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await page.waitForFunction(
    () =>
      document.querySelector('[data-testid="slot-emi-0-0"] .db-socketpower')
        ?.textContent === "2",
  );
  assert.equal((await saved()).players.emi.lanes[0][0].card, "frog");
  assert.equal((await saved()).players.emi.hand.length, 0);
  await page.locator('[data-testid="slot-emi-0-0"]').tap();
  await page.locator("[data-modal-move]").tap();
  await page.locator('[data-to-lane="1"]').tap();
  let state = await saved();
  assert.equal(state.players.emi.lanes[0].length, 0);
  assert.equal(state.players.emi.lanes[1][0].card, "frog");
  assert.equal(state.players.emi.lanes[1][0].moved, true);
  assert.equal(
    await page
      .locator('[data-testid="slot-emi-1-0"] .db-socketpower')
      .textContent(),
    "2",
  );
  await page.locator('[data-testid="slot-emi-1-0"]').tap();
  await page.locator("[data-modal-retreat]").tap();
  state = await saved();
  assert.equal(state.players.emi.lanes[1].length, 0);
  assert.equal(state.players.emi.discard.at(-1), "frog");
  assert.equal(
    await page.locator('[data-testid="slot-emi-1-0"] .db-socketpower').count(),
    0,
  );
  await page.locator('[data-testid="undo"]').tap();
  state = await saved();
  assert.equal(state.players.emi.lanes[1][0].card, "frog");
  assert.equal(state.players.emi.discard.length, 0);
  assert.equal(
    await page
      .locator('[data-testid="slot-emi-1-0"] .db-socketpower')
      .textContent(),
    "2",
  );
  // Force a tie after the last regular turn. Emi starts overtime after the explanation.
  const finalRound = createDuel(42);
  finalRound.round = 9;
  finalRound.energy = 10;
  finalRound.scores = { emi: 3, mimi: 3 };
  finalRound.players.mimi.hand = [];
  finalRound.players.mimi.deck = [];
  await page.evaluate((state) => {
    const key = "kuchnia-bao:slots";
    const book = JSON.parse(localStorage.getItem(key));
    book.slots[book.activeSlot].dreambound = state;
    localStorage.setItem(key, JSON.stringify(book));
  }, finalRound);
  await page.reload();
  await page.locator('[data-dream="resume"]').tap();
  await page.locator('[data-testid="end-turn"]').tap();
  const dialog = page.locator(".db-veil.open");
  await dialog.waitFor({ timeout: 5000 });
  assert.match(await dialog.innerText(), /remis/i);
  assert.match(await dialog.innerText(), /księżyc/i);
  await page.waitForTimeout(900);
  assert.equal((await saved()).players.mimi.hand.length, 5);
  await dialog.locator("[data-close-modal]").tap();
  await page
    .locator('[data-testid="end-turn"]:enabled')
    .waitFor({ timeout: 6000 });
  assert.equal((await saved()).energy, 5);
  assert.equal((await saved()).currentPlayer, "emi");
  assert.equal(await page.locator('[data-testid^="lane-emi-"]').count(), 1);
  await page.locator('[data-testid="end-turn"]').tap();
  await page.locator("[data-result-exit]").waitFor();
  assert.equal((await saved()).phase, "finished");
  assert.equal(await page.locator(".db-veil.open button").count(), 1);
  await page.locator("[data-result-exit]").tap();
  await page.locator('[data-dream="duels"]').waitFor();

  // Resume a legacy overtime in its second turn to exercise all result variants.
  for (const [winner, emiPower, mimiPower] of [
    ["emi", 2, 1],
    ["mimi", 1, 2],
    ["shared", 1, 1],
  ]) {
    const fixture = createDuel(42);
    fixture.phase = "tiebreak";
    fixture.round = 9;
    fixture.initiative = "mimi";
    fixture.currentPlayer = "emi";
    fixture.turnsThisRound = 1;
    fixture.energy = 5;
    fixture.mana = { emi: { amount: 5, max: 5 }, mimi: { amount: 5, max: 5 } };
    fixture.players.emi.hand = [];
    fixture.players.emi.lanes = [[{ card: "bee", power: emiPower, shield: false, moved: false }]];
    fixture.players.mimi.lanes = [[{ card: "bee", power: mimiPower, shield: false, moved: false }]];
    await page.evaluate((state) => {
      const key = "kuchnia-bao:slots";
      const book = JSON.parse(localStorage.getItem(key));
      book.slots[book.activeSlot].dreambound = state;
      localStorage.setItem(key, JSON.stringify(book));
    }, fixture);
    await page.reload();
    await page.locator('[data-dream="resume"]').tap();
    await page.locator(".db-veil.open [data-close-modal]").tap();
    await page.locator('[data-testid="end-turn"]').tap();
    await page.locator("[data-result-exit]").waitFor();
    assert.equal((await saved()).winner, winner);
    assert.equal(await page.locator(".db-veil.open button").count(), 1);
    await page.touchscreen.tap(5, 5);
    assert.equal(await page.locator("[data-result-exit]").isVisible(), true);
    await page.locator("[data-result-exit]").tap();
    await page.locator('[data-dream="duels"]').waitFor();
  }
  assert.deepEqual(errors, []);
  console.log("Dreambound touch drag, frog move, retreat and undo passed");
} finally {
  await context.close();
  await browser.close();
}
