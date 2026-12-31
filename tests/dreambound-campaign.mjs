import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1024, height: 768 },
  hasTouch: true,
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://localhost:5182/#dreambound");
await page.locator("[data-dream=duels]").click();
await page.locator("[data-map-start]").first().click();
await page.locator("[data-dream=fight]").click();
await page.locator("[data-testid=phase]").waitFor();
await page.evaluate(() => {
  let b = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
  let d = b.slots[b.activeSlot].dreambound;
  d.round = 9;
  d.currentPlayer = "mimi";
  d.turnsThisRound = 1;
  d.scores = { emi: 50, mimi: 0 };
  d.players.mimi.hand = [];
  d.energy = 0;
  d.history = [];
  localStorage.setItem("kuchnia-bao:slots", JSON.stringify(b));
});
await page.reload();
await page.locator("[data-dream=resume]").click();
await page.locator("[data-result-exit]").waitFor({ timeout: 15000 });
await page.locator("[data-result-exit]").click();
await page.reload();
await page.locator("[data-dream=reward]").click();
assert.equal(await page.locator("[data-reward-reveal]").count(), 3);
await page.locator("[data-reward-reveal-all]").click();
assert.equal(await page.locator("[data-reward-card]").count(), 3);
const chosen = await page
  .locator("[data-reward-card]")
  .first()
  .getAttribute("data-reward-card");
await page.locator("[data-reward-card]").first().click();
await page.locator("[data-reward-confirm]").click();
assert.equal(await page.locator('.dream-deck-list').count(), 1);
const rewardDeckTitle = await page.locator('.dream-menu h1').innerText();
const rewardDeckListTitle = await page.locator('.dream-deck-list h2').innerText();
await page.locator('[data-remove="bee"]').click();
await page.locator(`[data-add="${chosen}"]`).click();
await page.locator('[data-dream="save"]').click();
await page.reload();
assert.equal(await page.locator("[data-dream=reward]").count(), 0);
await page.locator("[data-dream=atlas]").click();
assert.match(await page.locator("body").innerText(), /14\/78/);
await page.locator("[data-dream=back]").last().click();
await page.locator("[data-dream=deck]").click();
assert.equal(await page.locator(".dream-menu h1").innerText(), rewardDeckTitle);
assert.equal(await page.locator(".dream-deck-list h2").innerText(), rewardDeckListTitle);
assert.match(await page.locator("[data-inspect=bee]").innerText(), /1\/2/);
assert.match(
  await page.locator(`[data-inspect="${chosen}"]`).innerText(),
  /1\/2/,
);
await page.locator('[data-dream="back"]').last().click();
await page.locator('[data-dream="duels"]').click();
await page.locator('[data-map-start]').first().click();
await page.locator('[data-dream="fight"]').click();
await page.locator('[data-testid="phase"]').waitFor();
const duelCards = await page.evaluate(() => {
  const book = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
  const slot = book.slots[book.activeSlot];
  return {
    saved: slot.dreamboundDeck,
    actual: [...slot.dreambound.players.emi.deck, ...slot.dreambound.players.emi.hand],
  };
});
assert.deepEqual([...duelCards.actual].sort(), [...duelCards.saved].sort());
assert.equal(duelCards.actual.filter((id) => id === chosen).length, 1);
assert.equal(duelCards.actual.filter((id) => id === "bee").length, 1);
assert.deepEqual(errors, []);
console.log(
  "Campaign reload, choice, 14/78, no double reward and deck swap passed",
);
await browser.close();
